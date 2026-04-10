// tests/unit/executor/trace-recorder.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TraceRecorder } from '@/executor/trace-recorder';
import { BrowserManager } from '@/executor/browser-manager';
import { getDefaultConfig } from '@/config';

describe('TraceRecorder', () => {
  let browserManager: BrowserManager;
  let traceRecorder: TraceRecorder;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    traceRecorder = new TraceRecorder(browserManager);
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should start tracing', async () => {
    await traceRecorder.start();
    const context = browserManager.getContext();
    expect(context).toBeDefined();
  });

  it('should stop tracing and return path', async () => {
    await traceRecorder.start();
    const path = await traceRecorder.stop();
    expect(path).toMatch(/trace-\d+\.zip$/);
    expect(path).toContain('.zip');
  });
});
