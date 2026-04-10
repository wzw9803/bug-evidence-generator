// src/collector/dom-snapshot.ts
import type { Page } from 'playwright';
import { FileUtil } from '@/utils/file';
import path from 'path';

export class DOMSnapshotCollector {
  private snapshots: Map<string, string> = new Map();

  async capture(page: Page, label?: string): Promise<string> {
    const html = await page.content();
    const id = this.generateSnapshotId();

    this.snapshots.set(id, html);
    return html;
  }

  async saveSnapshot(outputDir: string, id: string): Promise<string> {
    const html = this.snapshots.get(id);
    if (!html) {
      throw new Error(`Snapshot ${id} not found`);
    }

    const filePath = path.join(outputDir, `snapshot-${id}.html`);
    await FileUtil.ensureDir(outputDir);
    await FileUtil.write(filePath, html);

    return filePath;
  }

  generateSnapshotId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getSnapshot(id: string): string | undefined {
    return this.snapshots.get(id);
  }

  clear(): void {
    this.snapshots.clear();
  }
}
