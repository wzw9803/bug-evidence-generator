// tests/unit/collector/dom-snapshot.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DOMSnapshotCollector } from '@/collector/dom-snapshot';
import { DOMDiffer } from '@/collector/dom-differ';
import { BrowserManager } from '@/executor/browser-manager';
import { getDefaultConfig } from '@/config';
import path from 'path';
import { promises as fs } from 'fs';

describe('DOMSnapshotCollector', () => {
  let browserManager: BrowserManager;
  let collector: DOMSnapshotCollector;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    collector = new DOMSnapshotCollector();
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should capture DOM snapshot', async () => {
    const page = await browserManager.newPage();
    await page.goto('data:text/html,<div id="test">Hello</div>');

    const snapshot = await collector.capture(page);
    expect(snapshot).toContain('id="test"');
    expect(snapshot).toContain('Hello');
  });

  it('should generate unique snapshot ID', () => {
    const id1 = collector.generateSnapshotId();
    const id2 = collector.generateSnapshotId();
    expect(id1).not.toBe(id2);
  });

  it('should save snapshot to file', async () => {
    const page = await browserManager.newPage();
    await page.goto('data:text/html,<div id="test">Save Test</div>');

    const snapshot = await collector.capture(page);
    const id = Array.from(collector['snapshots'].keys())[0];

    const outputDir = path.join(process.cwd(), 'test-output', 'snapshots');
    const filePath = await collector.saveSnapshot(outputDir, id);

    expect(await fs.stat(filePath)).toBeDefined();
    const savedContent = await fs.readFile(filePath, 'utf-8');
    expect(savedContent).toContain('Save Test');

    // Clean up
    await fs.rm(outputDir, { recursive: true, force: true });
  });

  it('should get snapshot by ID', async () => {
    const page = await browserManager.newPage();
    await page.goto('data:text/html,<div>Test Content</div>');

    await collector.capture(page);
    const id = Array.from(collector['snapshots'].keys())[0];
    const snapshot = collector.getSnapshot(id);

    expect(snapshot).toContain('Test Content');
  });

  it('should clear all snapshots', async () => {
    const page = await browserManager.newPage();
    await page.goto('data:text/html,<div>Clear Test</div>');

    await collector.capture(page);
    expect(collector['snapshots'].size).toBe(1);

    collector.clear();
    expect(collector['snapshots'].size).toBe(0);
  });

  it('should throw error when saving non-existent snapshot', async () => {
    const outputDir = path.join(process.cwd(), 'test-output');
    await expect(collector.saveSnapshot(outputDir, 'non-existent-id'))
      .rejects.toThrow('Snapshot non-existent-id not found');
  });
});

describe('DOMDiffer', () => {
  let differ: DOMDiffer;

  beforeEach(() => {
    differ = new DOMDiffer();
  });

  it('should detect added lines', async () => {
    const before = '<div>Line 1</div>';
    const after = '<div>Line 1</div>\n<div>Line 2</div>';

    const result = await differ.diff(before, after);

    expect(result.added.length).toBeGreaterThan(0);
    expect(result.summary).toContain('added');
  });

  it('should detect removed lines', async () => {
    const before = '<div>Line 1</div>\n<div>Line 2</div>';
    const after = '<div>Line 1</div>';

    const result = await differ.diff(before, after);

    expect(result.removed.length).toBeGreaterThan(0);
    expect(result.summary).toContain('removed');
  });

  it('should detect no changes', async () => {
    const html = '<div>Same Content</div>';
    const result = await differ.diff(html, html);

    expect(result.added).toHaveLength(0);
    expect(result.removed).toHaveLength(0);
    expect(result.summary).toBe('No changes detected');
  });

  it('should detect complex changes', async () => {
    const before = `
<html>
<body>
  <div id="old">Old Content</div>
</body>
</html>`;

    const after = `
<html>
<body>
  <div id="new">New Content</div>
  <div id="added">Added Content</div>
</body>
</html>`;

    const result = await differ.diff(before, after);

    expect(result.added.length).toBeGreaterThan(0);
    expect(result.removed.length).toBeGreaterThan(0);
    expect(result.summary).toContain('added');
    expect(result.summary).toContain('removed');
  });
});
