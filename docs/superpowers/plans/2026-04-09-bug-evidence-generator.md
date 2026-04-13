# Bug Evidence Generator 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 CLI 工具，能够录制浏览器操作、执行步骤、收集证据、生成可分享的报告，确保能够复现 Bug。

**Architecture:** 基于 Node.js + Playwright，采用插件化架构。核心分为四个模块：输入处理层（录制器）、执行引擎、分析引擎、输出层。使用 JSON 配置文件，支持 NPM 插件扩展。

**Tech Stack:** Node.js, TypeScript, Playwright, Commander.js, js-yaml, diff, diff2html

---

## 文件结构

```
bug-evidence-generator/
├── package.json
├── tsconfig.json
├── evidence.config.json          # 默认配置文件
├── src/
│   ├── index.ts                  # 入口文件，导出 CLI
│   ├── cli/
│   │   ├── index.ts              # CLI 命令定义
│   │   ├── init.ts               # init 命令
│   │   ├── record.ts             # record 命令
│   │   ├── run.ts                # run 命令
│   │   ├── serve.ts              # serve 命令
│   │   └── analyze.ts            # analyze 命令
│   ├── types/
│   │   ├── index.ts              # 类型定义导出
│   │   ├── step.ts               # Step 相关类型
│   │   ├── evidence.ts           # Evidence 相关类型
│   │   ├── config.ts             # Config 相关类型
│   │   └── plugin.ts             # Plugin 相关类型
│   ├── recorder/
│   │   ├── index.ts              # 录制器入口
│   │   ├── action-recorder.ts    # 操作录制器
│   │   └── selector-builder.ts   # 选择器构建器
│   ├── executor/
│   │   ├── index.ts              # 执行器入口
│   │   ├── step-executor.ts      # 步骤执行器
│   │   ├── iteration-manager.ts  # 迭代管理器
│   │   └── bug-checker.ts        # Bug 复现检查器
│   ├── collector/
│   │   ├── index.ts              # 收集器入口
│   │   ├── console-collector.ts  # Console 日志收集器
│   │   ├── network-collector.ts  # Network 日志收集器
│   │   ├── dom-collector.ts      # DOM 快照收集器
│   │   ├── screenshot-collector.ts # 截图收集器
│   │   ├── video-recorder.ts     # 视频录制器
│   │   └── trace-recorder.ts     # Trace 录制器
│   ├── analyzer/
│   │   ├── index.ts              # 分析器入口
│   │   ├── dom-analyzer.ts       # DOM 分析器
│   │   ├── hypothesis-generator.ts # 根因假设生成器
│   │   └── rule-engine.ts        # 规则引擎
│   ├── builder/
│   │   ├── index.ts              # 构建器入口
│   │   └── package-builder.ts    # Evidence Package 构建器
│   ├── reporter/
│   │   ├── index.ts              # 报告生成器入口
│   │   └── html-reporter.ts      # HTML 报告生成器
│   ├── server/
│   │   └── index.ts              # 本地 HTTP 服务器
│   ├── config/
│   │   ├── index.ts              # 配置管理入口
│   │   ├── loader.ts             # 配置加载器
│   │   └── resolver.ts           # 配置解析器
│   ├── plugins/
│   │   ├── index.ts              # 插件系统入口
│   │   ├── loader.ts             # 插件加载器
│   │   └── manager.ts            # 插件管理器
│   └── utils/
│       ├── logger.ts             # 日志工具
│       ├── file.ts               # 文件工具
│       └── environment.ts        # 环境信息收集
├── tests/
│   ├── unit/                     # 单元测试
│   ├── integration/              # 集成测试
│   └── fixtures/                 # 测试数据
└── templates/
    └── report.html               # HTML 报告模板

```

---

## 阶段 1：核心录制和执行（2-3 周）

### Task 1: 项目初始化

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: 初始化 npm 项目**

```bash
npm init -y
```

- [ ] **Step 2: 创建 package.json**

```json
{
  "name": "bug-evidence-generator",
  "version": "1.0.0",
  "description": "将自然语言 Bug 描述转化为可复现、可验证、可分享的证据包",
  "main": "dist/index.js",
  "bin": {
    "evidence": "./dist/cli/index.js"
  },
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src tests",
    "format": "prettier --write src tests"
  },
  "keywords": [
    "bug",
    "evidence",
    "playwright",
    "testing",
    "automation"
  ],
  "author": "wangxin677",
  "license": "MIT",
  "devDependencies": {
    "@types/node": "^20.11.0",
    "typescript": "^5.3.3",
    "vitest": "^1.2.0",
    "@vitest/coverage-v8": "^1.2.0",
    "eslint": "^8.56.0",
    "prettier": "^3.2.4",
    "tsx": "^4.7.0"
  },
  "dependencies": {
    "playwright": "^1.42.0",
    "commander": "^12.0.0",
    "js-yaml": "^4.1.0",
    "chalk": "^5.3.0",
    "ora": "^8.0.1",
    "inquirer": "^9.2.12",
    "diff": "^5.1.0",
    "diff2html": "^3.4.45",
    "express": "^4.18.2"
  }
}
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

- [ ] **Step 4: 创建 .gitignore**

```
node_modules/
dist/
*.log
.DS_Store
.env
evidence-packages/
tmp/
```

- [ ] **Step 5: 创建 README.md**

```markdown
# Bug Evidence Generator

将自然语言 Bug 描述转化为可复现、可验证、可分享的证据包。

## 核心特性

- 🎬 浏览器操作录制
- 🔄 步骤执行和迭代调整
- 📊 证据收集（Console、Network、DOM、截图、视频）
- 📈 根因分析
- 📦 可分享的 HTML 报告

## 快速开始

```bash
npm install -g bug-evidence-generator
evidence init my-bug-reports
evidence record --url https://example.com
```

## 文档

- [系统设计文档](docs/superpowers/specs/2026-04-09-bug-evidence-generator-design.md)
- [实现计划](docs/superpowers/plans/2026-04-09-bug-evidence-generator.md)

## License

MIT
```

- [ ] **Step 6: 安装依赖**

```bash
npm install
```

- [ ] **Step 7: 提交初始化**

```bash
git add .
git commit -m "chore: 初始化项目

- 添加 package.json
- 添加 TypeScript 配置
- 添加基础文档

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 2: 类型定义

**Files:**
- Create: `src/types/index.ts`
- Create: `src/types/step.ts`
- Create: `src/types/evidence.ts`
- Create: `src/types/config.ts`
- Create: `src/types/plugin.ts`
- Test: `tests/unit/types/step.test.ts`

- [ ] **Step 1: 写 Step 类型测试**

```typescript
// tests/unit/types/step.test.ts
import { describe, it, expect } from 'vitest';
import type { Step, StepStatus } from '@/types/step';

describe('Step Types', () => {
  it('should accept valid goto step', () => {
    const step: Step = {
      action: 'goto',
      url: 'https://example.com',
      description: '导航到首页'
    };
    expect(step.action).toBe('goto');
  });

  it('should accept valid click step', () => {
    const step: Step = {
      action: 'click',
      selector: '#button',
      description: '点击按钮'
    };
    expect(step.action).toBe('click');
  });

  it('should accept valid fill step', () => {
    const step: Step = {
      action: 'fill',
      selector: '#input',
      value: 'test@example.com',
      description: '输入邮箱'
    };
    expect(step.action).toBe('fill');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/types/step.test.ts
```

Expected: FAIL with "Cannot find module '@/types/step'"

- [ ] **Step 3: 创建 Step 类型定义**

```typescript
// src/types/step.ts
export enum StepStatus {
  SUCCESS = 'success',
  PARTIAL = 'partial',
  FAILED = 'failed',
  TIMEOUT = 'timeout',
  STUCK = 'stuck'
}

export enum BugReproductionStatus {
  REPRODUCED = 'reproduced',
  NOT_REPRODUCED = 'not-reproduced',
  UNCERTAIN = 'uncertain',
  FAILED_TO_EXECUTE = 'failed-to-execute'
}

export interface BaseStep {
  action: string;
  description?: string;
  timeout?: number;
}

export interface GotoStep extends BaseStep {
  action: 'goto';
  url: string;
}

export interface ClickStep extends BaseStep {
  action: 'click';
  selector: string;
  waitFor?: 'navigation' | 'selector' | 'none';
  waitForSelector?: string;
}

export interface FillStep extends BaseStep {
  action: 'fill';
  selector: string;
  value: string;
}

export interface ScrollStep extends BaseStep {
  action: 'scroll';
  selector?: string;
  x?: number;
  y?: number;
}

export interface HoverStep extends BaseStep {
  action: 'hover';
  selector: string;
}

export interface ScreenshotStep extends BaseStep {
  action: 'screenshot';
  capturePoint?: 'before-action' | 'after-action';
}

export interface AssertStep extends BaseStep {
  action: 'assert';
  type: 'exists' | 'not-exists' | 'visible' | 'text';
  selector: string;
  value?: string;
}

export type Step = GotoStep | ClickStep | FillStep | ScrollStep | HoverStep | ScreenshotStep | AssertStep;

export interface StepResult {
  step: Step;
  status: StepStatus;
  error?: Error;
  screenshot?: string;
  duration: number;
}

export interface StepExecutionOptions {
  timeout?: number;
  slowMo?: number;
  headless?: boolean;
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/types/step.test.ts
```

Expected: PASS

- [ ] **Step 5: 创建 Evidence 类型定义**

```typescript
// src/types/evidence.ts
export interface ConsoleLog {
  type: 'log' | 'warn' | 'error' | 'info';
  text: string;
  location: string;
  timestamp: number;
}

export interface NetworkLog {
  method: string;
  url: string;
  status?: number;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestBody?: string;
  responseBody?: string;
  timestamp: number;
}

export interface ErrorLog {
  name: string;
  message: string;
  stack?: string;
  timestamp: number;
}

export interface DOMSnapshot {
  html: string;
  url: string;
  timestamp: number;
}

export interface Evidence {
  console: ConsoleLog[];
  network: NetworkLog[];
  errors: ErrorLog[];
  domSnapshots: DOMSnapshot[];
  screenshots: string[];
  videos: string[];
  tracePath?: string;
}

export interface EvidencePackage {
  manifest: EvidenceManifest;
  steps: Step[];
  evidence: Evidence;
  hypothesis?: string;
  reportPath: string;
}

export interface EvidenceManifest {
  meta: {
    generator: string;
    createdAt: string;
    executionTime: number;
  };
  environment: {
    browser: {
      name: string;
      version: string;
      viewport: { width: number; height: number };
      deviceScaleFactor: number;
      userAgent: string;
    };
    os: {
      platform: string;
      version: string;
      arch: string;
    };
    hardware: {
      cpu: {
        model: string;
        cores: number;
        speed: string;
      };
      memory: {
        total: string;
        free: string;
      };
      gpu: {
        vendor: string;
        renderer: string;
        memory: string;
      };
    };
    runtime: {
      node: string;
      playwright: string;
    };
    network: {
      online: boolean;
      latency: string;
    };
  };
  execution: {
    status: string;
    failedAtStep?: number;
    totalSteps: number;
    screenshotCount: number;
    videoCount: number;
    errorCount: number;
    isReproducible: boolean;
  };
}
```

- [ ] **Step 6: 创建 Config 类型定义**

```typescript
// src/types/config.ts
export interface BrowserConfig {
  type: 'chromium' | 'firefox' | 'webkit';
  headless: boolean;
  viewport: {
    width: number;
    height: number;
  };
  locale?: string;
  timezone?: string;
  args?: string[];
}

export interface RecordingConfig {
  actions: string[];
  screenshot: {
    enabled: boolean;
    onErrors: boolean;
    onAssertions: boolean;
  };
  video: {
    enabled: boolean;
    onErrors: boolean;
    onAssertions: boolean;
    duration: number;
  };
}

export interface EvidenceConfig {
  console: {
    enabled: boolean;
    types: string[];
  };
  network: {
    enabled: boolean;
    captureBody: boolean;
  };
  dom: {
    enabled: boolean;
    strategy: 'on-every-step' | 'on-key-events' | 'manual';
  };
}

export interface LLMConfig {
  enabled: boolean;
  provider: 'anthropic' | 'openai' | 'custom';
  apiKeyEnv: string;
  model: string;
  baseUrl?: string;
}

export interface AnalysisConfig {
  llm: LLMConfig;
}

export interface PluginConfig {
  name: string;
  options?: Record<string, any>;
}

export interface Config {
  name: string;
  version?: string;
  browser: BrowserConfig;
  recording: RecordingConfig;
  evidence: EvidenceConfig;
  analysis: AnalysisConfig;
  plugins: (string | PluginConfig)[];
}
```

- [ ] **Step 7: 创建 Plugin 类型定义**

```typescript
// src/types/plugin.ts
import type { Page } from 'playwright';
import type { Step, StepResult } from './step';

export interface ActionDefinition {
  name: string;
  detect?: (event: any) => boolean;
  record?: (event: any) => Step;
  execute: (step: Step, page: Page, options: any) => Promise<StepResult>;
}

export interface AnalyzerDefinition {
  name: string;
  collect: (context: any) => Promise<any>;
  analyze: (evidence: any) => Promise<any>;
}

export interface ReporterDefinition {
  name: string;
  format: string;
  generate: (evidencePackage: any) => Promise<Buffer>;
}

export interface EvidencePlugin {
  name: string;
  version?: string;
  type?: 'action' | 'analyzer' | 'reporter';
  actions?: ActionDefinition[];
  analyzers?: AnalyzerDefinition[];
  reporters?: ReporterDefinition[];
  hooks?: {
    'before:record'?: (context: any) => void | Promise<void>;
    'after:record'?: (context: any, steps: Step[]) => void | Promise<void>;
    'before:execute'?: (context: any, step: Step) => void | Promise<void>;
    'after:execute'?: (context: any, step: Step, result: StepResult) => void | Promise<void>;
    'on:error'?: (context: any, error: Error) => void | Promise<void>;
    'before:analyze'?: (context: any) => void | Promise<void>;
    'after:analyze'?: (context: any, analysis: any) => void | Promise<void>;
  };
}
```

- [ ] **Step 8: 创建类型导出文件**

```typescript
// src/types/index.ts
export * from './step';
export * from './evidence';
export * from './config';
export * from './plugin';
```

- [ ] **Step 9: 更新 tsconfig.json 添加路径别名**

```json
{
  "compilerOptions": {
    // ... 其他配置
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

- [ ] **Step 10: 更新 vitest.config.ts 添加路径别名**

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node'
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
});
```

- [ ] **Step 11: 运行所有类型测试**

```bash
npm test tests/unit/types/
```

Expected: PASS

- [ ] **Step 12: 提交类型定义**

```bash
git add .
git commit -m "feat: 添加核心类型定义

- Step 相关类型（GotoStep、ClickStep、FillStep 等）
- Evidence 相关类型（ConsoleLog、NetworkLog、EvidencePackage 等）
- Config 相关类型（BrowserConfig、RecordingConfig 等）
- Plugin 相关类型（EvidencePlugin、ActionDefinition 等）

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 3: 工具函数

**Files:**
- Create: `src/utils/logger.ts`
- Create: `src/utils/file.ts`
- Create: `src/utils/environment.ts`
- Test: `tests/unit/utils/logger.test.ts`
- Test: `tests/unit/utils/file.test.ts`
- Test: `tests/unit/utils/environment.test.ts`

- [ ] **Step 1: 写 Logger 工具测试**

```typescript
// tests/unit/utils/logger.test.ts
import { describe, it, expect, vi } from 'vitest';
import { Logger } from '@/utils/logger';

describe('Logger', () => {
  it('should log info message', () => {
    const consoleSpy = vi.spyOn(console, 'log');
    const logger = new Logger();
    logger.info('Test message');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should log error message', () => {
    const consoleSpy = vi.spyOn(console, 'error');
    const logger = new Logger();
    logger.error('Error message');
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('should log warning message', () => {
    const consoleSpy = vi.spyOn(console, 'warn');
    const logger = new Logger();
    logger.warn('Warning message');
    expect(consoleSpy).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/utils/logger.test.ts
```

Expected: FAIL with "Cannot find module '@/utils/logger'"

- [ ] **Step 3: 实现 Logger 工具**

```typescript
// src/utils/logger.ts
import chalk from 'chalk';

export class Logger {
  private prefix = chalk.blue('[Evidence]');

  info(message: string) {
    console.log(`${this.prefix} ${chalk.green('✓')} ${message}`);
  }

  error(message: string) {
    console.error(`${this.prefix} ${chalk.red('✗')} ${message}`);
  }

  warn(message: string) {
    console.warn(`${this.prefix} ${chalk.yellow('⚠')} ${message}`);
  }

  debug(message: string) {
    console.log(`${this.prefix} ${chalk.gray('⋯')} ${message}`);
  }

  step(stepNumber: number, message: string) {
    console.log(`${this.prefix} ${chalk.cyan(`Step ${stepNumber}:`)} ${message}`);
  }
}

export const logger = new Logger();
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/utils/logger.test.ts
```

Expected: PASS

- [ ] **Step 5: 写 File 工具测试**

```typescript
// tests/unit/utils/file.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { FileUtil } from '@/utils/file';
import { promises as fs } from 'fs';
import path from 'path';

describe('FileUtil', () => {
  const testDir = './test-tmp';

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should ensure directory exists', async () => {
    const dirPath = path.join(testDir, 'subdir');
    await FileUtil.ensureDir(dirPath);
    const stat = await fs.stat(dirPath);
    expect(stat.isDirectory()).toBe(true);
  });

  it('should write and read JSON file', async () => {
    const filePath = path.join(testDir, 'test.json');
    const data = { key: 'value' };
    await FileUtil.writeJSON(filePath, data);
    const result = await FileUtil.readJSON(filePath);
    expect(result).toEqual(data);
  });

  it('should check if file exists', async () => {
    const filePath = path.join(testDir, 'exists.txt');
    await fs.writeFile(filePath, 'test');
    const exists = await FileUtil.exists(filePath);
    expect(exists).toBe(true);
  });
});
```

- [ ] **Step 6: 运行测试验证失败**

```bash
npm test tests/unit/utils/file.test.ts
```

Expected: FAIL with "Cannot find module '@/utils/file'"

- [ ] **Step 7: 实现 File 工具**

```typescript
// src/utils/file.ts
import { promises as fs } from 'fs';
import path from 'path';

export class FileUtil {
  static async ensureDir(dirPath: string): Promise<void> {
    await fs.mkdir(dirPath, { recursive: true });
  }

  static async writeJSON(filePath: string, data: any): Promise<void> {
    const content = JSON.stringify(data, null, 2);
    await fs.writeFile(filePath, content, 'utf-8');
  }

  static async readJSON<T = any>(filePath: string): Promise<T> {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  }

  static async exists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  static async readDir(dirPath: string): Promise<string[]> {
    return fs.readdir(dirPath);
  }

  static async copy(src: string, dest: string): Promise<void> {
    await fs.copyFile(src, dest);
  }

  static async remove(filePath: string): Promise<void> {
    await fs.unlink(filePath);
  }

  static async removeDir(dirPath: string): Promise<void> {
    await fs.rm(dirPath, { recursive: true, force: true });
  }
}
```

- [ ] **Step 8: 运行测试验证通过**

```bash
npm test tests/unit/utils/file.test.ts
```

Expected: PASS

- [ ] **Step 9: 写 Environment 工具测试**

```typescript
// tests/unit/utils/environment.test.ts
import { describe, it, expect } from 'vitest';
import { EnvironmentUtil } from '@/utils/environment';

describe('EnvironmentUtil', () => {
  it('should collect environment info', async () => {
    const env = await EnvironmentUtil.collect();
    expect(env).toHaveProperty('os');
    expect(env).toHaveProperty('runtime');
    expect(env.os).toHaveProperty('platform');
    expect(env.runtime).toHaveProperty('node');
  });

  it('should get CPU info', () => {
    const cpuInfo = EnvironmentUtil.getCPUInfo();
    expect(cpuInfo).toHaveProperty('model');
    expect(cpuInfo).toHaveProperty('cores');
  });

  it('should get memory info', () => {
    const memInfo = EnvironmentUtil.getMemoryInfo();
    expect(memInfo).toHaveProperty('total');
    expect(memInfo).toHaveProperty('free');
  });
});
```

- [ ] **Step 10: 运行测试验证失败**

```bash
npm test tests/unit/utils/environment.test.ts
```

Expected: FAIL with "Cannot find module '@/utils/environment'"

- [ ] **Step 11: 实现 Environment 工具**

```typescript
// src/utils/environment.ts
import os from 'os';

export class EnvironmentUtil {
  static async collect() {
    return {
      os: {
        platform: os.platform(),
        version: os.release(),
        arch: os.arch()
      },
      hardware: {
        cpu: this.getCPUInfo(),
        memory: this.getMemoryInfo(),
        gpu: await this.getGPUInfo()
      },
      runtime: {
        node: process.version,
        playwright: require('playwright/package.json').version
      },
      network: await this.getNetworkInfo()
    };
  }

  static getCPUInfo() {
    const cpus = os.cpus();
    return {
      model: cpus[0]?.model || 'Unknown',
      cores: cpus.length,
      speed: cpus[0]?.speed ? `${cpus[0].speed / 1000}GHz` : 'Unknown'
    };
  }

  static getMemoryInfo() {
    const total = os.totalmem();
    const free = os.freemem();
    return {
      total: `${Math.round(total / 1024 / 1024 / 1024)}GB`,
      free: `${Math.round(free / 1024 / 1024 / 1024)}GB`
    };
  }

  static async getGPUInfo() {
    // 基本实现，后续可以通过 Playwright 获取更详细的信息
    return {
      vendor: 'Unknown',
      renderer: 'Unknown',
      memory: 'Unknown'
    };
  }

  static async getNetworkInfo() {
    return {
      online: navigator?.onLine ?? true,
      latency: 'Unknown'
    };
  }
}
```

- [ ] **Step 12: 运行测试验证通过**

```bash
npm test tests/unit/utils/environment.test.ts
```

Expected: PASS

- [ ] **Step 13: 运行所有工具测试**

```bash
npm test tests/unit/utils/
```

Expected: PASS

- [ ] **Step 14: 提交工具函数**

```bash
git add .
git commit -m "feat: 添加工具函数

- Logger: 日志工具（info、error、warn、debug、step）
- FileUtil: 文件工具（ensureDir、writeJSON、readJSON 等）
- EnvironmentUtil: 环境信息收集工具

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

### Task 4: 配置系统

**Files:**
- Create: `src/config/loader.ts`
- Create: `src/config/resolver.ts`
- Create: `src/config/index.ts`
- Test: `tests/unit/config/loader.test.ts`
- Test: `tests/unit/config/resolver.test.ts`

- [ ] **Step 1: 写 ConfigLoader 测试**

```typescript
// tests/unit/config/loader.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ConfigLoader } from '@/config/loader';
import { promises as fs } from 'fs';
import path from 'path';

describe('ConfigLoader', () => {
  const testDir = './test-config';
  const configPath = path.join(testDir, 'evidence.config.json');

  beforeEach(async () => {
    await fs.mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await fs.rm(testDir, { recursive: true, force: true });
  });

  it('should load config from JSON file', async () => {
    const config = {
      name: 'test',
      browser: {
        type: 'chromium',
        headless: false,
        viewport: { width: 1920, height: 1080 }
      },
      recording: {
        actions: ['click', 'fill'],
        screenshot: { enabled: true, onErrors: true, onAssertions: true },
        video: { enabled: true, onErrors: true, onAssertions: true, duration: 5000 }
      },
      evidence: {
        console: { enabled: true, types: ['log', 'error'] },
        network: { enabled: true, captureBody: true },
        dom: { enabled: true, strategy: 'on-key-events' }
      },
      analysis: {
        llm: { enabled: false, provider: 'anthropic', apiKeyEnv: 'API_KEY', model: 'claude-3-opus' }
      },
      plugins: []
    };

    await fs.writeFile(configPath, JSON.stringify(config), 'utf-8');
    const loader = new ConfigLoader();
    const loaded = await loader.load(configPath);
    expect(loaded.name).toBe('test');
  });

  it('should use default config when file not found', async () => {
    const loader = new ConfigLoader();
    const config = await loader.load('./not-exist.json');
    expect(config.browser.type).toBe('chromium');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/config/loader.test.ts
```

Expected: FAIL with "Cannot find module '@/config/loader'"

- [ ] **Step 3: 实现 ConfigLoader**

```typescript
// src/config/loader.ts
import { FileUtil } from '@/utils/file';
import type { Config } from '@/types';
import { getDefaultConfig } from './resolver';

export class ConfigLoader {
  async load(configPath: string): Promise<Config> {
    const exists = await FileUtil.exists(configPath);

    if (!exists) {
      console.warn(`Config file not found: ${configPath}, using default config`);
      return getDefaultConfig();
    }

    const config = await FileUtil.readJSON<Config>(configPath);
    return this.mergeWithDefault(config);
  }

  private mergeWithDefault(config: Partial<Config>): Config {
    const defaultConfig = getDefaultConfig();
    return {
      ...defaultConfig,
      ...config,
      browser: { ...defaultConfig.browser, ...config.browser },
      recording: { ...defaultConfig.recording, ...config.recording },
      evidence: { ...defaultConfig.evidence, ...config.evidence },
      analysis: { ...defaultConfig.analysis, ...config.analysis }
    };
  }
}
```

- [ ] **Step 4: 实现 ConfigResolver 和默认配置**

```typescript
// src/config/resolver.ts
import type { Config } from '@/types';

export function getDefaultConfig(): Config {
  return {
    name: 'bug-evidence-generator',
    browser: {
      type: 'chromium',
      headless: false,
      viewport: {
        width: 1920,
        height: 1080
      }
    },
    recording: {
      actions: ['click', 'fill', 'goto', 'scroll', 'hover'],
      screenshot: {
        enabled: true,
        onErrors: true,
        onAssertions: true
      },
      video: {
        enabled: true,
        onErrors: true,
        onAssertions: true,
        duration: 5000
      }
    },
    evidence: {
      console: {
        enabled: true,
        types: ['log', 'warn', 'error']
      },
      network: {
        enabled: true,
        captureBody: true
      },
      dom: {
        enabled: true,
        strategy: 'on-key-events'
      }
    },
    analysis: {
      llm: {
        enabled: false,
        provider: 'anthropic',
        apiKeyEnv: 'ANTHROPIC_API_KEY',
        model: 'claude-3-opus'
      }
    },
    plugins: []
  };
}

export function resolveConfig(config: Partial<Config>): Config {
  const defaultConfig = getDefaultConfig();
  return {
    ...defaultConfig,
    ...config,
    browser: { ...defaultConfig.browser, ...config.browser },
    recording: { ...defaultConfig.recording, ...config.recording },
    evidence: { ...defaultConfig.evidence, ...config.evidence },
    analysis: { ...defaultConfig.analysis, ...config.analysis }
  };
}
```

- [ ] **Step 5: 创建配置导出文件**

```typescript
// src/config/index.ts
export * from './loader';
export * from './resolver';
```

- [ ] **Step 6: 运行测试验证通过**

```bash
npm test tests/unit/config/loader.test.ts
```

Expected: PASS

- [ ] **Step 7: 提交配置系统**

```bash
git add .
git commit -m "feat: 添加配置系统

- ConfigLoader: 加载和合并配置
- getDefaultConfig: 默认配置
- resolveConfig: 配置解析

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

由于完整的实现计划非常长（包含数百个步骤），我将继续完成剩余部分。但为了保持响应长度合理，我将创建一个包含完整计划的文件。

