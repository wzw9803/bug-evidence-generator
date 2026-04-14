import { BrowserManager } from '@/executor/browser-manager';
import { ActionRecorder } from '@/recorder/action-recorder';
import { TraceRecorder } from '@/executor/trace-recorder';
import { ConsoleCollector, NetworkCollector, ScreenshotCollector } from '@/collector';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { ConfigLoader } from '@/config';
import { logger } from '@/utils/logger';
import { FileUtil } from '@/utils/file';

export async function recordCommand(options: { url: string; output: string }) {
  logger.info(`开始录制: ${options.url}`);

  // 加载配置
  const configLoader = new ConfigLoader();
  const config = await configLoader.load('./evidence.config.json');

  // 初始化组件
  const browserManager = new BrowserManager(config);
  const actionRecorder = new ActionRecorder();
  const consoleCollector = new ConsoleCollector();
  const networkCollector = new NetworkCollector();
  const screenshotCollector = new ScreenshotCollector();
  const traceRecorder = new TraceRecorder(browserManager);

  let page: any = null;

  try {
    // 启动浏览器
    await browserManager.launch();
    page = await browserManager.newPage();

    // 开始录制 trace
    await traceRecorder.start();

    // 设置事件监听
    page.on('console', (msg: any) => {
      consoleCollector.addLog(msg.type(), msg.text(), msg.location().url);
    });

    page.on('request', (request: any) => {
      networkCollector.addRequest(request);
    });

    page.on('response', (response: any) => {
      networkCollector.addResponse(response);
    });

    logger.info('浏览器已启动，开始操作...');
    logger.info('关闭浏览器窗口结束录制');

    // 导航到目标 URL
    await page.goto(options.url);

    // 等待浏览器关闭
    await new Promise(resolve => {
      page.on('close', resolve);
    });

  } catch (error: any) {
    logger.error(`录制过程出错: ${error.message}`);
  } finally {
    let tracePath: string | null = null;
    let screenshotPath: string = '';

    // 停止录制 trace
    try {
      tracePath = await traceRecorder.stop();
      if (tracePath) {
        logger.success('Trace 录制已保存');
      }
    } catch (error: any) {
      logger.warn(`Trace 录制失败: ${error.message}`);
    }

    // 截图
    try {
      if (page && !page.isClosed()) {
        await FileUtil.ensureDir('./screenshots');
        screenshotPath = `./screenshots/final-${Date.now()}.png`;
        await page.screenshot({ path: screenshotPath });
        logger.success('截图已保存');
      }
    } catch (error: any) {
      logger.warn(`截图失败: ${error.message}`);
    }

    // 构建证据包
    try {
      const builder = new PackageBuilder();
      const packagePath = await builder.build(options.output, {
        name: 'Recorded Bug',
        steps: actionRecorder.getSteps(),
        evidence: {
          console: consoleCollector.getLogs(),
          network: networkCollector.getLogs(),
          errors: [],
          screenshots: screenshotPath ? [screenshotPath] : [],
          tracePath: tracePath || undefined
        }
      });

      const reportGenerator = new ReportGenerator();
      await reportGenerator.generate(packagePath, {
        name: 'Recorded Bug',
        steps: actionRecorder.getSteps(),
        evidence: {
          console: consoleCollector.getLogs(),
          network: networkCollector.getLogs(),
          errors: [],
          screenshots: screenshotPath ? [screenshotPath] : []
        }
      });

      logger.success(`证据包已生成: ${packagePath}`);
      logger.info(`运行 'evidence serve ${packagePath}' 查看报告`);
    } catch (error: any) {
      logger.error(`生成证据包失败: ${error.message}`);
    }

    // 确保浏览器关闭
    try {
      await browserManager.close();
      logger.info('浏览器已关闭');
    } catch (error: any) {
      // 忽略关闭错误
    }
  }
}
