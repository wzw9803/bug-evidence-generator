// src/utils/environment.ts
import os from 'os';

export interface OSInfo {
  platform: string;
  version: string;
  arch: string;
}

export interface RuntimeInfo {
  node: string;
}

export interface BrowserInfo {
  name: string;
  version: string;
  viewport: { width: number; height: number };
  userAgent: string;
}

export interface EnvironmentInfo {
  os: OSInfo;
  runtime: RuntimeInfo;
  browser: BrowserInfo;
}

export class EnvironmentUtil {
  static async collect(): Promise<EnvironmentInfo> {
    return {
      os: this.getOSInfo(),
      runtime: this.getRuntimeInfo(),
      browser: await this.getBrowserInfo()
    };
  }

  static getOSInfo(): OSInfo {
    return {
      platform: os.platform(),
      version: os.release(),
      arch: os.arch()
    };
  }

  static getRuntimeInfo(): RuntimeInfo {
    return {
      node: process.version
    };
  }

  static async getBrowserInfo(): Promise<BrowserInfo> {
    // 将在集成 Playwright 后实现
    return {
      name: 'chromium',
      version: 'unknown',
      viewport: { width: 1920, height: 1080 },
      userAgent: 'unknown'
    };
  }
}
