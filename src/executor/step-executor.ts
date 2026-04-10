// src/executor/step-executor.ts
import type { Page } from 'playwright';
import type { Step, StepResult } from '@/types';
import { StepStatus } from '@/types';
import { BrowserManager } from './browser-manager';

export class StepExecutor {
  private page: Page | null = null;

  constructor(private browserManager: BrowserManager) {}

  async execute(step: Step): Promise<StepResult> {
    const startTime = Date.now();

    try {
      if (!this.page) {
        this.page = await this.browserManager.newPage();
      }

      // Set timeout if specified
      if (step.timeout) {
        this.page.setDefaultTimeout(step.timeout);
      }

      await this.executeAction(step);

      return {
        step,
        status: StepStatus.SUCCESS,
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        step,
        status: StepStatus.FAILED,
        error: error as Error,
        duration: Date.now() - startTime
      };
    }
  }

  private async executeAction(step: Step): Promise<void> {
    switch (step.action) {
      case 'goto':
        await this.page!.goto(step.url, { waitUntil: 'domcontentloaded' });
        break;

      case 'click':
        await this.page!.click(step.selector);
        if (step.waitFor === 'navigation') {
          await this.page!.waitForLoadState('domcontentloaded');
        }
        break;

      case 'fill':
        await this.page!.fill(step.selector, step.value);
        break;

      case 'scroll':
        if (step.selector) {
          await this.page!.locator(step.selector).scrollIntoViewIfNeeded();
        } else {
          await this.page!.evaluate(({ x, y }) => {
            window.scrollBy(x || 0, y || 0);
          }, { x: step.x, y: step.y });
        }
        break;

      case 'hover':
        await this.page!.hover(step.selector);
        break;

      default:
        throw new Error(`Unknown action: ${(step as any).action}`);
    }
  }

  getPage(): Page | null {
    return this.page;
  }
}
