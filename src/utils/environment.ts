// src/utils/environment.ts
import os from 'os';

export class EnvironmentUtil {
  static async collect() {
    return {
      os: this.getOSInfo(),
      runtime: this.getRuntimeInfo(),
      browser: await this.getBrowserInfo()
    };
  }

  static getOSInfo() {
    return {
      platform: os.platform(),
      version: os.release(),
      arch: os.arch()
    };
  }

  static getRuntimeInfo() {
    return {
      node: process.version
    };
  }

  static async getBrowserInfo() {
    // 将在集成 Playwright 后实现
    return {
      name: 'chromium',
      version: 'unknown',
      viewport: { width: 1920, height: 1080 },
      userAgent: 'unknown'
    };
  }
}
