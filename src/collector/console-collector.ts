// src/collector/console-collector.ts
import type { ConsoleLog } from '@/types';

export class ConsoleCollector {
  private logs: ConsoleLog[] = [];

  constructor(private allowedTypes: string[] = ['log', 'warn', 'error', 'info']) {}

  addLog(type: string, text: string, location: string): void {
    if (!this.allowedTypes.includes(type)) {
      return;
    }

    this.logs.push({
      type: type as any,
      text,
      location,
      timestamp: Date.now()
    });
  }

  getLogs(): ConsoleLog[] {
    return [...this.logs];
  }

  clear(): void {
    this.logs = [];
  }
}
