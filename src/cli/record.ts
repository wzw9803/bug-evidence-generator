import { BrowserManager } from '@/executor/browser-manager';
import { ActionRecorder } from '@/recorder/action-recorder';
import { TraceRecorder } from '@/executor/trace-recorder';
import { ConsoleCollector, NetworkCollector, ScreenshotCollector } from '@/collector';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { ConfigLoader } from '@/config';
import { logger } from '@/utils/logger';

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

  try {
    // 启动浏览器
    await browserManager.launch();
    const page = await browserManager.newPage();

    // 开始录制 trace
    await traceRecorder.start('./traces');

    // 设置事件监听
    page.on('console', msg => {
      consoleCollector.addLog(msg.type(), msg.text(), msg.location().url);
    });

    page.on('request', request => {
      networkCollector.addRequest(request);
    });

    page.on('response', response => {
      networkCollector.addResponse(response);
    });

    logger.info('浏览器已启动，开始操作...');
    logger.info('按 Ctrl+C 结束录制');

    // 导航到目标 URL
    await page.goto(options.url);

    // 等待用户操作（实际项目中需要更复杂的交互）
    await new Promise(resolve => {
      process.on('SIGINT', resolve);
    });

  } finally {
    // 停止录制
    const tracePath = await traceRecorder.stop();

    // 收集截图
    const screenshotPath = `./screenshots/final-${Date.now()}.png`;

    // 构建证据包
    const builder = new PackageBuilder();
    const packagePath = await builder.build(options.output, {
      name: 'Recorded Bug',
      steps: actionRecorder.getSteps(),
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: [screenshotPath],
        tracePath
      }
    });

    // 生成报告
    const reportGenerator = new ReportGenerator();
    await reportGenerator.generate(packagePath, {
      name: 'Recorded Bug',
      steps: actionRecorder.getSteps(),
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: [screenshotPath]
      }
    });

    await browserManager.close();

    logger.success(`证据包已生成: ${packagePath}`);
    logger.info(`运行 'evidence serve ${packagePath}' 查看报告`);
  }
}
