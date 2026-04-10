import { logger } from '@/utils/logger';

export async function recordCommand(options: { url: string; output: string }) {
  logger.info('录制功能将在阶段 2 实现');
  logger.info(`URL: ${options.url}`);
  logger.info(`Output: ${options.output}`);
}
