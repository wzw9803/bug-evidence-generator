// tests/unit/executor/step-executor.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StepExecutor } from '@/executor/step-executor';
import { BrowserManager } from '@/executor/browser-manager';
import type { Step, Config } from '@/types';
import { StepStatus } from '@/types';

describe('StepExecutor', () => {
  let executor: StepExecutor;
  let browserManager: BrowserManager;

  beforeEach(async () => {
    const config: Config = {
      browser: { type: 'chromium', headless: true, viewport: { width: 1920, height: 1080 } }
    } as Config;

    browserManager = new BrowserManager(config);
    await browserManager.launch();
    executor = new StepExecutor(browserManager);
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should execute goto step', async () => {
    const step: Step = {
      action: 'goto',
      url: 'https://example.com'
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);
  });

  it('should execute click step', async () => {
    // First navigate to a page
    await executor.execute({ action: 'goto', url: 'https://example.com' });

    const step: Step = {
      action: 'click',
      selector: 'body'
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);
  });

  it('should execute fill step', async () => {
    // Create a simple HTML page with an input using data URL
    const html = `
      <!DOCTYPE html>
      <html>
        <body>
          <input type="text" id="test-input" />
        </body>
      </html>
    `;
    const dataUrl = `data:text/html,${encodeURIComponent(html)}`;

    await executor.execute({ action: 'goto', url: dataUrl });

    const step: Step = {
      action: 'fill',
      selector: '#test-input',
      value: 'test value'
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);

    // Verify the value was filled
    const page = executor.getPage();
    if (page) {
      const value = await page.inputValue('#test-input');
      expect(value).toBe('test value');
    }
  });

  it('should execute scroll step with selector', async () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <body>
          <div id="scrollable" style="height: 100px; overflow: auto;">
            <div style="height: 1000px;">Content</div>
          </div>
        </body>
      </html>
    `;
    const dataUrl = `data:text/html,${encodeURIComponent(html)}`;

    await executor.execute({ action: 'goto', url: dataUrl });

    const step: Step = {
      action: 'scroll',
      selector: '#scrollable'
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);
  });

  it('should execute scroll step with x/y coordinates', async () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <body style="height: 2000px;">
          <div>Content</div>
        </body>
      </html>
    `;
    const dataUrl = `data:text/html,${encodeURIComponent(html)}`;

    await executor.execute({ action: 'goto', url: dataUrl });

    const step: Step = {
      action: 'scroll',
      x: 100,
      y: 200
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);
  });

  it('should execute hover step', async () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <body>
          <button id="hover-btn">Hover me</button>
        </body>
      </html>
    `;
    const dataUrl = `data:text/html,${encodeURIComponent(html)}`;

    await executor.execute({ action: 'goto', url: dataUrl });

    const step: Step = {
      action: 'hover',
      selector: '#hover-btn'
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);
  });

  it('should handle errors gracefully', async () => {
    // First navigate to a page
    await executor.execute({ action: 'goto', url: 'https://example.com' });

    const step: Step = {
      action: 'click',
      selector: '#non-existent-element',
      timeout: 1000  // Set a short timeout to fail fast
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.FAILED);
    expect(result.error).toBeDefined();
    expect(result.duration).toBeGreaterThan(0);
  }, 10000);

  it('should support waitFor navigation on click', async () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <body>
          <a id="nav-link" href="#section">Navigate</a>
          <div id="section" style="margin-top: 1000px;">Section</div>
        </body>
      </html>
    `;
    const dataUrl = `data:text/html,${encodeURIComponent(html)}`;

    await executor.execute({ action: 'goto', url: dataUrl });

    const step: Step = {
      action: 'click',
      selector: '#nav-link',
      waitFor: 'navigation'
    };

    const result = await executor.execute(step);
    expect(result.status).toBe(StepStatus.SUCCESS);
  });
});
