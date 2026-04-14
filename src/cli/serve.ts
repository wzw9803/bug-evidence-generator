import { ServeServer } from '@/output/serve-server';
import { logger } from '@/utils/logger';

export async function serveCommand(path: string, options: { port: string }) {
  const port = parseInt(options.port) || 3000;

  logger.info(`启动证据服务器: ${path}`);

  const server = new ServeServer();
  await server.start(path, port);

  logger.success(`服务器运行在 http://localhost:${port}`);
  logger.info('按 Ctrl+C 停止服务器');

  // 等待中断信号
  await new Promise(resolve => {
    process.on('SIGINT', resolve);
  });

  await server.stop();
  logger.info('服务器已停止');
}
