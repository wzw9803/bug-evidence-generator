// src/executor/bug-checker.ts
import type { BugCheckResult, BugCheckContext } from '@/types/bug-check';
import { BugReproductionStatus } from '@/types';

export class BugChecker {
  private readonly CONFIDENCE = {
    NO_EVIDENCE: 0.3,
    SINGLE_ERROR: 0.8,
    MULTIPLE_ERRORS: 0.9
  };

  constructor() {}

  async check(context: BugCheckContext): Promise<BugCheckResult> {
    const evidence: BugCheckResult['evidence'] = {};
    const signals: string[] = [];

    // 从 context.evidence 提取 console 和 network 日志
    const consoleLogs = context.evidence.console;
    const networkLogs = context.evidence.network;

    // 检查 console 错误
    const consoleErrors = consoleLogs.filter(log => log.type === 'error');
    if (consoleErrors.length > 0) {
      signals.push('console-error');
      evidence.console = consoleErrors.map(log => log.text);
    }

    // 检查网络错误
    const networkErrors = networkLogs.filter(
      log => log.status && log.status >= 400
    );
    if (networkErrors.length > 0) {
      signals.push('network-error');
      evidence.network = networkErrors.map(log => `${log.method} ${log.url} - ${log.status}`);
    }

    // 如果有截图，保存到证据中（使用最后一张截图）
    if (context.evidence.screenshots.length > 0) {
      evidence.screenshot = context.evidence.screenshots[context.evidence.screenshots.length - 1];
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
    if (signals.length === 0) return this.CONFIDENCE.NO_EVIDENCE;
    if (signals.length >= 2) return this.CONFIDENCE.MULTIPLE_ERRORS;
    return this.CONFIDENCE.SINGLE_ERROR;
  }

  private generateReason(signals: string[]): string {
    if (signals.length === 0) {
      return 'No clear evidence of bug reproduction';
    }
    return `Detected: ${signals.join(', ')}`;
  }
}
