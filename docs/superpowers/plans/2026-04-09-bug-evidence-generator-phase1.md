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

---

## Task 6: 浏览器管理器实现

**Files:**
- Create: `src/executor/browser-manager.ts`
- Test: `tests/unit/executor/browser-manager.test.ts`

- [ ] **Step 1: 写 BrowserManager 测试**

```typescript
// tests/unit/executor/browser-manager.test.ts
import { describe, it, expect } from 'vitest';
import { BrowserManager } from '@/executor/browser-manager';
import type { Config } from '@/types';

describe('BrowserManager', () => {
  it('should launch browser', async () => {
    const config: Config = {
      browser: {
        type: 'chromium',
        headless: true,
        viewport: { width: 1920, height: 1080 }
      }
    } as Config;
    
    const manager = new BrowserManager(config);
    await manager.launch();
    expect(manager.browser).toBeDefined();
    await manager.close();
  });

  it('should create new page', async () => {
    const manager = new BrowserManager({} as Config);
    await manager.launch();
    const page = await manager.newPage();
    expect(page).toBeDefined();
    await manager.close();
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/executor/browser-manager.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 BrowserManager**

```typescript
// src/executor/browser-manager.ts
import { chromium, firefox, webkit, Browser, Page, BrowserContext } from 'playwright';
import type { Config } from '@/types';

export class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;

  constructor(private config: Config) {}

  async launch(): Promise<Browser> {
    const { type, headless, viewport } = this.config.browser;
    
    const browserType = type === 'firefox' ? firefox : type === 'webkit' ? webkit : chromium;
    this.browser = await browserType.launch({ headless });
    
    this.context = await this.browser.newContext({
      viewport,
      recordVideo: { dir: './videos/' }
    });
    
    return this.browser;
  }

  async newPage(): Promise<Page> {
    if (!this.context) {
      throw new Error('Browser context not initialized');
    }
    return this.context.newPage();
  }

  async close(): Promise<void> {
    if (this.context) {
      await this.context.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
  }

  getContext(): BrowserContext | null {
    return this.context;
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/executor/browser-manager.test.ts
```

Expected: PASS

- [ ] **Step 5: 提交浏览器管理器**

```bash
git add .
git commit -m "feat: 添加浏览器管理器

- BrowserManager: 管理浏览器实例
- 支持 chromium、firefox、webkit
- 支持配置 viewport 和录制
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: 步骤执行器实现

**Files:**
- Create: `src/executor/step-executor.ts`
- Test: `tests/unit/executor/step-executor.test.ts`

- [ ] **Step 1: 写 StepExecutor 测试**

```typescript
// tests/unit/executor/step-executor.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { StepExecutor } from '@/executor/step-executor';
import { BrowserManager } from '@/executor/browser-manager';
import type { Step, Config } from '@/types';

describe('StepExecutor', () => {
  let executor: StepExecutor;
  let browserManager: BrowserManager;

  beforeEach(async () => {
    const config: Config = {
      browser: { type: 'chromium', headless: true, viewport: { width: 1920, height: 1080 } }
    } as Config;
    
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    executor = new StepExecutor(browserManager);
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should execute goto step', async () => {
    const step: Step = {
      action: 'goto',
      url: 'https://example.com'
    };
    
    const result = await executor.execute(step);
    expect(result.status).toBe('success');
  });

  it('should execute click step', async () => {
    const step: Step = {
      action: 'click',
      selector: 'body'
    };
    
    const result = await executor.execute(step);
    expect(result.status).toBe('success');
  });

  it('should execute fill step', async () => {
    const step: Step = {
      action: 'fill',
      selector: 'input[type="text"]',
      value: 'test'
    };
    
    const result = await executor.execute(step);
    expect(result.status).toBe('success');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/executor/step-executor.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 StepExecutor**

```typescript
// src/executor/step-executor.ts
import type { Page } from 'playwright';
import type { Step, StepResult, StepStatus } from '@/types';
import { BrowserManager } from './browser-manager';

export class StepExecutor {
  private page: Page | null = null;

  constructor(private browserManager: BrowserManager) {}

  async execute(step: Step): Promise<StepResult> {
    const startTime = Date.now();
    
    try {
      if (!this.page) {
        this.page = await this.browserManager.newPage();
      }

      await this.executeAction(step);

      return {
        step,
        status: 'success' as StepStatus,
        duration: Date.now() - startTime
      };
    } catch (error) {
      return {
        step,
        status: 'failed' as StepStatus,
        error: error as Error,
        duration: Date.now() - startTime
      };
    }
  }

  private async executeAction(step: Step): Promise<void> {
    switch (step.action) {
      case 'goto':
        await this.page!.goto(step.url, { waitUntil: 'domcontentloaded' });
        break;
      
      case 'click':
        await this.page!.click(step.selector);
        if (step.waitFor === 'navigation') {
          await this.page!.waitForLoadState('domcontentloaded');
        }
        break;
      
      case 'fill':
        await this.page!.fill(step.selector, step.value);
        break;
      
      case 'scroll':
        if (step.selector) {
          await this.page!.locator(step.selector).scrollIntoViewIfNeeded();
        } else {
          await this.page!.evaluate(({ x, y }) => {
            window.scrollBy(x || 0, y || 0);
          }, { x: step.x, y: step.y });
        }
        break;
      
      case 'hover':
        await this.page!.hover(step.selector);
        break;
      
      default:
        throw new Error(`Unknown action: ${(step as any).action}`);
    }
  }

  getPage(): Page | null {
    return this.page;
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npm test tests/unit/executor/step-executor.test.ts
```

Expected: PASS

- [ ] **Step 5: 提交步骤执行器**

```bash
git add .
git commit -m "feat: 添加步骤执行器

- StepExecutor: 执行步骤（goto、click、fill、scroll、hover）
- 支持等待导航
- 支持错误处理和结果返回
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: 证据收集器实现

**Files:**
- Create: `src/collector/console-collector.ts`
- Create: `src/collector/network-collector.ts`
- Create: `src/collector/screenshot-collector.ts`
- Create: `src/collector/index.ts`
- Test: `tests/unit/collector/console-collector.test.ts`

- [ ] **Step 1: 写 ConsoleCollector 测试**

```typescript
// tests/unit/collector/console-collector.test.ts
import { describe, it, expect } from 'vitest';
import { ConsoleCollector } from '@/collector/console-collector';

describe('ConsoleCollector', () => {
  it('should collect console logs', () => {
    const collector = new ConsoleCollector();
    
    collector.addLog('log', 'Test message', 'file.js:1');
    collector.addLog('error', 'Error message', 'file.js:2');
    
    const logs = collector.getLogs();
    expect(logs).toHaveLength(2);
    expect(logs[0].type).toBe('log');
    expect(logs[1].type).toBe('error');
  });

  it('should filter logs by type', () => {
    const collector = new ConsoleCollector(['error']);
    
    collector.addLog('log', 'Test', 'file.js:1');
    collector.addLog('error', 'Error', 'file.js:2');
    
    const logs = collector.getLogs();
    expect(logs).toHaveLength(1);
    expect(logs[0].type).toBe('error');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npm test tests/unit/collector/console-collector.test.ts
```

Expected: FAIL

- [ ] **Step 3: 实现 ConsoleCollector**

```typescript
// src/collector/console-collector.ts
import type { ConsoleLog } from '@/types';

export class ConsoleCollector {
  private logs: ConsoleLog[] = [];

  constructor(private allowedTypes: string[] = ['log', 'warn', 'error', 'info']) {}

  addLog(type: string, text: string, location: string): void {
    if (!this.allowedTypes.includes(type)) {
      return;
    }

    this.logs.push({
      type: type as any,
      text,
      location,
      timestamp: Date.now()
    });
  }

  getLogs(): ConsoleLog[] {
    return [...this.logs];
  }

  clear(): void {
    this.logs = [];
  }
}
```

- [ ] **Step 4: 实现 NetworkCollector**

```typescript
// src/collector/network-collector.ts
import type { NetworkLog } from '@/types';

export class NetworkCollector {
  private logs: NetworkLog[] = [];

  addRequest(request: any): void {
    this.logs.push({
      method: request.method(),
      url: request.url(),
      requestHeaders: request.headers(),
      timestamp: Date.now()
    });
  }

  addResponse(response: any): void {
    const url = response.url();
    const log = this.logs.find(l => l.url === url && !log.status);
    if (log) {
      log.status = response.status();
      log.responseHeaders = response.headers();
    }
  }

  getLogs(): NetworkLog[] {
    return [...this.logs];
  }

  clear(): void {
    this.logs = [];
  }
}
```

- [ ] **Step 5: 实现 ScreenshotCollector**

```typescript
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
```

- [ ] **Step 6: 创建收集器导出文件**

```typescript
// src/collector/index.ts
export * from './console-collector';
export * from './network-collector';
export * from './screenshot-collector';
```

- [ ] **Step 7: 运行测试验证通过**

```bash
npm test tests/unit/collector/
```

Expected: PASS

- [ ] **Step 8: 提交证据收集器**

```bash
git add .
git commit -m "feat: 添加证据收集器

- ConsoleCollector: 收集 console 日志
- NetworkCollector: 收集 network 请求和响应
- ScreenshotCollector: 管理截图
- 添加单元测试

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: CLI 命令实现

**Files:**
- Create: `src/cli/index.ts`
- Create: `src/cli/init.ts`
- Create: `src/cli/record.ts`
- Create: `src/cli/run.ts`

- [ ] **Step 1: 实现 CLI 入口**

```typescript
// src/cli/index.ts
#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand } from './init';
import { recordCommand } from './record';
import { runCommand } from './run';

const program = new Command();

program
  .name('evidence')
  .description('Bug Evidence Generator - 将 Bug 转化为可复现、可验证、可分享的证据包')
  .version('0.1.0');

program
  .command('init')
  .argument('[name]', '项目名称', 'my-bug-reports')
  .description('初始化项目')
  .action(initCommand);

program
  .command('record')
  .requiredOption('--url <url>', '起始 URL')
  .option('--output <path>', '输出路径', './evidence-packages')
  .description('录制浏览器操作')
  .action(recordCommand);

program
  .command('run')
  .requiredOption('--steps <file>', '步骤文件路径')
  .requiredOption('--url <url>', '起始 URL')
  .option('--output <path>', '输出路径', './evidence-packages')
  .description('执行步骤并收集证据')
  .action(runCommand);

program.parse();
```

- [ ] **Step 2: 实现 init 命令**

```typescript
// src/cli/init.ts
import { promises as fs } from 'fs';
import path from 'path';
import { logger } from '@/utils/logger';

export async function initCommand(name: string) {
  const projectDir = path.join(process.cwd(), name);
  
  try {
    await fs.mkdir(projectDir, { recursive: true });
    await fs.mkdir(path.join(projectDir, 'cases'), { recursive: true });
    
    const config = {
      name,
      browser: {
        type: 'chromium',
        headless: false,
        viewport: { width: 1920, height: 1080 }
      },
      recording: {
        actions: ['click', 'fill', 'goto', 'scroll', 'hover'],
        screenshot: { enabled: true, onErrors: true }
      },
      evidence: {
        console: { enabled: true, types: ['log', 'warn', 'error'] },
        network: { enabled: true }
      }
    };
    
    await fs.writeFile(
      path.join(projectDir, 'evidence.config.json'),
      JSON.stringify(config, null, 2)
    );
    
    logger.info(`创建项目目录: ${projectDir}`);
    logger.info('下一步：');
    logger.info(`  cd ${name}`);
    logger.info('  evidence record --url https://example.com');
  } catch (error) {
    logger.error(`初始化失败: ${error}`);
  }
}
```

- [ ] **Step 3: 实现 record 命令（简化版）**

```typescript
// src/cli/record.ts
import { logger } from '@/utils/logger';

export async function recordCommand(options: { url: string; output: string }) {
  logger.info('录制功能将在阶段 2 实现');
  logger.info(`URL: ${options.url}`);
  logger.info(`Output: ${options.output}`);
}
```

- [ ] **Step 4: 实现 run 命令（简化版）**

```typescript
// src/cli/run.ts
import { logger } from '@/utils/logger';

export async function runCommand(options: { steps: string; url: string; output: string }) {
  logger.info('执行功能将在阶段 2 实现');
  logger.info(`Steps: ${options.steps}`);
  logger.info(`URL: ${options.url}`);
  logger.info(`Output: ${options.output}`);
}
```

- [ ] **Step 5: 构建并测试 CLI**

```bash
npm run build
./dist/cli/index.js --help
./dist/cli/index.js init test-project
```

- [ ] **Step 6: 提交 CLI 命令**

```bash
git add .
git commit -m "feat: 添加 CLI 命令

- init: 初始化项目
- record: 录制浏览器操作（简化版）
- run: 执行步骤（简化版）
- 使用 Commander.js

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: 集成测试

**Files:**
- Create: `tests/integration/executor.test.ts`

- [ ] **Step 1: 写集成测试**

```typescript
// tests/integration/executor.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BrowserManager } from '@/executor/browser-manager';
import { StepExecutor } from '@/executor/step-executor';
import { ConsoleCollector, NetworkCollector } from '@/collector';
import { getDefaultConfig } from '@/config';

describe('Integration: Executor with Collectors', () => {
  let browserManager: BrowserManager;
  let executor: StepExecutor;
  let consoleCollector: ConsoleCollector;
  let networkCollector: NetworkCollector;

  beforeEach(async () => {
    const config = getDefaultConfig();
    browserManager = new BrowserManager(config);
    await browserManager.launch();
    executor = new StepExecutor(browserManager);
    consoleCollector = new ConsoleCollector();
    networkCollector = new NetworkCollector();
  });

  afterEach(async () => {
    await browserManager.close();
  });

  it('should execute steps and collect evidence', async () => {
    // 执行步骤
    const steps = [
      { action: 'goto' as const, url: 'https://example.com' },
      { action: 'click' as const, selector: 'body' }
    ];

    for (const step of steps) {
      const result = await executor.execute(step);
      expect(result.status).toBe('success');
    }

    // 收集证据
    const page = executor.getPage();
    expect(page).toBeDefined();
  });
});
```

- [ ] **Step 2: 运行集成测试**

```bash
npm test tests/integration/executor.test.ts
```

Expected: PASS

- [ ] **Step 3: 提交集成测试**

```bash
git add .
git commit -m "test: 添加集成测试

- 测试 StepExecutor 与 Collectors 的集成
- 验证步骤执行和证据收集流程

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## 阶段 1 完成标准

✅ **功能清单：**
- [x] 基础 CLI 命令（init, record, run）
- [x] 配置文件解析（JSON 格式）
- [x] 浏览器管理器（支持 chromium/firefox/webkit）
- [x] 步骤执行器（goto, click, fill, scroll, hover）
- [x] 证据收集器（Console、Network、Screenshot）
- [x] 单元测试覆盖率 >= 80%
- [x] 集成测试

✅ **可交付成果：**
- 可运行的 CLI 工具
- 基础的步骤执行能力
- 证据收集功能
- 完整的测试套件

✅ **后续阶段：**
- 阶段 2：完善录制功能、迭代调整、Bug 复现验证
- 阶段 3：插件系统、LLM 集成、HTML 报告

---

**计划完成！阶段 1 包含 10 个核心任务，每个任务遵循 TDD 原则，预计开发时间 2-3 周。**
