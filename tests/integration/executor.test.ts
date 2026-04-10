// tests/integration/executor.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BrowserManager } from '@/executor/browser-manager';
import { StepExecutor } from '@/executor/step-executor';
import { ConsoleCollector, NetworkCollector } from '@/collector';
import { getDefaultConfig } from '@/config';

describe('Integration: Executor with Collectors', () => {
  let browserManager: BrowserManager;
  let executor: StepExecutor;
  let consoleCollector: ConsoleCollector;
  let networkCollector: NetworkCollector;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    executor = new StepExecutor(browserManager);
    consoleCollector = new ConsoleCollector();
    networkCollector = new NetworkCollector();
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should execute steps and collect evidence', async () => {
    // 执行步骤
    const steps = [
      { action: 'goto' as const, url: 'https://example.com' },
      { action: 'click' as const, selector: 'body' }
    ];

    for (const step of steps) {
      const result = await executor.execute(step);
      expect(result.status).toBe('success');
    }

    // 收集证据
    const page = executor.getPage();
    expect(page).toBeDefined();
  });
});
