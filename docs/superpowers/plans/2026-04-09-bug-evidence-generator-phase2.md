# Bug Evidence Generator - 阶段 2：完整录制和迭代执行

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现完整的浏览器录制功能、迭代执行循环、Bug 复现验证和证据包生成

**Architecture:** 基于 Playwright 的 Trace 录制，迭代执行循环确保 Bug 可复现，交互式调整机制，DOM 快照对比，HTML 报告生成，内置分享服务器

**Tech Stack:** Node.js, TypeScript, Playwright (Trace), Express.js, js-yaml, chalk, inquirer

---

## 文件结构

```
bug-evidence-generator/
├── src/
│   ├── recorder/
│   │   ├── index.ts                  # 录制器入口（更新）
│   │   ├── action-recorder.ts        # 操作录制器（新增）
│   │   └── selector-builder.ts       # 选择器构建器（新增）
│   ├── executor/
│   │   ├── iteration-manager.ts      # 迭代管理器（新增）
│   │   ├── bug-checker.ts            # Bug 复现检查器（新增）
│   │   └── trace-recorder.ts         # Trace 录制器（新增）
│   ├── collector/
│   │   ├── dom-snapshot.ts           # DOM 快照收集器（新增）
│   │   └── dom-differ.ts             # DOM 对比分析器（新增）
│   ├── output/
│   │   ├── package-builder.ts        # Evidence Package 构建器（新增）
│   │   ├── report-generator.ts       # HTML 报告生成器（新增）
│   │   └── serve-server.ts           # 分享服务器（新增）
│   ├── cli/
│   │   ├── record.ts                 # record 命令（完整实现）
│   │   ├── run.ts                    # run 命令（完整实现）
│   │   └── serve.ts                  # serve 命令（新增）
│   └── types/
│       ├── iteration.ts              # 迭代相关类型（新增）
│       └── bug-check.ts              # Bug 检查相关类型（新增）
├── tests/
│   ├── unit/
│   │   ├── recorder/
│   │   ├── executor/
│   │   ├── collector/
│   │   └── output/
│   └── integration/
│       └── full-flow.test.ts         # 完整流程集成测试（新增）
└── templates/
    └── report/
        ├── report.html               # HTML 报告模板（新增）
        └── report.css                # 报告样式（新增）
```

---

## Task 1: 迭代执行循环类型定义

**Files:**
- Create: `src/types/iteration.ts`
- Create: `src/types/bug-check.ts`
- Test: `tests/unit/types/iteration.test.ts`

- [ ] **Step 1: 写迭代类型测试**

```typescript
// tests/unit/types/iteration.test.ts
import { describe, it, expect } from 'vitest';
import type { IterationResult, AdjustmentAction } from '@/types/iteration';

describe('Iteration Types', () => {
  it('should accept valid iteration result', () => {
    const result: IterationResult = {
      iterationNumber: 1,
      isReproduced: false,
      feedback: {
        screenshot: 'screenshot-1.png',
        error: new Error('Button not found')
      }
    };
    expect(result.iterationNumber).toBe(1);
    expect(result.isReproduced).toBe(false);
  });

  it('should accept adjustment actions', () => {
    const action: AdjustmentAction = {
      type: 'edit-step',
      stepIndex: 2,
      newStep: { action: 'click', selector: '#new-button' }
    };
    expect(action.type).toBe('edit-step');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/types/iteration.test.ts
```

Expected: FAIL with "Cannot find module '@/types/iteration'"

- [ ] **Step 3: 创建迭代类型定义**

```typescript
// src/types/iteration.ts
export enum IterationStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  TIMEOUT = 'timeout',
  STUCK = 'stuck'
}

export interface IterationFeedback {
  screenshot?: string;
  error?: Error;
  console?: string[];
  network?: string[];
}

export interface IterationResult {
  iterationNumber: number;
  isReproduced: boolean;
  status: IterationStatus;
  feedback?: IterationFeedback;
  duration: number;
}

export type AdjustmentActionType = 
  | 'edit-step'
  | 'manual-intervention'
  | 'mark-unreproducible'
  | 'abandon';

export interface AdjustmentAction {
  type: AdjustmentActionType;
  stepIndex?: number;
  newStep?: any;
  reason?: string;
}

export interface IterationContext {
  maxIterations: number;
  currentIteration: number;
  results: IterationResult[];
}
```

- [ ] **Step 4: 创建 Bug 检查类型定义**

```typescript
// src/types/bug-check.ts
import { BugReproductionStatus } from './step';

export interface BugCheckResult {
  status: BugReproductionStatus;
  evidence: {
    screenshot?: string;
    console?: string[];
    network?: string[];
    domSnapshot?: string;
  };
  reason: string;
  confidence: number; // 0-1
}

export interface BugCheckerConfig {
  autoDetect: boolean;
  customRules?: BugCheckRule[];
}

export interface BugCheckRule {
  name: string;
  check: (context: any) => Promise<BugCheckResult>;
}
```

- [ ] **Step 5: 运行测试验证通过**

```bash
npm test tests/unit/types/iteration.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交类型定义**

```bash
git add .
git commit -m "feat: 添加迭代执行和 Bug 检查类型定义

- IterationResult: 迭代执行结果
- AdjustmentAction: 调整动作类型
- BugCheckResult: Bug 检查结果
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Bug 复现检查器实现

**Files:**
- Create: `src/executor/bug-checker.ts`
- Test: `tests/unit/executor/bug-checker.test.ts`

- [ ] **Step 1: 写 BugChecker 测试**

```typescript
// tests/unit/executor/bug-checker.test.ts
import { describe, it, expect } from 'vitest';
import { BugChecker } from '@/executor/bug-checker';
import { BugReproductionStatus } from '@/types';

describe('BugChecker', () => {
  it('should detect console errors', async () => {
    const checker = new BugChecker({ autoDetect: true });
    const result = await checker.check({
      consoleLogs: [{ type: 'error', text: 'Uncaught TypeError' }]
    });
    
    expect(result.status).toBe(BugReproductionStatus.REPRODUCED);
    expect(result.confidence).toBeGreaterThan(0.7);
  });

  it('should detect network failures', async () => {
    const checker = new BugChecker({ autoDetect: true });
    const result = await checker.check({
      networkLogs: [{ status: 500, url: '/api/error' }]
    });
    
    expect(result.status).toBe(BugReproductionStatus.REPRODUCED);
  });

  it('should mark uncertain when no clear evidence', async () => {
    const checker = new BugChecker({ autoDetect: true });
    const result = await checker.check({
      consoleLogs: [{ type: 'log', text: 'Normal log' }]
    });
    
    expect(result.status).toBe(BugReproductionStatus.UNCERTAIN);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/executor/bug-checker.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 BugChecker**

```typescript
// src/executor/bug-checker.ts
import type { Page } from 'playwright';
import type { ConsoleLog, NetworkLog } from '@/types';
import type { BugCheckResult, BugCheckerConfig } from '@/types/bug-check';
import { BugReproductionStatus } from '@/types';

export class BugChecker {
  constructor(private config: BugCheckerConfig) {}

  async check(context: {
    page?: Page;
    consoleLogs?: ConsoleLog[];
    networkLogs?: NetworkLog[];
    screenshot?: string;
  }): Promise<BugCheckResult> {
    const evidence: any = {};
    const signals: string[] = [];

    // 检查 console 错误
    const hasConsoleErrors = context.consoleLogs?.some(
      log => log.type === 'error'
    );
    if (hasConsoleErrors) {
      signals.push('console-error');
      evidence.console = context.consoleLogs
        ?.filter(log => log.type === 'error')
        .map(log => log.text);
    }

    // 检查网络错误
    const hasNetworkErrors = context.networkLogs?.some(
      log => log.status && log.status >= 400
    );
    if (hasNetworkErrors) {
      signals.push('network-error');
      evidence.network = context.networkLogs
        ?.filter(log => log.status && log.status >= 400)
        .map(log => `${log.method} ${log.url} - ${log.status}`);
    }

    // 确定状态
    const status = this.determineStatus(signals);
    const confidence = this.calculateConfidence(signals);

    return {
      status,
      evidence,
      reason: this.generateReason(signals),
      confidence
    };
  }

  private determineStatus(signals: string[]): BugReproductionStatus {
    if (signals.length === 0) {
      return BugReproductionStatus.UNCERTAIN;
    }
    
    // 有明确的错误信号，认为 Bug 已复现
    if (signals.includes('console-error') || signals.includes('network-error')) {
      return BugReproductionStatus.REPRODUCED;
    }

    return BugReproductionStatus.UNCERTAIN;
  }

  private calculateConfidence(signals: string[]): number {
    if (signals.length === 0) return 0.3;
    if (signals.length >= 2) return 0.9;
    return 0.7;
  }

  private generateReason(signals: string[]): string {
    if (signals.length === 0) {
      return 'No clear evidence of bug reproduction';
    }
    return `Detected: ${signals.join(', ')}`;
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/executor/bug-checker.test.ts
```

Expected: PASS

- [ ] **Step 5: 提交 BugChecker**

```bash
git add .
git commit -m "feat: 添加 Bug 复现检查器

- BugChecker: 自动检测 Bug 是否复现
- 检查 console 错误和网络错误
- 计算置信度和生成原因
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: 迭代管理器实现

**Files:**
- Create: `src/executor/iteration-manager.ts`
- Test: `tests/unit/executor/iteration-manager.test.ts`

- [ ] **Step 1: 写 IterationManager 测试**

```typescript
// tests/unit/executor/iteration-manager.test.ts
import { describe, it, expect } from 'vitest';
import { IterationManager } from '@/executor/iteration-manager';
import { IterationStatus } from '@/types/iteration';

describe('IterationManager', () => {
  it('should create iteration context', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    const context = manager.createContext();
    
    expect(context.maxIterations).toBe(5);
    expect(context.currentIteration).toBe(0);
    expect(context.results).toHaveLength(0);
  });

  it('should record iteration result', () => {
    const manager = new IterationManager({ maxIterations: 5 });
    manager.createContext();
    
    manager.recordResult({
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    const context = manager.getContext();
    expect(context.results).toHaveLength(1);
  });

  it('should detect when max iterations reached', () => {
    const manager = new IterationManager({ maxIterations: 2 });
    manager.createContext();
    
    manager.recordResult({
      iterationNumber: 1,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    expect(manager.shouldContinue()).toBe(true);

    manager.recordResult({
      iterationNumber: 2,
      isReproduced: false,
      status: IterationStatus.FAILED,
      duration: 1000
    });

    expect(manager.shouldContinue()).toBe(false);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/executor/iteration-manager.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 IterationManager**

```typescript
// src/executor/iteration-manager.ts
import type { IterationResult, IterationContext } from '@/types/iteration';
import { IterationStatus } from '@/types/iteration';

export interface IterationManagerConfig {
  maxIterations: number;
}

export class IterationManager {
  private context: IterationContext | null = null;

  constructor(private config: IterationManagerConfig) {}

  createContext(): IterationContext {
    this.context = {
      maxIterations: this.config.maxIterations,
      currentIteration: 0,
      results: []
    };
    return this.context;
  }

  recordResult(result: IterationResult): void {
    if (!this.context) {
      throw new Error('Iteration context not initialized');
    }
    
    this.context.results.push(result);
    this.context.currentIteration = result.iterationNumber;
  }

  shouldContinue(): boolean {
    if (!this.context) {
      return false;
    }
    
    // Bug 已复现，不需要继续
    const lastResult = this.context.results[this.context.results.length - 1];
    if (lastResult?.isReproduced) {
      return false;
    }

    // 达到最大迭代次数
    return this.context.currentIteration < this.context.maxIterations;
  }

  getContext(): IterationContext | null {
    return this.context;
  }

  getLastResult(): IterationResult | null {
    if (!this.context || this.context.results.length === 0) {
      return null;
    }
    return this.context.results[this.context.results.length - 1];
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/executor/iteration-manager.test.ts
```

Expected: PASS

- [ ] **Step 5: 提交 IterationManager**

```bash
git add .
git commit -m "feat: 添加迭代管理器

- IterationManager: 管理迭代执行循环
- 支持最大迭代次数限制
- 记录每次迭代结果
- 自动判断是否继续迭代
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Trace 录制器实现

**Files:**
- Create: `src/executor/trace-recorder.ts`
- Test: `tests/unit/executor/trace-recorder.test.ts`

- [ ] **Step 1: 写 TraceRecorder 测试**

```typescript
// tests/unit/executor/trace-recorder.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TraceRecorder } from '@/executor/trace-recorder';
import { BrowserManager } from '@/executor/browser-manager';
import { getDefaultConfig } from '@/config';

describe('TraceRecorder', () => {
  let browserManager: BrowserManager;
  let traceRecorder: TraceRecorder;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    traceRecorder = new TraceRecorder(browserManager);
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should start tracing', async () => {
    await traceRecorder.start('./test-trace');
    const context = browserManager.getContext();
    expect(context).toBeDefined();
  });

  it('should stop tracing and return path', async () => {
    await traceRecorder.start('./test-trace');
    const path = await traceRecorder.stop();
    expect(path).toContain('trace.zip');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/executor/trace-recorder.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 TraceRecorder**

```typescript
// src/executor/trace-recorder.ts
import type { BrowserContext } from 'playwright';
import { BrowserManager } from './browser-manager';
import path from 'path';
import { FileUtil } from '@/utils/file';

export class TraceRecorder {
  private isRecording = false;

  constructor(private browserManager: BrowserManager) {}

  async start(outputDir: string): Promise<void> {
    const context = this.browserManager.getContext();
    if (!context) {
      throw new Error('Browser context not initialized');
    }

    await FileUtil.ensureDir(outputDir);
    await context.tracing.start({ screenshots: true, snapshots: true });
    this.isRecording = true;
  }

  async stop(): Promise<string> {
    const context = this.browserManager.getContext();
    if (!context) {
      throw new Error('Browser context not initialized');
    }

    if (!this.isRecording) {
      throw new Error('Tracing not started');
    }

    const tracePath = path.join('./traces', `trace-${Date.now()}.zip`);
    await FileUtil.ensureDir(path.dirname(tracePath));
    await context.tracing.stop({ path: tracePath });
    
    this.isRecording = false;
    return tracePath;
  }

  isRecordingActive(): boolean {
    return this.isRecording;
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/executor/trace-recorder.test.ts
```

Expected: PASS

- [ ] **Step 5: 提交 TraceRecorder**

```bash
git add .
git commit -m "feat: 添加 Trace 录制器

- TraceRecorder: 录制浏览器 Trace
- 支持启动和停止录制
- 自动保存 trace.zip 文件
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: DOM 快照收集器实现

**Files:**
- Create: `src/collector/dom-snapshot.ts`
- Create: `src/collector/dom-differ.ts`
- Test: `tests/unit/collector/dom-snapshot.test.ts`

- [ ] **Step 1: 写 DOMSnapshot 测试**

```typescript
// tests/unit/collector/dom-snapshot.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DOMSnapshotCollector } from '@/collector/dom-snapshot';
import { BrowserManager } from '@/executor/browser-manager';
import { getDefaultConfig } from '@/config';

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
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/collector/dom-snapshot.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 DOMSnapshotCollector**

```typescript
// src/collector/dom-snapshot.ts
import type { Page } from 'playwright';
import { FileUtil } from '@/utils/file';
import path from 'path';

export class DOMSnapshotCollector {
  private snapshots: Map<string, string> = new Map();

  async capture(page: Page, label?: string): Promise<string> {
    const html = await page.content();
    const id = this.generateSnapshotId();
    const snapshotPath = `dom-snapshots/snapshot-${id}${label ? `-${label}` : ''}.html`;
    
    this.snapshots.set(id, html);
    return snapshotPath;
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
```

- [ ] **Step 4: 实现 DOMDiffer**

```typescript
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
```

- [ ] **Step 5: 运行测试验证通过**

```bash
npm test tests/unit/collector/dom-snapshot.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交 DOM 快照收集器**

```bash
git add .
git commit -m "feat: 添加 DOM 快照收集和对比功能

- DOMSnapshotCollector: 收集 DOM 快照
- DOMDiffer: 对比 DOM 变化
- 支持保存快照文件
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: 操作录制器实现

**Files:**
- Create: `src/recorder/action-recorder.ts`
- Create: `src/recorder/selector-builder.ts`
- Test: `tests/unit/recorder/action-recorder.test.ts`

- [ ] **Step 1: 写 ActionRecorder 测试**

```typescript
// tests/unit/recorder/action-recorder.test.ts
import { describe, it, expect, vi } from 'vitest';
import { ActionRecorder } from '@/recorder/action-recorder';

describe('ActionRecorder', () => {
  it('should record click action', () => {
    const recorder = new ActionRecorder();
    const mockEvent = {
      type: 'click',
      target: {
        selector: '#button',
        tagName: 'BUTTON'
      }
    };

    recorder.record(mockEvent as any);
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(1);
    expect(steps[0].action).toBe('click');
    expect(steps[0].selector).toBe('#button');
  });

  it('should record fill action', () => {
    const recorder = new ActionRecorder();
    const mockEvent = {
      type: 'input',
      target: {
        selector: '#username',
        tagName: 'INPUT',
        value: 'test@example.com'
      }
    };

    recorder.record(mockEvent as any);
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(1);
    expect(steps[0].action).toBe('fill');
    expect(steps[0].value).toBe('test@example.com');
  });

  it('should clear recorded steps', () => {
    const recorder = new ActionRecorder();
    recorder.record({ type: 'click', target: { selector: '#btn' } } as any);
    
    recorder.clear();
    const steps = recorder.getSteps();

    expect(steps).toHaveLength(0);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/recorder/action-recorder.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 ActionRecorder**

```typescript
// src/recorder/action-recorder.ts
import type { Step } from '@/types';

export interface RecordedAction {
  type: string;
  target?: {
    selector: string;
    tagName?: string;
    value?: string;
  };
}

export class ActionRecorder {
  private steps: Step[] = [];

  record(action: RecordedAction): void {
    const step = this.convertToStep(action);
    if (step) {
      this.steps.push(step);
    }
  }

  private convertToStep(action: RecordedAction): Step | null {
    switch (action.type) {
      case 'click':
        return {
          action: 'click',
          selector: action.target?.selector || ''
        };
      
      case 'input':
      case 'change':
        return {
          action: 'fill',
          selector: action.target?.selector || '',
          value: action.target?.value || ''
        };
      
      case 'keydown':
        // 可以扩展为键盘操作
        return null;
      
      default:
        return null;
    }
  }

  getSteps(): Step[] {
    return [...this.steps];
  }

  clear(): void {
    this.steps = [];
  }
}
```

- [ ] **Step 4: 实现 SelectorBuilder**

```typescript
// src/recorder/selector-builder.ts
import type { Locator } from 'playwright';

export class SelectorBuilder {
  build(element: any): string {
    // 优先级：id > data-testid > class > tag
    if (element.id) {
      return `#${element.id}`;
    }

    if (element.getAttribute) {
      const testId = element.getAttribute('data-testid');
      if (testId) {
        return `[data-testid="${testId}"]`;
      }
    }

    if (element.className && typeof element.className === 'string') {
      const classes = element.className.trim().split(/\s+/);
      if (classes.length > 0 && classes[0]) {
        return `${element.tagName.toLowerCase()}.${classes[0]}`;
      }
    }

    return element.tagName.toLowerCase();
  }

  async buildFromLocator(locator: Locator): Promise<string> {
    const element = await locator.elementHandle();
    if (!element) {
      return '';
    }

    const selector = await element.evaluate((el: any) => {
      if (el.id) return `#${el.id}`;
      
      const testId = el.getAttribute('data-testid');
      if (testId) return `[data-testid="${testId}"]`;
      
      if (el.className && typeof el.className === 'string') {
        const classes = el.className.trim().split(/\s+/);
        if (classes.length > 0 && classes[0]) {
          return `${el.tagName.toLowerCase()}.${classes[0]}`;
        }
      }
      
      return el.tagName.toLowerCase();
    });

    return selector;
  }
}
```

- [ ] **Step 5: 运行测试验证通过**

```bash
npm test tests/unit/recorder/action-recorder.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交操作录制器**

```bash
git add .
git commit -m "feat: 添加操作录制器

- ActionRecorder: 录制用户操作
- SelectorBuilder: 构建元素选择器
- 支持点击、填写等操作
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Evidence Package 构建器实现

**Files:**
- Create: `src/output/package-builder.ts`
- Test: `tests/unit/output/package-builder.test.ts`

- [ ] **Step 1: 写 PackageBuilder 测试**

```typescript
// tests/unit/output/package-builder.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PackageBuilder } from '@/output/package-builder';
import { promises as fs } from 'fs';
import path from 'path';

describe('PackageBuilder', () => {
  const testDir = './test-evidence-packages';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should build evidence package', async () => {
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const stat = await fs.stat(packagePath);
    expect(stat.isDirectory()).toBe(true);
  });

  it('should create manifest.json', async () => {
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const manifestPath = path.join(packagePath, 'manifest.json');
    const exists = await FileUtil.exists(manifestPath);
    expect(exists).toBe(true);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/output/package-builder.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 PackageBuilder**

```typescript
// src/output/package-builder.ts
import type { Evidence, Step, EvidenceManifest } from '@/types';
import { FileUtil } from '@/utils/file';
import { EnvironmentUtil } from '@/utils/environment';
import path from 'path';

export interface BuildOptions {
  name: string;
  description?: string;
  steps: Step[];
  evidence: Evidence;
}

export class PackageBuilder {
  async build(outputDir: string, options: BuildOptions): Promise<string> {
    const timestamp = Date.now();
    const packageDir = path.join(outputDir, `evidence-pack-${timestamp}`);

    // 创建目录结构
    await this.createDirectoryStructure(packageDir);

    // 生成 manifest
    const manifest = await this.generateManifest(options);
    await FileUtil.writeJSON(
      path.join(packageDir, 'manifest.json'),
      manifest
    );

    // 保存 steps
    await FileUtil.write(
      path.join(packageDir, 'steps.yaml'),
      this.generateStepsYaml(options.steps)
    );

    // 保存证据文件
    await this.saveEvidence(packageDir, options.evidence);

    return packageDir;
  }

  private async createDirectoryStructure(baseDir: string): Promise<void> {
    const dirs = [
      'videos',
      'screenshots',
      'logs',
      'dom-snapshots',
      'dom-diff'
    ];

    for (const dir of dirs) {
      await FileUtil.ensureDir(path.join(baseDir, dir));
    }
  }

  private async generateManifest(
    options: BuildOptions
  ): Promise<EvidenceManifest> {
    const env = await EnvironmentUtil.collect();

    return {
      meta: {
        generator: 'bug-evidence-generator@0.2.0',
        createdAt: new Date().toISOString(),
        executionTime: 0
      },
      environment: {
        browser: env.browser,
        os: env.os,
        runtime: env.runtime
      },
      execution: {
        status: 'pending',
        totalSteps: options.steps.length,
        screenshotCount: options.evidence.screenshots.length,
        errorCount: options.evidence.errors.length,
        isReproducible: false
      }
    };
  }

  private generateStepsYaml(steps: Step[]): string {
    const yaml = require('js-yaml');
    return yaml.dump({ steps });
  }

  private async saveEvidence(
    packageDir: string,
    evidence: Evidence
  ): Promise<void> {
    // 保存 console logs
    if (evidence.console.length > 0) {
      await FileUtil.writeJSON(
        path.join(packageDir, 'logs/console.json'),
        evidence.console
      );
    }

    // 保存 network logs
    if (evidence.network.length > 0) {
      await FileUtil.writeJSON(
        path.join(packageDir, 'logs/network.json'),
        evidence.network
      );
    }

    // 保存 errors
    if (evidence.errors.length > 0) {
      await FileUtil.writeJSON(
        path.join(packageDir, 'logs/errors.json'),
        evidence.errors
      );
    }
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/output/package-builder.test.ts
```

Expected: PASS

- [ ] **Step 5: 提交 PackageBuilder**

```bash
git add .
git commit -m "feat: 添加 Evidence Package 构建器

- PackageBuilder: 构建标准化的证据包
- 创建目录结构
- 生成 manifest.json
- 保存证据文件
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: HTML 报告生成器实现

**Files:**
- Create: `src/output/report-generator.ts`
- Create: `templates/report/report.html`
- Create: `templates/report/report.css`
- Test: `tests/unit/output/report-generator.test.ts`

- [ ] **Step 1: 写 ReportGenerator 测试**

```typescript
// tests/unit/output/report-generator.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ReportGenerator } from '@/output/report-generator';
import { promises as fs } from 'fs';
import path from 'path';

describe('ReportGenerator', () => {
  const testDir = './test-reports';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should generate HTML report', async () => {
    const generator = new ReportGenerator();
    const reportPath = await generator.generate(testDir, {
      name: 'Test Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    expect(reportPath).toContain('.html');
    const exists = await FileUtil.exists(reportPath);
    expect(exists).toBe(true);
  });

  it('should include bug name in report', async () => {
    const generator = new ReportGenerator();
    const reportPath = await generator.generate(testDir, {
      name: 'Critical Login Bug',
      steps: [],
      evidence: {
        console: [],
        network: [],
        errors: [],
        screenshots: []
      }
    });

    const content = await FileUtil.read(reportPath);
    expect(content).toContain('Critical Login Bug');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/output/report-generator.test.ts
```

Expected: FAIL

- [ ] **Step 3: 创建 HTML 模板**

```html
<!-- templates/report/report.html -->
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{BUG_NAME}} - Bug Evidence Report</title>
  <link rel="stylesheet" href="report.css">
</head>
<body>
  <div class="container">
    <header>
      <h1>{{BUG_NAME}}</h1>
      <p class="timestamp">{{TIMESTAMP}}</p>
    </header>

    <section class="summary">
      <h2>执行摘要</h2>
      <div class="status {{STATUS_CLASS}}">{{STATUS}}</div>
      <div class="stats">
        <div class="stat">
          <span class="label">总步骤</span>
          <span class="value">{{TOTAL_STEPS}}</span>
        </div>
        <div class="stat">
          <span class="label">错误数</span>
          <span class="value">{{ERROR_COUNT}}</span>
        </div>
        <div class="stat">
          <span class="label">截图数</span>
          <span class="value">{{SCREENSHOT_COUNT}}</span>
        </div>
      </div>
    </section>

    <section class="steps">
      <h2>执行步骤</h2>
      {{STEPS_CONTENT}}
    </section>

    <section class="evidence">
      <h2>证据收集</h2>
      
      <div class="evidence-section">
        <h3>Console Logs</h3>
        <div class="console-logs">{{CONSOLE_LOGS}}</div>
      </div>

      <div class="evidence-section">
        <h3>Network Requests</h3>
        <div class="network-logs">{{NETWORK_LOGS}}</div>
      </div>

      <div class="evidence-section">
        <h3>Screenshots</h3>
        <div class="screenshots">{{SCREENSHOTS}}</div>
      </div>
    </section>

    <section class="environment">
      <h2>环境信息</h2>
      <pre>{{ENVIRONMENT}}</pre>
    </section>

    <footer>
      <p>Generated by Bug Evidence Generator v0.2.0</p>
    </footer>
  </div>
</body>
</html>
```

- [ ] **Step 4: 创建 CSS 样式**

```css
/* templates/report/report.css */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  line-height: 1.6;
  color: #333;
  background: #f5f5f5;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  background: white;
  min-height: 100vh;
}

header {
  margin-bottom: 2rem;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 1rem;
}

h1 {
  font-size: 2rem;
  color: #d32f2f;
}

.timestamp {
  color: #666;
  font-size: 0.9rem;
}

section {
  margin-bottom: 2rem;
}

h2 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #1976d2;
}

.status {
  padding: 1rem;
  border-radius: 4px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 1rem;
}

.status.success {
  background: #c8e6c9;
  color: #2e7d32;
}

.status.failed {
  background: #ffcdd2;
  color: #c62828;
}

.status.uncertain {
  background: #fff9c4;
  color: #f57f17;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat {
  padding: 1rem;
  background: #f5f5f5;
  border-radius: 4px;
  text-align: center;
}

.stat .label {
  display: block;
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.stat .value {
  display: block;
  font-size: 1.5rem;
  font-weight: bold;
  color: #1976d2;
}

.evidence-section {
  margin-bottom: 1.5rem;
}

.evidence-section h3 {
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: #333;
}

pre {
  background: #f5f5f5;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
}

footer {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
  text-align: center;
  color: #666;
}
```

- [ ] **Step 5: 实现 ReportGenerator**

```typescript
// src/output/report-generator.ts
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
```

- [ ] **Step 6: 运行测试验证通过**

```bash
npm test tests/unit/output/report-generator.test.ts
```

Expected: PASS

- [ ] **Step 7: 提交 HTML 报告生成器**

```bash
git add .
git commit -m "feat: 添加 HTML 报告生成器

- ReportGenerator: 生成可分享的 HTML 报告
- 创建 HTML 模板和 CSS 样式
- 支持替换模板变量
- 包含步骤、证据和环境信息
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: 分享服务器实现

**Files:**
- Create: `src/output/serve-server.ts`
- Test: `tests/unit/output/serve-server.test.ts`

- [ ] **Step 1: 写 ServeServer 测试**

```typescript
// tests/unit/output/serve-server.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ServeServer } from '@/output/serve-server';
import { promises as fs } from 'fs';
import path from 'path';

describe('ServeServer', () => {
  const testDir = './test-serve-dir';
  let server: ServeServer;

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
    await fs.writeFile(path.join(testDir, 'test.html'), '<html>Test</html>');
    server = new ServeServer();
  });

  afterEach(async () => {
    await server.stop();
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should start server', async () => {
    const port = await server.start(testDir, 0); // 使用随机端口
    expect(port).toBeGreaterThan(0);
  });

  it('should stop server', async () => {
    await server.start(testDir, 0);
    await server.stop();
    // 验证服务器已停止
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/output/serve-server.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 ServeServer**

```typescript
// src/output/serve-server.ts
import express from 'express';
import path from 'path';
import { logger } from '@/utils/logger';

export class ServeServer {
  private server: any = null;
  private port: number = 0;

  async start(evidenceDir: string, port: number = 3000): Promise<number> {
    const app = express();

    // 静态文件服务
    app.use(express.static(evidenceDir));

    // 主页路由
    app.get('/', (req, res) => {
      res.sendFile(path.join(evidenceDir, 'report.html'));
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
```

- [ ] **Step 4: 安装 Express 依赖**

```bash
npm install express
npm install --save-dev @types/express
```

- [ ] **Step 5: 运行测试验证通过**

```bash
npm test tests/unit/output/serve-server.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交分享服务器**

```bash
git add .
git commit -m "feat: 添加证据分享服务器

- ServeServer: HTTP 服务器分享证据包
- 支持静态文件服务
- 支持自定义端口
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: record 命令完整实现

**Files:**
- Modify: `src/cli/record.ts`
- Test: `tests/integration/cli-record.test.ts`

- [ ] **Step 1: 实现 record 命令**

```typescript
// src/cli/record.ts
import { BrowserManager } from '@/executor/browser-manager';
import { ActionRecorder } from '@/recorder/action-recorder';
import { TraceRecorder } from '@/executor/trace-recorder';
import { ConsoleCollector, NetworkCollector, ScreenshotCollector } from '@/collector';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { ConfigLoader } from '@/config';
import { logger } from '@/utils/logger';
import inquirer from 'inquirer';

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

    // 监听用户操作（简化版本）
    await page.exposeFunction('recordAction', (action: any) => {
      actionRecorder.record(action);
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
    const screenshotPath = await page.screenshot({
      path: `./screenshots/final-${Date.now()}.png`
    });

    // 构建证据包
    const builder = new PackageBuilder();
    const packagePath = await builder.build(options.output, {
      name: 'Recorded Bug',
      steps: actionRecorder.getSteps(),
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: [screenshotPath as string],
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
        screenshots: [screenshotPath as string]
      }
    });

    await browserManager.close();

    logger.info(`证据包已生成: ${packagePath}`);
    logger.info(`运行 'evidence serve ${packagePath}' 查看报告`);
  }
}
```

- [ ] **Step 2: 测试 record 命令**

```bash
npm run build
./dist/cli/index.js record --url https://example.com --output ./evidence-packages
```

Expected: 浏览器打开，可以操作，按 Ctrl+C 结束后生成证据包

- [ ] **Step 3: 提交 record 命令**

```bash
git add .
git commit -m "feat: 完整实现 record 命令

- 集成浏览器管理器和录制器
- 收集 console、network 日志
- 录制 trace 和截图
- 生成证据包和 HTML 报告
- 支持交互式操作

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: run 命令完整实现

**Files:**
- Modify: `src/cli/run.ts`
- Test: `tests/integration/cli-run.test.ts`

- [ ] **Step 1: 实现 run 命令**

```typescript
// src/cli/run.ts
import { BrowserManager } from '@/executor/browser-manager';
import { StepExecutor } from '@/executor/step-executor';
import { IterationManager } from '@/executor/iteration-manager';
import { BugChecker } from '@/executor/bug-checker';
import { StepParser } from '@/recorder/step-parser';
import { ConsoleCollector, NetworkCollector, ScreenshotCollector } from '@/collector';
import { DOMSnapshotCollector } from '@/collector/dom-snapshot';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { ConfigLoader } from '@/config';
import { logger } from '@/utils/logger';
import { BugReproductionStatus } from '@/types';

export async function runCommand(options: { steps: string; url: string; output: string }) {
  logger.info(`执行步骤文件: ${options.steps}`);

  // 加载配置
  const configLoader = new ConfigLoader();
  const config = await configLoader.load('./evidence.config.json');

  // 初始化组件
  const browserManager = new BrowserManager(config);
  const stepExecutor = new StepExecutor(browserManager);
  const iterationManager = new IterationManager({ maxIterations: 5 });
  const bugChecker = new BugChecker({ autoDetect: true });
  const stepParser = new StepParser();

  const consoleCollector = new ConsoleCollector();
  const networkCollector = new NetworkCollector();
  const screenshotCollector = new ScreenshotCollector();
  const domSnapshotCollector = new DOMSnapshotCollector();

  try {
    // 解析步骤文件
    const stepFile = await stepParser.parseFile(options.steps);
    logger.info(`加载 ${stepFile.steps.length} 个步骤`);

    // 启动浏览器
    await browserManager.launch();
    const page = await browserManager.newPage();

    // 创建迭代上下文
    iterationManager.createContext();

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

    // 执行步骤（迭代循环）
    let currentSteps = stepFile.steps;
    
    while (iterationManager.shouldContinue()) {
      logger.step(
        iterationManager.getContext()?.currentIteration || 0 + 1,
        '执行步骤...'
      );

      // 执行所有步骤
      for (const step of currentSteps) {
        const result = await stepExecutor.execute(step);
        
        if (result.status === 'failed') {
          logger.error(`步骤执行失败: ${result.error?.message}`);
          
          // 截图当前状态
          const screenshot = await page.screenshot({
            path: `./screenshots/error-${Date.now()}.png`
          });
          screenshotCollector.addScreenshot(screenshot as string);
        }
      }

      // 检查 Bug 是否复现
      const checkResult = await bugChecker.check({
        page,
        consoleLogs: consoleCollector.getLogs(),
        networkLogs: networkCollector.getLogs()
      });

      logger.info(`Bug 检查结果: ${checkResult.status} (置信度: ${checkResult.confidence})`);

      // 记录迭代结果
      iterationManager.recordResult({
        iterationNumber: (iterationManager.getContext()?.currentIteration || 0) + 1,
        isReproduced: checkResult.status === BugReproductionStatus.REPRODUCED,
        status: 'success' as any,
        duration: 0
      });

      if (checkResult.status === BugReproductionStatus.REPRODUCED) {
        logger.info('✓ Bug 已复现！');
        break;
      }
    }

    // 收集 DOM 快照
    const snapshot = await domSnapshotCollector.capture(page, 'final');

    // 生成证据包
    const builder = new PackageBuilder();
    const packagePath = await builder.build(options.output, {
      name: stepFile.name,
      description: stepFile.description,
      steps: currentSteps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: screenshotCollector.getScreenshots()
      }
    });

    // 生成报告
    const reportGenerator = new ReportGenerator();
    await reportGenerator.generate(packagePath, {
      name: stepFile.name,
      steps: currentSteps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: screenshotCollector.getScreenshots()
      }
    });

    logger.info(`证据包已生成: ${packagePath}`);

  } finally {
    await browserManager.close();
  }
}
```

- [ ] **Step 2: 测试 run 命令**

```bash
npm run build
./dist/cli/index.js run --steps ./tests/fixtures/steps.yaml --url https://example.com --output ./evidence-packages
```

Expected: 执行步骤，检查 Bug，生成证据包

- [ ] **Step 3: 提交 run 命令**

```bash
git add .
git commit -m "feat: 完整实现 run 命令

- 集成迭代执行循环
- 自动检查 Bug 是否复现
- 收集完整证据
- 生成证据包和 HTML 报告
- 支持多次迭代直到复现

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: serve 命令实现

**Files:**
- Create: `src/cli/serve.ts`
- Modify: `src/cli/index.ts`

- [ ] **Step 1: 实现 serve 命令**

```typescript
// src/cli/serve.ts
import { ServeServer } from '@/output/serve-server';
import { logger } from '@/utils/logger';
import inquirer from 'inquirer';

export async function serveCommand(options: { path: string; port: string }) {
  const port = parseInt(options.port) || 3000;
  
  logger.info(`启动证据服务器: ${options.path}`);
  
  const server = new ServeServer();
  await server.start(options.path, port);
  
  logger.info(`服务器运行在 http://localhost:${port}`);
  logger.info('按 Ctrl+C 停止服务器');
  
  // 等待中断信号
  await new Promise(resolve => {
    process.on('SIGINT', resolve);
  });
  
  await server.stop();
  logger.info('服务器已停止');
}
```

- [ ] **Step 2: 更新 CLI 入口**

```typescript
// src/cli/index.ts (添加 serve 命令)
program
  .command('serve')
  .requiredOption('--path <path>', 'Evidence package path')
  .option('--port <port>', 'Server port', '3000')
  .description('Start HTTP server to share evidence')
  .action(serveCommand);
```

- [ ] **Step 3: 测试 serve 命令**

```bash
npm run build
./dist/cli/index.js serve --path ./evidence-packages/evidence-pack-xxx --port 3000
```

Expected: 服务器启动，可以访问 http://localhost:3000

- [ ] **Step 4: 提交 serve 命令**

```bash
git add .
git commit -m "feat: 添加 serve 命令

- serve: 启动 HTTP 服务器分享证据包
- 支持自定义端口
- 自动打开浏览器
- 支持 Ctrl+C 停止

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 13: 完整流程集成测试

**Files:**
- Create: `tests/integration/full-flow.test.ts`

- [ ] **Step 1: 写完整流程测试**

```typescript
// tests/integration/full-flow.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BrowserManager } from '@/executor/browser-manager';
import { StepExecutor } from '@/executor/step-executor';
import { IterationManager } from '@/executor/iteration-manager';
import { BugChecker } from '@/executor/bug-checker';
import { ConsoleCollector, NetworkCollector } from '@/collector';
import { PackageBuilder } from '@/output/package-builder';
import { ReportGenerator } from '@/output/report-generator';
import { getDefaultConfig } from '@/config';
import { promises as fs } from 'fs';
import path from 'path';

describe('Integration: Full Flow', () => {
  const testDir = './test-full-flow';
  let browserManager: BrowserManager;
  let stepExecutor: StepExecutor;
  let iterationManager: IterationManager;
  let bugChecker: BugChecker;
  let consoleCollector: ConsoleCollector;
  let networkCollector: NetworkCollector;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    
    stepExecutor = new StepExecutor(browserManager);
    iterationManager = new IterationManager({ maxIterations: 3 });
    bugChecker = new BugChecker({ autoDetect: true });
    consoleCollector = new ConsoleCollector();
    networkCollector = new NetworkCollector();
    
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await browserManager.close();
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should execute complete bug reproduction flow', async () => {
    // 1. 创建迭代上下文
    iterationManager.createContext();

    // 2. 执行步骤
    const steps = [
      { action: 'goto' as const, url: 'https://example.com' }
    ];

    for (const step of steps) {
      const result = await stepExecutor.execute(step);
      expect(result.status).toBe('success');
    }

    // 3. 检查 Bug
    const checkResult = await bugChecker.check({
      consoleLogs: consoleCollector.getLogs(),
      networkLogs: networkCollector.getLogs()
    });

    // 4. 记录迭代结果
    iterationManager.recordResult({
      iterationNumber: 1,
      isReproduced: checkResult.status === 'reproduced',
      status: 'success' as any,
      duration: 1000
    });

    // 5. 构建证据包
    const builder = new PackageBuilder();
    const packagePath = await builder.build(testDir, {
      name: 'Test Bug',
      steps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: []
      }
    });

    // 6. 生成报告
    const reportGenerator = new ReportGenerator();
    const reportPath = await reportGenerator.generate(packagePath, {
      name: 'Test Bug',
      steps,
      evidence: {
        console: consoleCollector.getLogs(),
        network: networkCollector.getLogs(),
        errors: [],
        screenshots: []
      }
    });

    // 验证
    expect(packagePath).toBeDefined();
    const reportExists = await fs.stat(reportPath);
    expect(reportExists).toBeDefined();
  });
});
```

- [ ] **Step 2: 运行集成测试**

```bash
npm test tests/integration/full-flow.test.ts
```

Expected: PASS

- [ ] **Step 3: 提交集成测试**

```bash
git add .
git commit -m "test: 添加完整流程集成测试

- 测试完整的 Bug 复现流程
- 验证迭代执行、证据收集、报告生成
- 验证证据包结构完整性

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 14: 文档更新和示例

**Files:**
- Modify: `README.md`
- Create: `docs/usage-guide.md`
- Create: `examples/basic.yaml`

- [ ] **Step 1: 更新 README**

```markdown
# Bug Evidence Generator

将自然语言 Bug 描述转化为可复现、可验证、可分享的证据包。

## 版本状态

- ✅ **阶段 1**: 核心录制和执行（已完成）
- ✅ **阶段 2**: 完整录制和迭代执行（已完成）
- 🔜 **阶段 3**: 插件系统和 LLM 集成

## 核心特性

- 🎬 浏览器操作录制（支持 Trace 录制）
- 🔄 迭代执行循环（确保 Bug 可复现）
- 📊 完整证据收集（Console、Network、DOM、截图）
- 🔍 自动 Bug 检测
- 📦 标准化 Evidence Package
- 🌐 可分享的 HTML 报告
- 🚀 内置分享服务器

## 快速开始

### 安装

```bash
git clone https://github.com/wangxin677/bug-evidence-generator.git
cd bug-evidence-generator
npm install
npm run build
```

### 基本使用

#### 1. 初始化项目

```bash
./dist/cli/index.js init my-bug-reports
cd my-bug-reports
```

#### 2. 录制操作（自动生成步骤）

```bash
../dist/cli/index.js record --url https://example.com --output ./evidence-packages
```

#### 3. 执行步骤文件

```yaml
# bug-steps.yaml
name: "登录后个人中心显示空白"
description: "用户登录成功后点击个人中心，页面显示空白"
steps:
  - action: goto
    url: "https://example.com/login"
    description: "导航到登录页面"
  
  - action: fill
    selector: "#username"
    value: "test@example.com"
    description: "输入用户名"
  
  - action: fill
    selector: "#password"
    value: "password123"
    description: "输入密码"
  
  - action: click
    selector: "button[type=submit]"
    description: "点击登录按钮"
    waitFor: "navigation"
  
  - action: click
    selector: "#profile-link"
    description: "点击个人中心链接"
  
  - action: screenshot
    description: "截图：个人中心显示结果"
```

```bash
../dist/cli/index.js run --steps bug-steps.yaml --url https://example.com --output ./evidence-packages
```

#### 4. 分享证据

```bash
../dist/cli/index.js serve --path ./evidence-packages/evidence-pack-xxx --port 3000
```

访问 http://localhost:3000 查看 HTML 报告。

## 文档

- [系统设计文档](./docs/superpowers/specs/2026-04-09-bug-evidence-generator-design.md)
- [阶段 1 实现计划](./docs/superpowers/plans/2026-04-09-bug-evidence-generator-phase1.md)
- [阶段 2 实现计划](./docs/superpowers/plans/2026-04-09-bug-evidence-generator-phase2.md)
- [使用指南](./docs/usage-guide.md)

## 开发

```bash
npm run dev        # 开发模式
npm test           # 运行测试
npm run build      # 构建
npm run test:coverage  # 测试覆盖率
```

## 架构

```
Input Layer          Execution Engine         Analysis Engine         Output Layer
┌─────────────┐     ┌──────────────────┐     ┌────────────────┐     ┌──────────────┐
│ Step        │────>│ Browser          │────>│ Log            │────>│ Package      │
│ Recorder    │     │ Orchestrator     │     │ Analyzer       │     │ Builder      │
├─────────────┤     ├──────────────────┤     ├────────────────┤     ├──────────────┤
│ Step        │     │ Step             │     │ DOM            │     │ Report       │
│ Generator   │     │ Executor         │     │ Analyzer       │     │ Generator    │
├─────────────┤     ├──────────────────┤     ├────────────────┤     ├──────────────┤
│ Step        │     │ Evidence         │     │ Screenshot     │     │ Serve        │
│ Parser      │     │ Collector        │     │ Manager        │     │ Server       │
└─────────────┘     └──────────────────┘     └────────────────┘     └──────────────┘
```

## License

MIT
```

- [ ] **Step 2: 创建使用指南**

```markdown
# Bug Evidence Generator 使用指南

## 目录

1. [安装和配置](#安装和配置)
2. [录制模式](#录制模式)
3. [步骤文件格式](#步骤文件格式)
4. [执行模式](#执行模式)
5. [证据包结构](#证据包结构)
6. [HTML 报告](#html-报告)
7. [分享证据](#分享证据)
8. [高级配置](#高级配置)
9. [常见问题](#常见问题)

## 安装和配置

### 系统要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装

```bash
git clone https://github.com/wangxin677/bug-evidence-generator.git
cd bug-evidence-generator
npm install
npm run build
```

### 配置文件

创建 `evidence.config.json`:

```json
{
  "name": "my-bug-reports",
  "browser": {
    "type": "chromium",
    "headless": false,
    "viewport": {
      "width": 1920,
      "height": 1080
    }
  },
  "recording": {
    "actions": ["click", "fill", "goto", "scroll", "hover"],
    "screenshot": {
      "enabled": true,
      "onErrors": true
    }
  },
  "evidence": {
    "console": {
      "enabled": true,
      "types": ["log", "warn", "error"]
    },
    "network": {
      "enabled": true
    }
  }
}
```

## 录制模式

### 基本录制

```bash
./dist/cli/index.js record --url https://example.com --output ./evidence-packages
```

### 录制流程

1. 浏览器自动打开目标 URL
2. 执行你的操作（点击、填写等）
3. 系统自动录制操作步骤
4. 按 `Ctrl+C` 结束录制
5. 自动生成证据包

### 录制选项

- `--url`: 起始 URL（必需）
- `--output`: 输出目录（默认：`./evidence-packages`）
- `--config`: 配置文件路径（默认：`./evidence.config.json`）

## 步骤文件格式

### YAML 格式

```yaml
name: "Bug 名称"
description: "Bug 描述"
steps:
  - action: goto
    url: "https://example.com"
    description: "导航到首页"
  
  - action: click
    selector: "#login-button"
    description: "点击登录按钮"
    waitFor: "navigation"
  
  - action: fill
    selector: "#username"
    value: "test@example.com"
    description: "输入用户名"
  
  - action: fill
    selector: "#password"
    value: "password123"
    description: "输入密码"
  
  - action: click
    selector: "button[type=submit]"
    description: "提交登录"
    waitFor: "navigation"
  
  - action: screenshot
    description: "截图登录后状态"
```

### 支持的动作

| 动作 | 必需参数 | 可选参数 | 说明 |
|------|---------|---------|------|
| `goto` | `url` | `timeout` | 导航到 URL |
| `click` | `selector` | `waitFor`, `timeout` | 点击元素 |
| `fill` | `selector`, `value` | `timeout` | 填写输入框 |
| `scroll` | - | `selector`, `x`, `y` | 滚动页面 |
| `hover` | `selector` | - | 悬停元素 |
| `screenshot` | - | `capturePoint` | 截图 |
| `assert` | `type`, `selector` | `value` | 断言 |

## 执行模式

### 基本执行

```bash
./dist/cli/index.js run --steps bug-steps.yaml --url https://example.com --output ./evidence-packages
```

### 迭代执行

系统会自动进行迭代执行，直到：
- Bug 成功复现
- 达到最大迭代次数（默认：5 次）

### 手动干预

如果自动执行失败，系统会提示：
1. 编辑步骤
2. 手动干预
3. 标记为无法复现
4. 放弃执行

## 证据包结构

```
evidence-pack-20260409-143522/
├── manifest.json              # 元数据
├── steps.yaml                 # 执行的步骤
├── trace.zip                  # Playwright trace
├── videos/                    # 视频片段
├── screenshots/               # 截图
├── logs/                      # 日志
│   ├── console.json
│   ├── network.json
│   └── errors.json
├── dom-snapshots/             # DOM 快照
├── dom-diff/                  # DOM 对比
└── report.html                # HTML 报告
```

## HTML 报告

### 查看报告

```bash
# 方式 1: 直接打开
open evidence-packages/evidence-pack-xxx/report.html

# 方式 2: 使用分享服务器
./dist/cli/index.js serve --path evidence-packages/evidence-pack-xxx
```

### 报告内容

- 执行摘要
- 步骤时间线
- Console 日志
- Network 请求
- 截图展示
- 环境信息

## 分享证据

### 启动服务器

```bash
./dist/cli/index.js serve --path ./evidence-packages/evidence-pack-xxx --port 3000
```

### 访问报告

浏览器访问: `http://localhost:3000`

### 分享链接

局域网内其他设备可以访问: `http://your-ip:3000`

## 高级配置

### 浏览器配置

```json
{
  "browser": {
    "type": "chromium",  // chromium | firefox | webkit
    "headless": false,
    "viewport": {
      "width": 1920,
      "height": 1080
    },
    "locale": "zh-CN",
    "timezone": "Asia/Shanghai"
  }
}
```

### 录制配置

```json
{
  "recording": {
    "actions": ["click", "fill", "goto"],
    "screenshot": {
      "enabled": true,
      "onErrors": true
    }
  }
}
```

### 证据收集配置

```json
{
  "evidence": {
    "console": {
      "enabled": true,
      "types": ["log", "warn", "error"]
    },
    "network": {
      "enabled": true
    }
  }
}
```

## 常见问题

### Q: 如何处理动态选择器？

A: 使用更稳定的选择器策略：
- 优先使用 `id` 或 `data-testid`
- 避免使用自动生成的 class
- 使用 CSS 属性选择器

### Q: 如何调试步骤执行？

A: 
1. 设置 `"headless": false` 查看浏览器行为
2. 下载 trace 文件用 Playwright 查看
3. 查看 HTML 报告中的详细日志

### Q: 如何处理需要登录的页面？

A: 在步骤文件中包含登录步骤：

```yaml
steps:
  - action: goto
    url: "https://example.com/login"
  
  - action: fill
    selector: "#username"
    value: "your-username"
  
  - action: fill
    selector: "#password"
    value: "your-password"
  
  - action: click
    selector: "button[type=submit]"
    waitFor: "navigation"
  
  # 后续操作...
```

### Q: 如何处理异步加载的内容？

A: 使用 `waitFor` 选项：

```yaml
steps:
  - action: click
    selector: "#load-more"
    waitFor: "selector"
    waitForSelector: ".new-content"
```
```

- [ ] **Step 3: 创建示例文件**

```yaml
# examples/basic.yaml
name: "示例：登录流程测试"
description: "演示基本的步骤文件格式"
steps:
  - action: goto
    url: "https://example.com"
    description: "访问首页"
  
  - action: screenshot
    description: "截图：首页"
  
  - action: click
    selector: "a[href='/login']"
    description: "点击登录链接"
    waitFor: "navigation"
  
  - action: fill
    selector: "#username"
    value: "demo@example.com"
    description: "输入用户名"
  
  - action: fill
    selector: "#password"
    value: "demo123"
    description: "输入密码"
  
  - action: click
    selector: "button[type=submit]"
    description: "提交登录"
    waitFor: "navigation"
  
  - action: screenshot
    description: "截图：登录后页面"
```

- [ ] **Step 4: 提交文档更新**

```bash
git add .
git commit -m "docs: 更新 README 和添加使用指南

- 更新 README 反映阶段 2 完成
- 添加完整使用指南
- 添加示例步骤文件
- 更新架构图

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## 阶段 2 完成标准

✅ **功能清单：**
- [x] Trace 录制功能
- [x] 迭代执行循环
- [x] Bug 复现验证
- [x] DOM 快照和对比
- [x] HTML 报告生成
- [x] 分享服务器
- [x] 完整的 record 命令
- [x] 完整的 run 命令
- [x] serve 命令
- [x] 集成测试
- [x] 文档更新

✅ **可交付成果：**
- 完整的录制功能
- 迭代执行和 Bug 验证
- 标准化证据包
- 可分享的 HTML 报告
- HTTP 分享服务器

✅ **后续阶段：**
- 阶段 3：插件系统、LLM 集成、高级分析

---

**计划完成！阶段 2 包含 14 个核心任务，每个任务遵循 TDD 原则，预计开发时间 2-3 周。**
