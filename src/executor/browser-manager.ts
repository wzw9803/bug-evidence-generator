// src/executor/browser-manager.ts
import { chromium, firefox, webkit, Browser, Page, BrowserContext } from 'playwright';
import type { Config } from '@/types';

export class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;

  constructor(private config: Config) {}

  async launch(): Promise<Browser> {
    const { type, headless, viewport } = this.config.browser;

    const browserType = type === 'firefox' ? firefox : type === 'webkit' ? webkit : chromium;
    this.browser = await browserType.launch({ headless });

    this.context = await this.browser.newContext({
      viewport,
      recordVideo: { dir: './videos/' },
      ignoreHTTPSErrors: true  // 忽略 HTTPS 证书错误
    });

    return this.browser;
  }

  async newPage(): Promise<Page> {
    if (!this.context) {
      throw new Error('Browser context not initialized');
    }
    return this.context.newPage();
  }

  async close(): Promise<void> {
    if (this.context) {
      await this.context.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
  }

  getContext(): BrowserContext | null {
    return this.context;
  }
}
