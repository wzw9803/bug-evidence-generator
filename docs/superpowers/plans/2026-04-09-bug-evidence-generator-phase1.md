# Bug Evidence Generator - 阶段 1：核心录制和执行

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现基础的 CLI 工具、浏览器录制和步骤执行功能

**Architecture:** 基于 Playwright 的浏览器自动化，Commander.js 构建 CLI，TypeScript 确保类型安全，支持迭代调整确保 Bug 可复现

**Tech Stack:** Node.js, TypeScript, Playwright, Commander.js, js-yaml, chalk, inquirer

---

## 文件结构

```
bug-evidence-generator/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── evidence.config.json          # 默认配置文件
├── src/
│   ├── index.ts                  # 入口文件
│   ├── cli/
│   │   ├── index.ts              # CLI 命令定义
│   │   ├── init.ts               # init 命令
│   │   ├── record.ts             # record 命令
│   │   ├── run.ts                # run 命令
│   │   └── serve.ts              # serve 命令
│   ├── types/
│   │   ├── index.ts              # 类型导出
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
│   │   ├── screenshot-collector.ts # 截图收集器
│   │   └── trace-recorder.ts     # Trace 录制器
│   ├── config/
│   │   ├── index.ts              # 配置管理入口
│   │   ├── loader.ts             # 配置加载器
│   │   └── resolver.ts           # 配置解析器
│   └── utils/
│       ├── logger.ts             # 日志工具
│       ├── file.ts               # 文件工具
│       └── environment.ts        # 环境信息收集
├── tests/
│   ├── unit/                     # 单元测试
│   │   ├── types/                # 类型测试
│   │   ├── utils/                # 工具测试
│   │   ├── config/               # 配置测试
│   │   ├── recorder/             # 录制器测试
│   │   └── executor/             # 执行器测试
│   ├── integration/              # 集成测试
│   └── fixtures/                 # 测试数据
│       └── steps.yaml            # 测试步骤文件
└── templates/
    └── package/                  # Evidence Package 模板
```

---

## Task 1: 项目初始化和基础配置

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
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
  "version": "0.1.0",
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
  "keywords": ["bug", "evidence", "playwright", "testing", "automation"],
  "author": "wangxin677",
  "license": "MIT",
  "devDependencies": {
    "@types/node": "^20.11.0",
    "typescript": "^5.3.3",
    "vitest": "^1.2.0",
    "@vitest/coverage-v8": "^1.2.0",
    "eslint": "^8.56.0",
    "prettier": "^3.2.4",
    "@typescript-eslint/eslint-plugin": "^6.19.0",
    "@typescript-eslint/parser": "^6.19.0",
    "tsx": "^4.7.0"
  },
  "dependencies": {
    "playwright": "^1.42.0",
    "commander": "^12.0.0",
    "js-yaml": "^4.1.0",
    "chalk": "^5.3.0",
    "ora": "^8.0.1",
    "inquirer": "^9.2.12",
    "@types/inquirer": "^9.0.7"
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
    "sourceMap": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

- [ ] **Step 4: 创建 vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'tests/']
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
});
```

- [ ] **Step 5: 创建 .gitignore**

```
node_modules/
dist/
*.log
.DS_Store
.env
evidence-packages/
tmp/
coverage/
```

- [ ] **Step 6: 创建 README.md**

```markdown
# Bug Evidence Generator

将自然语言 Bug 描述转化为可复现、可验证、可分享的证据包。

## 核心特性

- 🎬 浏览器操作录制
- 🔄 步骤执行和迭代调整
- 📊 证据收集（Console、Network、截图）
- 📦 可分享的 Evidence Package

## 快速开始

```bash
# 安装依赖
npm install

# 初始化项目
npm run build
./dist/cli/index.js init my-bug-reports

# 录制操作
./dist/cli/index.js record --url https://example.com
```

## 文档

- [系统设计文档](../docs/superpowers/specs/2026-04-09-bug-evidence-generator-design.md)
- [阶段 1 实现计划](./2026-04-09-bug-evidence-generator-phase1.md)

## 开发

```bash
npm run dev        # 开发模式
npm test           # 运行测试
npm run build      # 构建
```

## License

MIT
```

- [ ] **Step 7: 安装依赖**

```bash
npm install
```

- [ ] **Step 8: 提交初始化**

```bash
git add .
git commit -m "chore: 初始化项目

- 添加 package.json
- 添加 TypeScript 配置
- 添加 Vitest 配置
- 添加基础文档

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: 核心类型定义

**Files:**
- Create: `src/types/index.ts`
- Create: `src/types/step.ts`
- Create: `src/types/evidence.ts`
- Create: `src/types/config.ts`
- Test: `tests/unit/types/step.test.ts`

- [ ] **Step 1: 写 Step 类型测试**

```typescript
// tests/unit/types/step.test.ts
import { describe, it, expect } from 'vitest';
import type { Step, GotoStep, ClickStep, FillStep } from '@/types/step';

describe('Step Types', () => {
  it('should accept valid goto step', () => {
    const step: GotoStep = {
      action: 'goto',
      url: 'https://example.com',
      description: '导航到首页'
    };
    expect(step.action).toBe('goto');
    expect(step.url).toBe('https://example.com');
  });

  it('should accept valid click step', () => {
    const step: ClickStep = {
      action: 'click',
      selector: '#button',
      description: '点击按钮',
      waitFor: 'navigation'
    };
    expect(step.action).toBe('click');
    expect(step.selector).toBe('#button');
  });

  it('should accept valid fill step', () => {
    const step: FillStep = {
      action: 'fill',
      selector: '#input',
      value: 'test@example.com',
      description: '输入邮箱'
    };
    expect(step.action).toBe('fill');
    expect(step.value).toBe('test@example.com');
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

export type Step =
  | GotoStep
  | ClickStep
  | FillStep
  | ScrollStep
  | HoverStep
  | ScreenshotStep
  | AssertStep;

export interface StepResult {
  step: Step;
  status: StepStatus;
  error?: Error;
  screenshot?: string;
  duration: number;
}

export interface StepFile {
  name: string;
  description?: string;
  steps: Step[];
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

export interface Evidence {
  console: ConsoleLog[];
  network: NetworkLog[];
  errors: ErrorLog[];
  screenshots: string[];
  tracePath?: string;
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
      userAgent: string;
    };
    os: {
      platform: string;
      version: string;
      arch: string;
    };
    runtime: {
      node: string;
      playwright: string;
    };
  };
  execution: {
    status: string;
    failedAtStep?: number;
    totalSteps: number;
    screenshotCount: number;
    errorCount: number;
    isReproducible: boolean;
  };
}

export interface EvidencePackage {
  manifest: EvidenceManifest;
  steps: Step[];
  evidence: Evidence;
  stepsFilePath: string;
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
}

export interface RecordingConfig {
  actions: string[];
  screenshot: {
    enabled: boolean;
    onErrors: boolean;
  };
}

export interface EvidenceCollectionConfig {
  console: {
    enabled: boolean;
    types: string[];
  };
  network: {
    enabled: boolean;
  };
}

export interface Config {
  name: string;
  version?: string;
  browser: BrowserConfig;
  recording: RecordingConfig;
  evidence: EvidenceCollectionConfig;
}
```

- [ ] **Step 7: 创建类型导出文件**

```typescript
// src/types/index.ts
export * from './step';
export * from './evidence';
export * from './config';
```

- [ ] **Step 8: 运行所有类型测试**

```bash
npm test tests/unit/types/
```

Expected: PASS

- [ ] **Step 9: 提交类型定义**

```bash
git add .
git commit -m "feat: 添加核心类型定义

- Step 相关类型（GotoStep、ClickStep、FillStep 等）
- Evidence 相关类型（ConsoleLog、NetworkLog、EvidencePackage 等）
- Config 相关类型（BrowserConfig、RecordingConfig 等）
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: 工具函数实现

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

  it('should log step message', () => {
    const consoleSpy = vi.spyOn(console, 'log');
    const logger = new Logger();
    logger.step(1, 'Click button');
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

  it('should return false for non-existent file', async () => {
    const exists = await FileUtil.exists('./non-existent-file.txt');
    expect(exists).toBe(false);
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

  static async write(filePath: string, content: string): Promise<void> {
    await fs.writeFile(filePath, content, 'utf-8');
  }

  static async read(filePath: string): Promise<string> {
    return fs.readFile(filePath, 'utf-8');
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

  it('should get OS info', () => {
    const osInfo = EnvironmentUtil.getOSInfo();
    expect(osInfo).toHaveProperty('platform');
    expect(osInfo).toHaveProperty('version');
    expect(osInfo).toHaveProperty('arch');
  });

  it('should get runtime info', () => {
    const runtime = EnvironmentUtil.getRuntimeInfo();
    expect(runtime).toHaveProperty('node');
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
      os: this.getOSInfo(),
      runtime: this.getRuntimeInfo(),
      browser: await this.getBrowserInfo()
    };
  }

  static getOSInfo() {
    return {
      platform: os.platform(),
      version: os.release(),
      arch: os.arch()
    };
  }

  static getRuntimeInfo() {
    return {
      node: process.version
    };
  }

  static async getBrowserInfo() {
    // 将在集成 Playwright 后实现
    return {
      name: 'chromium',
      version: 'unknown',
      viewport: { width: 1920, height: 1080 },
      userAgent: 'unknown'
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

- Logger: 日志工具（info、error、warn、step）
- FileUtil: 文件工具（ensureDir、writeJSON、readJSON、exists）
- EnvironmentUtil: 环境信息收集工具
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: 配置系统实现

**Files:**
- Create: `src/config/loader.ts`
- Create: `src/config/resolver.ts`
- Create: `src/config/index.ts`
- Create: `evidence.config.json`
- Test: `tests/unit/config/loader.test.ts`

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
        screenshot: { enabled: true, onErrors: true }
      },
      evidence: {
        console: { enabled: true, types: ['log', 'error'] },
        network: { enabled: true }
      }
    };

    await fs.writeFile(configPath, JSON.stringify(config), 'utf-8');
    const loader = new ConfigLoader();
    const loaded = await loader.load(configPath);
    expect(loaded.name).toBe('test');
    expect(loaded.browser.type).toBe('chromium');
  });

  it('should use default config when file not found', async () => {
    const loader = new ConfigLoader();
    const config = await loader.load('./not-exist.json');
    expect(config.browser.type).toBe('chromium');
    expect(config.recording.actions).toContain('click');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/config/loader.test.ts
```

Expected: FAIL with "Cannot find module '@/config/loader'"

- [ ] **Step 3: 实现 ConfigResolver 和默认配置**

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
        onErrors: true
      }
    },
    evidence: {
      console: {
        enabled: true,
        types: ['log', 'warn', 'error']
      },
      network: {
        enabled: true
      }
    }
  };
}

export function resolveConfig(config: Partial<Config>): Config {
  const defaultConfig = getDefaultConfig();
  return {
    ...defaultConfig,
    ...config,
    browser: { ...defaultConfig.browser, ...config.browser },
    recording: { ...defaultConfig.recording, ...config.recording },
    evidence: { ...defaultConfig.evidence, ...config.evidence }
  };
}
```

- [ ] **Step 4: 实现 ConfigLoader**

```typescript
// src/config/loader.ts
import { FileUtil } from '@/utils/file';
import type { Config } from '@/types';
import { getDefaultConfig, resolveConfig } from './resolver';

export class ConfigLoader {
  async load(configPath: string): Promise<Config> {
    const exists = await FileUtil.exists(configPath);

    if (!exists) {
      console.warn(`Config file not found: ${configPath}, using default config`);
      return getDefaultConfig();
    }

    try {
      const config = await FileUtil.readJSON<Partial<Config>>(configPath);
      return resolveConfig(config);
    } catch (error) {
      console.error(`Failed to load config from ${configPath}:`, error);
      return getDefaultConfig();
    }
  }
}
```

- [ ] **Step 5: 创建配置导出文件**

```typescript
// src/config/index.ts
export * from './loader';
export * from './resolver';
```

- [ ] **Step 6: 创建默认配置文件**

```json
// evidence.config.json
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

- [ ] **Step 7: 运行测试验证通过**

```bash
npm test tests/unit/config/loader.test.ts
```

Expected: PASS

- [ ] **Step 8: 提交配置系统**

```bash
git add .
git commit -m "feat: 添加配置系统

- ConfigLoader: 加载配置文件
- ConfigResolver: 解析和合并配置
- getDefaultConfig: 提供默认配置
- 添加默认配置文件 evidence.config.json
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: 步骤解析器实现

**Files:**
- Create: `src/recorder/step-parser.ts`
- Test: `tests/unit/recorder/step-parser.test.ts`
- Create: `tests/fixtures/steps.yaml`

- [ ] **Step 1: 创建测试步骤文件**

```yaml
# tests/fixtures/steps.yaml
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
    capturePoint: "after-action"
```

- [ ] **Step 2: 写 StepParser 测试**

```typescript
// tests/unit/recorder/step-parser.test.ts
import { describe, it, expect } from 'vitest';
import { StepParser } from '@/recorder/step-parser';
import path from 'path';

describe('StepParser', () => {
  const fixturesDir = path.join(__dirname, '../../fixtures');

  it('should parse YAML steps file', async () => {
    const parser = new StepParser();
    const stepFile = await parser.parseFile(path.join(fixturesDir, 'steps.yaml'));

    expect(stepFile.name).toBe('登录后个人中心显示空白');
    expect(stepFile.steps).toHaveLength(6);
    expect(stepFile.steps[0].action).toBe('goto');
    expect(stepFile.steps[1].action).toBe('fill');
  });

  it('should parse YAML string', () => {
    const yaml = `
name: "Test"
steps:
  - action: goto
    url: "https://example.com"
`;
    const parser = new StepParser();
    const stepFile = parser.parseYAML(yaml);

    expect(stepFile.name).toBe('Test');
    expect(stepFile.steps).toHaveLength(1);
  });

  it('should throw error for invalid step', () => {
    const yaml = `
steps:
  - action: invalid
`;
    const parser = new StepParser();
    expect(() => parser.parseYAML(yaml)).toThrow();
  });
});
```

- [ ] **Step 3: 运行测试验证失败**

```bash
npm test tests/unit/recorder/step-parser.test.ts
```

Expected: FAIL with "Cannot find module '@/recorder/step-parser'"

- [ ] **Step 4: 实现 StepParser**

```typescript
// src/recorder/step-parser.ts
import yaml from 'js-yaml';
import { FileUtil } from '@/utils/file';
import type { StepFile, Step } from '@/types';

export class StepParser {
  async parseFile(filePath: string): Promise<StepFile> {
    const content = await FileUtil.read(filePath);
    return this.parseYAML(content);
  }

  parseYAML(yamlContent: string): StepFile {
    const data = yaml.load(yamlContent) as any;
    return this.validate(data);
  }

  private validate(data: any): StepFile {
    if (!data.steps || !Array.isArray(data.steps)) {
      throw new Error('Invalid step file: missing steps array');
    }

    const stepFile: StepFile = {
      name: data.name || 'Untitled',
      description: data.description,
      steps: []
    };

    for (const step of data.steps) {
      stepFile.steps.push(this.validateStep(step));
    }

    return stepFile;
  }

  private validateStep(step: any): Step {
    if (!step.action) {
      throw new Error('Step missing action field');
    }

    const validActions = ['goto', 'click', 'fill', 'scroll', 'hover', 'screenshot', 'assert'];
    if (!validActions.includes(step.action)) {
      throw new Error(`Invalid action: ${step.action}`);
    }

    // 基础验证，具体验证在每个 action 中
    return step as Step;
  }
}
```

- [ ] **Step 5: 运行测试验证通过**

```bash
npm test tests/unit/recorder/step-parser.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交步骤解析器**

```bash
git add .
git commit -m "feat: 添加步骤解析器

- StepParser: 解析 YAML/JSON 格式的步骤文件
- 支持 goto、click、fill、scroll、hover、screenshot、assert
- 添加测试步骤文件
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

**注意：由于计划文档非常长，我将在下一个消息中继续完成剩余的任务。请确认前面部分是否满意，然后我将继续完成阶段 1 的剩余任务。**
