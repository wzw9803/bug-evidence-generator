// src/collector/network-collector.ts
import type { NetworkLog } from '@/types';

export class NetworkCollector {
  private logs: NetworkLog[] = [];

  addRequest(request: any): void {
    this.logs.push({
      method: request.method(),
      url: request.url(),
      requestHeaders: request.headers(),
      timestamp: Date.now()
    });
  }

  addResponse(response: any): void {
    const url = response.url();
    const log = this.logs.find(l => l.url === url && !l.status);
    if (log) {
      log.status = response.status();
      log.responseHeaders = response.headers();
    }
  }

  getLogs(): NetworkLog[] {
    return [...this.logs];
  }

  clear(): void {
    this.logs = [];
  }
}
