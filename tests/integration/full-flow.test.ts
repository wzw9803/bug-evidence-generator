import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BrowserManager } from '@/executor/browser-manager';
import { StepExecutor } from '@/executor/step-executor';
import { IterationManager } from '@/executor/iteration-manager';
import { BugChecker } from '@/executor/bug-checker';
import { ConsoleCollector, NetworkCollector } from '@/collector';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { getDefaultConfig } from '@/config';
import { promises as fs } from 'fs';
import path from 'path';
import { BugReproductionStatus } from '@/types';

describe('Integration: Full Flow', () => {
  const testDir = './test-full-flow';
  let browserManager: BrowserManager;
  let stepExecutor: StepExecutor;
  let iterationManager: IterationManager;
  let bugChecker: BugChecker;
  let consoleCollector: ConsoleCollector;
  let networkCollector: NetworkCollector;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    
    stepExecutor = new StepExecutor(browserManager);
    iterationManager = new IterationManager({ maxIterations: 3 });
    bugChecker = new BugChecker();
    consoleCollector = new ConsoleCollector();
    networkCollector = new NetworkCollector();
    
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await browserManager.close();
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should execute complete bug reproduction flow', async () => {
    // 1. 创建迭代上下文
    iterationManager.createContext();

    // 2. 执行步骤
    const steps = [
      { action: 'goto' as const, url: 'https://example.com' }
    ];

    for (const step of steps) {
      const result = await stepExecutor.execute(step);
      expect(result.status).toBe('success');
    }

    // 3. 检查 Bug
    const checkResult = await bugChecker.check({
      step: steps[0],
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        screenshots: [],
        errors: []
      },
      bugDescription: 'Test bug'
    });

    // 4. 记录迭代结果
    iterationManager.recordResult({
      iterationNumber: 1,
      isReproduced: checkResult.status === BugReproductionStatus.REPRODUCED,
      status: 'success' as any,
      duration: 1000
    });

    // 5. 构建证据包
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: []
      }
    });

    // 6. 生成报告
    const reportGenerator = new ReportGenerator();
    const reportPath = await reportGenerator.generate(packagePath, {
      name: 'Test Bug',
      steps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: []
      }
    });

    // 验证
    expect(packagePath).toBeDefined();
    const reportExists = await fs.stat(reportPath);
    expect(reportExists).toBeDefined();
  }, 30000);
});
