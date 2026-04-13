import type { Evidence, Step, EvidenceManifest } from '@/types';
import { FileUtil } from '@/utils/file';
import path from 'path';

export interface ReportOptions {
  name: string;
  description?: string;
  steps: Step[];
  evidence: Evidence;
  manifest?: EvidenceManifest;
}

export class ReportGenerator {
  async generate(outputDir: string, options: ReportOptions): Promise<string> {
    const templatePath = path.join(__dirname, '../../templates/report/report.html');
    const cssPath = path.join(__dirname, '../../templates/report/report.css');

    let template = await FileUtil.read(templatePath);

    // 替换模板变量
    template = this.replaceTemplateVariables(template, options);

    const reportPath = path.join(outputDir, 'report.html');
    await FileUtil.write(reportPath, template);

    // 复制 CSS
    const cssContent = await FileUtil.read(cssPath);
    await FileUtil.write(path.join(outputDir, 'report.css'), cssContent);

    return reportPath;
  }

  private replaceTemplateVariables(
    template: string,
    options: ReportOptions
  ): string {
    return template
      .replace('{{BUG_NAME}}', options.name)
      .replace('{{TIMESTAMP}}', new Date().toISOString())
      .replace('{{STATUS}}', '待验证')
      .replace('{{STATUS_CLASS}}', 'uncertain')
      .replace('{{TOTAL_STEPS}}', options.steps.length.toString())
      .replace('{{ERROR_COUNT}}', options.evidence.errors.length.toString())
      .replace('{{SCREENSHOT_COUNT}}', options.evidence.screenshots.length.toString())
      .replace('{{STEPS_CONTENT}}', this.generateStepsHtml(options.steps))
      .replace('{{CONSOLE_LOGS}}', this.generateConsoleLogsHtml(options.evidence.console))
      .replace('{{NETWORK_LOGS}}', this.generateNetworkLogsHtml(options.evidence.network))
      .replace('{{SCREENSHOTS}}', this.generateScreenshotsHtml(options.evidence.screenshots))
      .replace('{{ENVIRONMENT}}', JSON.stringify({}, null, 2));
  }

  private generateStepsHtml(steps: Step[]): string {
    if (steps.length === 0) {
      return '<p>无步骤记录</p>';
    }

    return steps.map((step, index) => `
      <div class="step">
        <span class="step-number">${index + 1}</span>
        <span class="step-action">${step.action}</span>
        ${step.description ? `<span class="step-description">${step.description}</span>` : ''}
      </div>
    `).join('');
  }

  private generateConsoleLogsHtml(logs: any[]): string {
    if (logs.length === 0) {
      return '<p>无 console 日志</p>';
    }

    return '<pre>' + JSON.stringify(logs, null, 2) + '</pre>';
  }

  private generateNetworkLogsHtml(logs: any[]): string {
    if (logs.length === 0) {
      return '<p>无网络请求日志</p>';
    }

    return '<pre>' + JSON.stringify(logs, null, 2) + '</pre>';
  }

  private generateScreenshotsHtml(screenshots: string[]): string {
    if (screenshots.length === 0) {
      return '<p>无截图</p>';
    }

    return screenshots.map(path => `
      <div class="screenshot">
        <img src="${path}" alt="Screenshot">
      </div>
    `).join('');
  }
}
