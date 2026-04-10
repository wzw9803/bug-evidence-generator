// tests/unit/output/package-builder.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PackageBuilder } from '@/output/package-builder';
import { promises as fs } from 'fs';
import path from 'path';
import type { Step, Evidence } from '@/types';

describe('PackageBuilder', () => {
  const testDir = './test-evidence-packages';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should build evidence package', async () => {
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const stat = await fs.stat(packagePath);
    expect(stat.isDirectory()).toBe(true);
  });

  it('should create manifest.json', async () => {
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const manifestPath = path.join(packagePath, 'manifest.json');
    const exists = await fs.access(manifestPath).then(() => true).catch(() => false);
    expect(exists).toBe(true);
  });

  it('should create directory structure', async () => {
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const expectedDirs = ['videos', 'screenshots', 'logs', 'dom-snapshots', 'dom-diff'];
    for (const dir of expectedDirs) {
      const dirPath = path.join(packagePath, dir);
      const stat = await fs.stat(dirPath);
      expect(stat.isDirectory()).toBe(true);
    }
  });

  it('should save steps.yaml', async () => {
    const builder = new PackageBuilder();
    const steps: Step[] = [
      { action: 'goto', url: 'https://example.com' },
      { action: 'click', selector: '#button' }
    ];

    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps,
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const stepsPath = path.join(packagePath, 'steps.yaml');
    const exists = await fs.access(stepsPath).then(() => true).catch(() => false);
    expect(exists).toBe(true);
  });

  it('should save console logs', async () => {
    const builder = new PackageBuilder();
    const evidence: Evidence = {
      console: [
        { type: 'log', text: 'Test log', location: 'test.js:1', timestamp: Date.now() }
      ],
      network: [],
      errors: [],
      screenshots: []
    };

    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence
    });

    const consoleLogPath = path.join(packagePath, 'logs/console.json');
    const exists = await fs.access(consoleLogPath).then(() => true).catch(() => false);
    expect(exists).toBe(true);
  });

  it('should save network logs', async () => {
    const builder = new PackageBuilder();
    const evidence: Evidence = {
      console: [],
      network: [
        {
          method: 'GET',
          url: 'https://example.com/api/data',
          status: 200,
          timestamp: Date.now()
        }
      ],
      errors: [],
      screenshots: []
    };

    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence
    });

    const networkLogPath = path.join(packagePath, 'logs/network.json');
    const exists = await fs.access(networkLogPath).then(() => true).catch(() => false);
    expect(exists).toBe(true);
  });

  it('should save error logs', async () => {
    const builder = new PackageBuilder();
    const evidence: Evidence = {
      console: [],
      network: [],
      errors: [
        {
          name: 'Error',
          message: 'Test error',
          stack: 'at test.js:1',
          timestamp: Date.now()
        }
      ],
      screenshots: []
    };

    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence
    });

    const errorLogPath = path.join(packagePath, 'logs/errors.json');
    const exists = await fs.access(errorLogPath).then(() => true).catch(() => false);
    expect(exists).toBe(true);
  });

  it('should generate correct manifest metadata', async () => {
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      description: 'Test bug description',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const manifestPath = path.join(packagePath, 'manifest.json');
    const content = await fs.readFile(manifestPath, 'utf-8');
    const manifest = JSON.parse(content);

    expect(manifest.meta.generator).toBe('bug-evidence-generator@0.2.0');
    expect(manifest.meta.createdAt).toBeDefined();
    expect(manifest.execution.totalSteps).toBe(0);
    expect(manifest.execution.screenshotCount).toBe(0);
    expect(manifest.execution.errorCount).toBe(0);
  });

  it('should count evidence correctly in manifest', async () => {
    const builder = new PackageBuilder();
    const evidence: Evidence = {
      console: [
        { type: 'log', text: 'Log 1', location: 'test.js:1', timestamp: Date.now() }
      ],
      network: [
        {
          method: 'GET',
          url: 'https://example.com/api',
          status: 200,
          timestamp: Date.now()
        }
      ],
      errors: [
        { name: 'Error', message: 'Error 1', timestamp: Date.now() }
      ],
      screenshots: ['screenshot1.png', 'screenshot2.png']
    };

    const steps: Step[] = [
      { action: 'goto', url: 'https://example.com' }
    ];

    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps,
      evidence
    });

    const manifestPath = path.join(packagePath, 'manifest.json');
    const content = await fs.readFile(manifestPath, 'utf-8');
    const manifest = JSON.parse(content);

    expect(manifest.execution.totalSteps).toBe(1);
    expect(manifest.execution.screenshotCount).toBe(2);
    expect(manifest.execution.errorCount).toBe(1);
  });
});
