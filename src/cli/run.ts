import { BrowserManager } from '@/executor/browser-manager';
import { StepExecutor } from '@/executor/step-executor';
import { IterationManager } from '@/executor/iteration-manager';
import { BugChecker } from '@/executor/bug-checker';
import { StepParser } from '@/recorder/step-parser';
import { ConsoleCollector, NetworkCollector, ScreenshotCollector } from '@/collector';
import { DOMSnapshotCollector } from '@/collector/dom-snapshot';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { ConfigLoader } from '@/config';
import { logger } from '@/utils/logger';
import { BugReproductionStatus } from '@/types';

export async function runCommand(options: { steps: string; url: string; output: string }) {
  logger.info(`执行步骤文件: ${options.steps}`);

  // 加载配置
  const configLoader = new ConfigLoader();
  const config = await configLoader.load('./evidence.config.json');

  // 初始化组件
  const browserManager = new BrowserManager(config);
  const stepExecutor = new StepExecutor(browserManager);
  const iterationManager = new IterationManager({ maxIterations: 5 });
  const bugChecker = new BugChecker();
  const stepParser = new StepParser();

  const consoleCollector = new ConsoleCollector();
  const networkCollector = new NetworkCollector();
  const screenshotCollector = new ScreenshotCollector();
  const domSnapshotCollector = new DOMSnapshotCollector();

  try {
    // 解析步骤文件
    const stepFile = await stepParser.parseFile(options.steps);
    logger.info(`加载 ${stepFile.steps.length} 个步骤`);

    // 启动浏览器
    await browserManager.launch();
    const page = await browserManager.newPage();

    // 创建迭代上下文
    iterationManager.createContext();

    // 设置事件监听
    page.on('console', msg => {
      consoleCollector.addLog(msg.type(), msg.text(), msg.location().url);
    });

    page.on('request', request => {
      networkCollector.addRequest(request);
    });

    page.on('response', response => {
      networkCollector.addResponse(response);
    });

    // 执行步骤（迭代循环）
    let currentSteps = stepFile.steps;
    
    while (iterationManager.shouldContinue()) {
      logger.step(
        (iterationManager.getContext()?.currentIteration || 0) + 1,
        '执行步骤...'
      );

      // 执行所有步骤
      for (const step of currentSteps) {
        const result = await stepExecutor.execute(step);
        
        if (result.status === 'failed') {
          logger.error(`步骤执行失败: ${result.error?.message}`);
          
          // 截图当前状态
          const screenshot = `./screenshots/error-${Date.now()}.png`;
          screenshotCollector.addScreenshot(screenshot);
        }
      }

      // 检查 Bug 是否复现
      const checkResult = await bugChecker.check({
        step: currentSteps[0],
        evidence: {
          console: consoleCollector.getLogs(),
          network: networkCollector.getLogs(),
          screenshots: screenshotCollector.getScreenshots(),
          errors: []
        },
        bugDescription: stepFile.description || stepFile.name
      });

      logger.info(`Bug 检查结果: ${checkResult.status} (置信度: ${checkResult.confidence})`);

      // 记录迭代结果
      iterationManager.recordResult({
        iterationNumber: (iterationManager.getContext()?.currentIteration || 0) + 1,
        isReproduced: checkResult.status === BugReproductionStatus.REPRODUCED,
        status: 'success' as any,
        duration: 0
      });

      if (checkResult.status === BugReproductionStatus.REPRODUCED) {
        logger.success('✓ Bug 已复现！');
        break;
      }
    }

    // 收集 DOM 快照
    const snapshot = await domSnapshotCollector.capture(page, 'final');

    // 生成证据包
    const builder = new PackageBuilder();
    const packagePath = await builder.build(options.output, {
      name: stepFile.name,
      description: stepFile.description,
      steps: currentSteps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: screenshotCollector.getScreenshots()
      }
    });

    // 生成报告
    const reportGenerator = new ReportGenerator();
    await reportGenerator.generate(packagePath, {
      name: stepFile.name,
      steps: currentSteps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: screenshotCollector.getScreenshots()
      }
    });

    logger.success(`证据包已生成: ${packagePath}`);

  } finally {
    await browserManager.close();
  }
}
