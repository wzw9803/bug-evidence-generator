import { ServeServer } from '@/output/serve-server';
import { logger } from '@/utils/logger';

export async function serveCommand(options: { path: string; port: string }) {
  const port = parseInt(options.port) || 3000;
  
  logger.info(`启动证据服务器: ${options.path}`);
  
  const server = new ServeServer();
  await server.start(options.path, port);
  
  logger.success(`服务器运行在 http://localhost:${port}`);
  logger.info('按 Ctrl+C 停止服务器');
  
  // 等待中断信号
  await new Promise(resolve => {
    process.on('SIGINT', resolve);
  });
  
  await server.stop();
  logger.info('服务器已停止');
}
