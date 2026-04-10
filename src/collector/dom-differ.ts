// src/collector/dom-differ.ts

/**
 * Result of comparing two DOM snapshots.
 *
 * Note: This is a simple line-based diff implementation that compares HTML content
 * line by line. It has the following limitations:
 *
 * - Cannot detect modifications (lines that changed but are still present)
 * - Cannot detect line reordering
 * - May produce false positives when the same content appears multiple times
 * - Does not parse or understand HTML structure
 *
 * For production use, consider using a more sophisticated diff library like 'diff'
 * or a DOM-specific comparison tool.
 */
export interface DOMDiffResult {
  /** Lines present in afterHtml but not in beforeHtml */
  added: string[];
  /** Lines present in beforeHtml but not in afterHtml */
  removed: string[];
  /** Summary of detected changes */
  summary: string;
}

export class DOMDiffer {
  /**
   * Compare two HTML strings and detect differences.
   *
   * This implementation uses a simple line-based comparison that identifies
   * added and removed lines, but cannot detect modifications or reordering.
   *
   * @param beforeHtml - Original HTML content
   * @param afterHtml - Modified HTML content
   * @returns Promise resolving to diff results
   */
  async diff(
    beforeHtml: string,
    afterHtml: string
  ): Promise<DOMDiffResult> {
    const added: string[] = [];
    const removed: string[] = [];

    // Simple line-based diff algorithm
    // Note: This approach has limitations - it cannot detect:
    // - Modified lines (lines that changed content but still exist)
    // - Line reordering
    // - Duplicated lines accurately
    const beforeLines = beforeHtml.split('\n');
    const afterLines = afterHtml.split('\n');

    // Detect added lines
    for (const line of afterLines) {
      if (!beforeLines.includes(line)) {
        added.push(line.trim());
      }
    }

    // Detect removed lines
    for (const line of beforeLines) {
      if (!afterLines.includes(line)) {
        removed.push(line.trim());
      }
    }

    const summary = this.generateSummary(added, removed);

    return {
      added,
      removed,
      summary
    };
  }

  private generateSummary(
    added: string[],
    removed: string[]
  ): string {
    const parts: string[] = [];

    if (added.length > 0) {
      parts.push(`${added.length} lines added`);
    }
    if (removed.length > 0) {
      parts.push(`${removed.length} lines removed`);
    }

    return parts.length > 0 ? parts.join(', ') : 'No changes detected';
  }
}
