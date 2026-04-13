import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ReportGenerator } from '@/output/report-generator';
import { promises as fs } from 'fs';
import path from 'path';
import { FileUtil } from '@/utils/file';

describe('ReportGenerator', () => {
  const testDir = './test-reports';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should generate HTML report', async () => {
    const generator = new ReportGenerator();
    const reportPath = await generator.generate(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    expect(reportPath).toContain('.html');
    const exists = await FileUtil.exists(reportPath);
    expect(exists).toBe(true);
  });

  it('should include bug name in report', async () => {
    const generator = new ReportGenerator();
    const reportPath = await generator.generate(testDir, {
      name: 'Critical Login Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const content = await FileUtil.read(reportPath);
    expect(content).toContain('Critical Login Bug');
  });
});
