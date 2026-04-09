// tests/unit/config/loader.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ConfigLoader } from '@/config/loader';
import { promises as fs } from 'fs';
import path from 'path';

describe('ConfigLoader', () => {
  const testDir = './test-config';
  const configPath = path.join(testDir, 'evidence.config.json');

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should load config from JSON file', async () => {
    const config = {
      name: 'test',
      browser: {
        type: 'chromium',
        headless: false,
        viewport: { width: 1920, height: 1080 }
      },
      recording: {
        actions: ['click', 'fill'],
        screenshot: { enabled: true, onErrors: true }
      },
      evidence: {
        console: { enabled: true, types: ['log', 'error'] },
        network: { enabled: true }
      }
    };

    await fs.writeFile(configPath, JSON.stringify(config), 'utf-8');
    const loader = new ConfigLoader();
    const loaded = await loader.load(configPath);
    expect(loaded.name).toBe('test');
    expect(loaded.browser.type).toBe('chromium');
  });

  it('should use default config when file not found', async () => {
    const loader = new ConfigLoader();
    const config = await loader.load('./not-exist.json');
    expect(config.browser.type).toBe('chromium');
    expect(config.recording.actions).toContain('click');
  });
});
