import { promises as fs } from 'fs';
import path from 'path';
import { logger } from '@/utils/logger';

export async function initCommand(name: string) {
  const projectDir = path.join(process.cwd(), name);

  try {
    await fs.mkdir(projectDir, { recursive: true });
    await fs.mkdir(path.join(projectDir, 'cases'), { recursive: true });

    const config = {
      name,
      browser: {
        type: 'chromium',
        headless: false,
        viewport: { width: 1920, height: 1080 }
      },
      recording: {
        actions: ['click', 'fill', 'goto', 'scroll', 'hover'],
        screenshot: { enabled: true, onErrors: true }
      },
      evidence: {
        console: { enabled: true, types: ['log', 'warn', 'error'] },
        network: { enabled: true }
      }
    };

    await fs.writeFile(
      path.join(projectDir, 'evidence.config.json'),
      JSON.stringify(config, null, 2)
    );

    logger.info(`创建项目目录: ${projectDir}`);
    logger.info('下一步：');
    logger.info(`  cd ${name}`);
    logger.info('  evidence record --url https://example.com');
  } catch (error) {
    logger.error(`初始化失败: ${error}`);
  }
}
