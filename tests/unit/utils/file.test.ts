// tests/unit/utils/file.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { FileUtil } from '@/utils/file';
import { promises as fs } from 'fs';
import path from 'path';

describe('FileUtil', () => {
  const testDir = './test-tmp';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should ensure directory exists', async () => {
    const dirPath = path.join(testDir, 'subdir');
    await FileUtil.ensureDir(dirPath);
    const stat = await fs.stat(dirPath);
    expect(stat.isDirectory()).toBe(true);
  });

  it('should write and read JSON file', async () => {
    const filePath = path.join(testDir, 'test.json');
    const data = { key: 'value' };
    await FileUtil.writeJSON(filePath, data);
    const result = await FileUtil.readJSON(filePath);
    expect(result).toEqual(data);
  });

  it('should check if file exists', async () => {
    const filePath = path.join(testDir, 'exists.txt');
    await fs.writeFile(filePath, 'test');
    const exists = await FileUtil.exists(filePath);
    expect(exists).toBe(true);
  });

  it('should return false for non-existent file', async () => {
    const exists = await FileUtil.exists('./non-existent-file.txt');
    expect(exists).toBe(false);
  });

  it('should write and read text file', async () => {
    const filePath = path.join(testDir, 'test.txt');
    const content = 'test content';
    await FileUtil.write(filePath, content);
    const result = await FileUtil.read(filePath);
    expect(result).toBe(content);
  });
});
