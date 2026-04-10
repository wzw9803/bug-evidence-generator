// src/executor/bug-checker.ts
import type { Page } from 'playwright';
import type { ConsoleLog, NetworkLog } from '@/types';
import type { BugCheckResult, BugCheckerConfig } from '@/types/bug-check';
import { BugReproductionStatus } from '@/types';

export class BugChecker {
  constructor(private config: BugCheckerConfig) {}

  async check(context: {
    page?: Page;
    consoleLogs?: ConsoleLog[];
    networkLogs?: NetworkLog[];
    screenshot?: string;
  }): Promise<BugCheckResult> {
    const evidence: BugCheckResult['evidence'] = {};
    const signals: string[] = [];

    // 检查 console 错误
    const consoleErrors = context.consoleLogs?.filter(log => log.type === 'error');
    if (consoleErrors && consoleErrors.length > 0) {
      signals.push('console-error');
      evidence.console = consoleErrors.map(log => log.text);
    }

    // 检查网络错误
    const networkErrors = context.networkLogs?.filter(
      log => log.status && log.status >= 400
    );
    if (networkErrors && networkErrors.length > 0) {
      signals.push('network-error');
      evidence.network = networkErrors.map(log => `${log.method} ${log.url} - ${log.status}`);
    }

    // 如果有截图，保存到证据中
    if (context.screenshot) {
      evidence.screenshot = context.screenshot;
    }

    // 确定状态
    const status = this.determineStatus(signals);
    const confidence = this.calculateConfidence(signals);

    return {
      status,
      evidence,
      reason: this.generateReason(signals),
      confidence
    };
  }

  private determineStatus(signals: string[]): BugReproductionStatus {
    if (signals.length === 0) {
      return BugReproductionStatus.UNCERTAIN;
    }

    // 有明确的错误信号，认为 Bug 已复现
    if (signals.includes('console-error') || signals.includes('network-error')) {
      return BugReproductionStatus.REPRODUCED;
    }

    return BugReproductionStatus.UNCERTAIN;
  }

  private calculateConfidence(signals: string[]): number {
    if (signals.length === 0) return 0.3;
    if (signals.length >= 2) return 0.9;
    return 0.8; // 单个错误信号时，置信度为 0.8
  }

  private generateReason(signals: string[]): string {
    if (signals.length === 0) {
      return 'No clear evidence of bug reproduction';
    }
    return `Detected: ${signals.join(', ')}`;
  }
}
