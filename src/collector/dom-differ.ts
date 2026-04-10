// src/collector/dom-differ.ts
import type { Page } from 'playwright';

export interface DOMDiffResult {
  added: string[];
  removed: string[];
  modified: string[];
  summary: string;
}

export class DOMDiffer {
  async diff(
    beforeHtml: string,
    afterHtml: string
  ): Promise<DOMDiffResult> {
    const added: string[] = [];
    const removed: string[] = [];
    const modified: string[] = [];

    // 简单的 diff 算法（实际项目中可以使用更复杂的 diff 库）
    const beforeLines = beforeHtml.split('\n');
    const afterLines = afterHtml.split('\n');

    // 检测新增行
    for (const line of afterLines) {
      if (!beforeLines.includes(line)) {
        added.push(line.trim());
      }
    }

    // 检测删除行
    for (const line of beforeLines) {
      if (!afterLines.includes(line)) {
        removed.push(line.trim());
      }
    }

    const summary = this.generateSummary(added, removed, modified);

    return {
      added,
      removed,
      modified,
      summary
    };
  }

  private generateSummary(
    added: string[],
    removed: string[],
    modified: string[]
  ): string {
    const parts: string[] = [];

    if (added.length > 0) {
      parts.push(`${added.length} lines added`);
    }
    if (removed.length > 0) {
      parts.push(`${removed.length} lines removed`);
    }
    if (modified.length > 0) {
      parts.push(`${modified.length} elements modified`);
    }

    return parts.length > 0 ? parts.join(', ') : 'No changes detected';
  }
}
