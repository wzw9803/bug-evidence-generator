import { logger } from '@/utils/logger';

export async function runCommand(options: { steps: string; url: string; output: string }) {
  logger.info('执行功能将在阶段 2 实现');
  logger.info(`Steps: ${options.steps}`);
  logger.info(`URL: ${options.url}`);
  logger.info(`Output: ${options.output}`);
}
