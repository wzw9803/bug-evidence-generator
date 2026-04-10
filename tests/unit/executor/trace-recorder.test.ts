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

  it('should throw error when stop is called without start', async () => {
    await expect(traceRecorder.stop()).rejects.toThrow('Tracing not started');
  });

  it('should throw error when start is called twice', async () => {
    await traceRecorder.start();
    await expect(traceRecorder.start()).rejects.toThrow('Tracing already in progress');
    // Clean up
    await traceRecorder.stop();
  });

  it('should return false for isRecordingActive initially', () => {
    expect(traceRecorder.isRecordingActive()).toBe(false);
  });

  it('should return true for isRecordingActive after start', async () => {
    await traceRecorder.start();
    expect(traceRecorder.isRecordingActive()).toBe(true);
    // Clean up
    await traceRecorder.stop();
  });

  it('should return false for isRecordingActive after stop', async () => {
    await traceRecorder.start();
    await traceRecorder.stop();
    expect(traceRecorder.isRecordingActive()).toBe(false);
  });
});
