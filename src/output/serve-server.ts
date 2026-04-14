import express from 'express';
import path from 'path';
import { logger } from '@/utils/logger';

export class ServeServer {
  private server: any = null;
  private port: number = 0;

  async start(evidenceDir: string, port: number = 3000): Promise<number> {
    const app = express();

    // 转换为绝对路径
    const absoluteEvidenceDir = path.resolve(evidenceDir);

    // 静态文件服务
    app.use(express.static(absoluteEvidenceDir));

    // 主页路由
    app.get('/', (req, res) => {
      res.sendFile(path.join(absoluteEvidenceDir, 'report.html'));
    });

    return new Promise((resolve, reject) => {
      this.server = app.listen(port, () => {
        const actualPort = (this.server.address() as any).port;
        this.port = actualPort;
        logger.info(`Evidence server running at http://localhost:${actualPort}`);
        resolve(actualPort);
      });
    });
  }

  async stop(): Promise<void> {
    if (this.server) {
      return new Promise((resolve, reject) => {
        this.server.close((err: any) => {
          if (err) {
            reject(err);
          } else {
            this.server = null;
            this.port = 0;
            resolve();
          }
        });
      });
    }
  }

  getPort(): number {
    return this.port;
  }

  isRunning(): boolean {
    return this.server !== null;
  }
}
