import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ServeServer } from '@/output/serve-server';
import { promises as fs } from 'fs';
import path from 'path';

describe('ServeServer', () => {
  const testDir = './test-serve-dir';
  let server: ServeServer;

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
    await fs.writeFile(path.join(testDir, 'test.html'), '<html>Test</html>');
    server = new ServeServer();
  });

  afterEach(async () => {
    await server.stop();
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should start server', async () => {
    const port = await server.start(testDir, 0); // 使用随机端口
    expect(port).toBeGreaterThan(0);
  });

  it('should stop server', async () => {
    await server.start(testDir, 0);
    await server.stop();
    expect(server.isRunning()).toBe(false);
  });
});
