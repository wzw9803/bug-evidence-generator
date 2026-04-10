// tests/unit/executor/browser-manager.test.ts
import { describe, it, expect } from 'vitest';
import { BrowserManager } from '@/executor/browser-manager';
import type { Config } from '@/types';

describe('BrowserManager', () => {
  it('should launch browser', async () => {
    const config: Config = {
      name: 'test',
      browser: {
        type: 'chromium',
        headless: true,
        viewport: { width: 1920, height: 1080 }
      },
      recording: {
        actions: [],
        screenshot: {
          enabled: false,
          onErrors: false
        }
      },
      evidence: {
        console: {
          enabled: false,
          types: []
        },
        network: {
          enabled: false
        }
      }
    };

    const manager = new BrowserManager(config);
    const browser = await manager.launch();
    expect(browser).toBeDefined();
    expect(manager.getContext()).toBeDefined();
    await manager.close();
  });

  it('should create new page', async () => {
    const config: Config = {
      name: 'test',
      browser: {
        type: 'chromium',
        headless: true,
        viewport: { width: 1920, height: 1080 }
      },
      recording: {
        actions: [],
        screenshot: {
          enabled: false,
          onErrors: false
        }
      },
      evidence: {
        console: {
          enabled: false,
          types: []
        },
        network: {
          enabled: false
        }
      }
    };
    const manager = new BrowserManager(config);
    await manager.launch();
    const page = await manager.newPage();
    expect(page).toBeDefined();
    await manager.close();
  });
});
