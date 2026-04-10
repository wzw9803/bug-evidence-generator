// src/executor/trace-recorder.ts
import type { BrowserContext } from 'playwright';
import { BrowserManager } from './browser-manager';
import path from 'path';
import { FileUtil } from '@/utils/file';

export class TraceRecorder {
  private isRecording = false;

  constructor(private browserManager: BrowserManager) {}

  async start(): Promise<void> {
    if (this.isRecording) {
      throw new Error('Tracing already in progress');
    }

    const context = this.browserManager.getContext();
    if (!context) {
      throw new Error('Browser context not initialized');
    }

    await context.tracing.start({ screenshots: true, snapshots: true });
    this.isRecording = true;
  }

  async stop(): Promise<string> {
    const context = this.browserManager.getContext();
    if (!context) {
      throw new Error('Browser context not initialized');
    }

    if (!this.isRecording) {
      throw new Error('Tracing not started');
    }

    const tracePath = path.join('./traces', `trace-${Date.now()}.zip`);
    await FileUtil.ensureDir(path.dirname(tracePath));
    await context.tracing.stop({ path: tracePath });

    this.isRecording = false;
    return tracePath;
  }

  isRecordingActive(): boolean {
    return this.isRecording;
  }
}
