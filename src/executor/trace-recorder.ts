// src/executor/trace-recorder.ts
import type { BrowserContext } from 'playwright';
import { BrowserManager } from './browser-manager';
import path from 'path';
import { FileUtil } from '@/utils/file';
import { logger } from '@/utils/logger';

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
    try {
      const context = this.browserManager.getContext();
      if (!context) {
        logger.warn('Browser context not initialized');
        return '';
      }

      if (!this.isRecording) {
        logger.warn('Tracing not started');
        return '';
      }

      const tracePath = path.join('./traces', `trace-${Date.now()}.zip`);
      await FileUtil.ensureDir(path.dirname(tracePath));

      try {
        await context.tracing.stop({ path: tracePath });
        this.isRecording = false;
        logger.info('Trace 录制已保存');
        return tracePath;
      } catch (error: any) {
        // 如果 trace 保存失败，记录错误但不中断流程
        logger.warn(`Trace 保存失败: ${error.message}`);
        this.isRecording = false;
        return '';  // 返回空字符串表示 trace 不可用
      }
    } catch (error: any) {
      // 捕获所有其他错误
      logger.warn(`Trace 停止失败: ${error.message}`);
      this.isRecording = false;
      return '';
    }
  }

  isRecordingActive(): boolean {
    return this.isRecording;
  }
}
