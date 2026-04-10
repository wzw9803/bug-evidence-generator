// src/collector/screenshot-collector.ts
export class ScreenshotCollector {
  private screenshots: string[] = [];

  addScreenshot(path: string): void {
    this.screenshots.push(path);
  }

  getScreenshots(): string[] {
    return [...this.screenshots];
  }

  clear(): void {
    this.screenshots = [];
  }
}
