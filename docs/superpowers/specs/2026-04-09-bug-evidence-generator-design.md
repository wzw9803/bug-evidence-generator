# Bug Evidence Generator 系统设计文档

**版本**: v1.0.0  
**日期**: 2026-04-09  
**作者**: Claude & wangxin677

---

## 项目概述

### 目标

将自然语言 Bug 描述转化为"可复现、可验证、可分享"的证据包。

### 核心原则

1. **可复现性 > 智能性** - 优先保证步骤可准确重现
2. **可靠性 > 自动化程度** - 宁可少自动化，也要确保准确
3. **开源可用性 > 功能完整性** - 无需外部依赖即可使用核心功能
4. **fail-closed** - 无法复现必须明确标记，不允许假装成功

### 技术栈

- **运行时**: Node.js
- **浏览器自动化**: Playwright
- **配置格式**: JSON（参考 Vite）
- **步骤文件格式**: YAML 或 JSON（YAML 更易读，推荐用于手动编写）
- **插件系统**: NPM 包管理

---

## 系统架构设计

### 核心模块划分

系统分为四个核心模块：

#### 1. 输入处理层

- **Step Recorder**: 浏览器录制用户操作（首选方式）
- **Step Generator**: LLM 辅助生成结构化步骤（有 API key 时）
- **Step Parser**: 解析用户提供的结构化步骤（JSON/YAML）
- **Step Validator**: 验证步骤格式和可行性
- **统一输出**: 标准化的 Step Schema

#### 2. 执行引擎

- **Browser Orchestrator**: 管理 Playwright 浏览器实例
- **Step Executor**: 执行具体步骤（点击、输入、导航等）
- **Evidence Collector**: 收集运行时信息（并行收集）
- **Trace Recorder**: 全程记录执行轨迹
- **Video Recorder**: 关键节点录制视频片段
- **Iteration Manager**: 管理迭代调整流程

#### 3. 分析引擎

- **Log Analyzer**: 分析 console logs、network logs、错误堆栈
- **DOM Analyzer**: DOM 快照对比 + 选择性深度结构分析
- **Screenshot Manager**: 关键节点自动截图
- **Hypothesis Generator**: LLM 辅助生成根因假设（有 API key 时），或规则引擎分析（无 API key 时）

#### 4. 输出层

- **Package Builder**: 构建标准化的 evidence package
- **Report Generator**: 生成可分享的 HTML 报告
- **Serve Server**: 本地 HTTP 服务器提供浏览和分享

---

## 用户使用流程设计

### 交互模式优先级

#### 1. 录制模式（首选推荐）

```bash
# 启动录制
evidence record --url https://example.com --output steps.yaml

# 浏览器窗口打开，用户操作
# - 系统自动录制每一步操作
# - 实时显示识别到的步骤
# - 用户可以添加标注（快捷键标记关键步骤）
# - 用户操作完成后关闭浏览器或按 Ctrl+C 结束录制
```

#### 2. 自然语言模式（辅助方式）

```bash
# 当用户无法亲自操作时（如：远程 bug 报告）
evidence generate --from-description "用户登录后点击个人中心..."

# 需要人工确认步骤（有 API key 时）
⚠️  生成的步骤需要确认：
1. 导航到登录页面 ✓
2. 输入用户名和密码 ✓
3. 点击登录 ✓
4. 点击个人中心 ✓

是否正确？[Y/n/e]
```

#### 3. 手动编写模式（高级用户）

```bash
# 直接提供步骤文件
evidence run steps.yaml
```

### 标准化步骤格式

```yaml
name: "登录后个人中心显示空白"
description: "用户登录成功后点击个人中心，页面显示空白"
steps:
  - action: goto
    url: "${BASE_URL}/login"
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

  - action: assert
    type: "not-exists"
    selector: ".error-message"
    description: "断言：页面不应显示错误"
```

### CLI 命令设计

#### 方式一：全流程命令（适合快速使用）

```bash
# 录制模式
evidence record --url https://example.com --output ./evidence-pack

# 从步骤文件
evidence generate --steps ./steps.yaml --url https://example.com --output ./evidence-pack
```

#### 方式二：分步命令（适合 CI/CD）

```bash
# 1. 生成/编辑步骤
evidence plan --from-description "登录后点击个人中心..." --output steps.yaml

# 2. 执行并收集证据
evidence run --steps steps.yaml --url https://example.com --output ./evidence-pack

# 3. 分析证据
evidence analyze --input ./evidence-pack

# 4. 分享证据包
evidence serve ./evidence-pack --port 3000
```

---

## Evidence Package 设计

### 目录结构

```
evidence-pack-20260409-143522/
├── manifest.json              # 元数据：环境信息、执行摘要、步骤列表
├── steps.yaml                 # 执行的步骤定义（可重放）
├── trace.zip                  # Playwright trace（可回放）
├── videos/                    # 视频片段
│   ├── step-4-error.webm      # 步骤 4 录制的错误片段
│   └── step-6-screenshot.webm
├── screenshots/               # 截图
│   ├── step-1-navigation.png
│   ├── step-5-before-click.png
│   └── step-6-after-action.png
├── logs/                      # 日志收集
│   ├── console.json           # Console logs（结构化）
│   ├── network.json           # Network requests/responses
│   └── errors.json            # JavaScript errors + stack traces
├── dom-snapshots/             # DOM 快照
│   ├── step-1-initial.html
│   ├── step-5-before-click.html
│   └── step-6-after-action.html
├── dom-diff/                  # DOM diff 分析
│   ├── visual-diff.html       # 可视化 diff 报告
│   └── structured-diff.json   # 结构化差异分析
├── hypothesis.md              # 根因假设（有 API key 时生成）
└── report.html                # 可分享的完整 HTML 报告（自包含）
```

### manifest.json 结构

```json
{
  "meta": {
    "generator": "bug-evidence-generator@1.0.0",
    "createdAt": "2026-04-09T14:35:22Z",
    "executionTime": 12.5
  },
  "environment": {
    "browser": {
      "name": "chromium",
      "version": "122.0.6261.94",
      "viewport": { "width": 1920, "height": 1080 },
      "deviceScaleFactor": 1,
      "userAgent": "Mozilla/5.0..."
    },
    "os": {
      "platform": "darwin",
      "version": "24.5.0",
      "arch": "arm64"
    },
    "hardware": {
      "cpu": {
        "model": "Apple M1 Pro",
        "cores": 10,
        "speed": "3.2GHz"
      },
      "memory": {
        "total": "16GB",
        "free": "8.2GB"
      },
      "gpu": {
        "vendor": "Apple",
        "renderer": "Apple M1 Pro",
        "memory": "16GB"
      }
    },
    "runtime": {
      "node": "20.11.0",
      "playwright": "1.42.0"
    },
    "network": {
      "online": true,
      "latency": "45ms"
    }
  },
  "execution": {
    "status": "failed",
    "failedAtStep": 6,
    "totalSteps": 8,
    "screenshotCount": 5,
    "videoCount": 2,
    "errorCount": 3,
    "isReproducible": false
  }
}
```

---

## 执行流程设计（迭代执行循环）

### 核心目的

**迭代执行循环的首要目标：确保能够复现 Bug**

无论是用户录制、自然语言生成、还是手动编写的步骤，都必须先验证能够成功复现用户描述的问题。只有成功复现 Bug 后，证据收集、分析等后续流程才有意义。

```
验证复现能力 → 成功复现 Bug → 收集证据 → 分析证据
            ↓
        复现失败 → 迭代调整 → 重新验证
```

### 完整数据流

```
用户输入（录制/自然语言/步骤文件）
    ↓
Step Recorder/Generator/Parser
    ↓
标准化的 Step Schema (JSON)
    ↓
[用户确认/编辑] ← 可选交互
    ↓
┌─────────────────────────────────┐
│  迭代执行循环（验证复现能力）     │
│                                   │
│  Step Executor → 执行步骤         │
│      ↓                           │
│  Bug 是否复现？                   │
│      ├─ 是 → 退出循环 ↓          │
│      └─ 否 ↓                     │
│                                   │
│  失败反馈机制                      │
│      ├─ 截图当前状态              │
│      ├─ 收集错误信息              │
│      ├─ 判断失败原因：            │
│      │   - 步骤执行失败           │
│      │   - Bug 未出现             │
│      │   - 环境问题               │
│      └─ 生成诊断报告 ↓           │
│                                   │
│  交互式调整                        │
│      ├─ 展示失败原因              │
│      ├─ 提供调整选项：            │
│      │   A. 编辑步骤              │
│      │   B. 手动干预              │
│      │   C. 标记为无法复现        │
│      │   D. 放弃执行               │
│      └─ 选择后重新执行 ↓          │
│                                   │
│  [循环直到复现 Bug 或放弃]        │
└─────────────────────────────────┘
    ↓
✓ Bug 已复现
    ↓
Evidence Collector → 收集证据（并行）
    ├─ Console logs
    ├─ Network logs
    ├─ DOM snapshots
    ├─ Screenshots
    ├─ Videos
    └─ Trace
    ↓
DOM Analyzer → DOM diff 分析
    ↓
Hypothesis Generator → 根因假设（如有 API key）
    ↓
Package Builder → 构建目录结构
    ↓
Report Generator → 生成 HTML 报告
    ↓
Evidence Package（可分享）
```

### 执行状态检测

```typescript
enum StepStatus {
  SUCCESS = "success", // 步骤成功执行
  PARTIAL = "partial", // 部分成功（如元素找到但点击无反应）
  FAILED = "failed", // 执行失败（元素未找到、超时等）
  TIMEOUT = "timeout", // 等待超时
  STUCK = "stuck", // 页面无响应/卡住
}

enum BugReproductionStatus {
  REPRODUCED = "reproduced", // Bug 已复现
  NOT_REPRODUCED = "not-reproduced", // Bug 未出现
  UNCERTAIN = "uncertain", // 不确定（需要用户判断）
  FAILED_TO_EXECUTE = "failed-to-execute", // 步骤执行失败
}
```

### Bug 复现判断逻辑

```typescript
class BugReproductionChecker {
  async checkReproduction(
    steps: Step[],
    bugDescription: string,
    page: Page
  ): Promise<BugReproductionStatus> {
    // 1. 所有步骤执行成功
    const allStepsSucceeded = steps.every(s => s.status === 'success');

    // 2. 检测 Bug 标志
    const bugIndicators = await this.detectBugIndicators(page);

    if (!allStepsSucceeded) {
      return BugReproductionStatus.FAILED_TO_EXECUTE;
    }

    // 自动检测到 Bug 标志
    if (bugIndicators.errors.length > 0 ||
        bugIndicators.consoleErrors.length > 0) {
      return BugReproductionStatus.REPRODUCED;
    }

    // 用户手动判断
    console.log('\n⚠️  请确认 Bug 是否已复现：');
    console.log(`Bug 描述：${bugDescription}\n`);
    console.log('当前页面状态：');
    console.log('- 页面 URL:', page.url());
    console.log('- 是否有错误:', bugIndicators.errors.length > 0 ? '是' : '否');
    console.log('\n请查看浏览器窗口，确认 Bug 是否已复现');

    const answer = await askUser('Bug 是否已复现？[Y/n/u] (Y=是, N=否, U=不确定)');

    if (answer === 'y') return BugReproductionStatus.REPRODUCED;
    if (answer === 'n') return BugReproductionStatus.NOT_REPRODUCED;
    return BugReproductionStatus.UNCERTAIN;
  }

  private async detectBugIndicators(page: Page) {
    return {
      errors: await page.locator('[data-error], .error-message').all(),
      consoleErrors: this.consoleErrors,
      networkErrors: this.networkErrors
    };
  }
}
```

### 失败反馈示例

```bash
⚠️  步骤执行失败

步骤 #5: 点击个人中心链接
状态: FAILED
失败原因: 选择器 "#profile-link" 未找到元素

诊断信息:
- 当前页面 URL: https://example.com/dashboard
- 页面标题: 控制面板
- 截图已保存: ./tmp/step-5-failure.png

可能的调整方案:
1. 检查选择器是否正确
2. 等待页面加载完成
3. 使用不同的定位策略

请选择:
  [E] 编辑步骤
  [M] 手动干预（浏览器暂停，您可以手动操作）
  [R] 标记为无法复现（如果确定 Bug 无法复现）
  [D] 放弃执行

您的选择: _
```

### Bug 未复现示例

```bash
✓ 所有步骤执行成功

⚠️  请确认 Bug 是否已复现

Bug 描述: 登录后点击个人中心，页面显示空白

当前页面状态:
- 页面 URL: https://example.com/profile
- 页面标题: 个人中心
- Console 错误: 0 个
- Network 错误: 0 个
- 页面内容: 正常显示

请查看浏览器窗口，确认 Bug 是否已复现

Bug 是否已复现？[Y/n/u]
  [Y] 是，Bug 已复现 → 进入证据收集阶段
  [N] 否，Bug 未出现 → 需要调整步骤或环境
  [U] 不确定 → 用户手动检查

您的选择: _
```

### 手动干预模式

用户选择 `[M]` 时：

- 浏览器窗口保持打开
- 暂停自动执行
- 用户可以手动操作浏览器
- 用户操作完成后按回车继续
- 系统记录用户的手动操作作为步骤补充

---

## 配置系统设计

### 配置文件结构（evidence.config.json）

```json
{
  "name": "my-bug-reports",
  "version": "1.0.0",

  "browser": {
    "type": "chromium",
    "headless": false,
    "viewport": {
      "width": 1920,
      "height": 1080
    },
    "locale": "zh-CN",
    "timezone": "Asia/Shanghai"
  },

  "recording": {
    "actions": ["click", "fill", "goto", "scroll", "hover", "drag"],
    "screenshot": {
      "enabled": true,
      "onErrors": true,
      "onAssertions": true
    },
    "video": {
      "enabled": true,
      "onErrors": true,
      "onAssertions": true,
      "duration": 5000
    }
  },

  "evidence": {
    "console": {
      "enabled": true,
      "types": ["log", "warn", "error"]
    },
    "network": {
      "enabled": true,
      "captureBody": true
    },
    "dom": {
      "enabled": true,
      "strategy": "on-key-events"
    }
  },

  "analysis": {
    "llm": {
      "enabled": true,
      "provider": "anthropic",
      "apiKeyEnv": "ANTHROPIC_API_KEY",
      "model": "claude-3-opus"
    }
  },

  "plugins": [
    "@evidence/plugin-drag",
    {
      "name": "@evidence/plugin-performance",
      "options": {
        "thresholds": {
          "loadTime": 3000
        }
      }
    }
  ]
}
```

### TypeScript 配置支持（可选）

```typescript
import { defineConfig } from "bug-evidence-generator";
import dragPlugin from "@evidence/plugin-drag";
import performancePlugin from "@evidence/plugin-performance";

export default defineConfig({
  browser: {
    type: "chromium",
    headless: false,
  },

  plugins: [
    dragPlugin(),
    performancePlugin({
      thresholds: {
        loadTime: 3000,
      },
    }),
  ],
});
```

---

## 插件系统设计（参考 Vite）

### 插件接口定义

```typescript
interface EvidencePlugin {
  name: string;
  version?: string;
  type?: "action" | "analyzer" | "reporter";

  // 注册操作
  actions?: ActionDefinition[];

  // 注册分析器
  analyzers?: AnalyzerDefinition[];

  // 注册报告生成器
  reporters?: ReporterDefinition[];

  // 钩子函数
  hooks?: {
    "before:record"?: (context) => void | Promise<void>;
    "after:record"?: (context, steps) => void | Promise<void>;
    "before:execute"?: (context, step) => void | Promise<void>;
    "after:execute"?: (context, step, result) => void | Promise<void>;
    "on:error"?: (context, error) => void | Promise<void>;
    "before:analyze"?: (context) => void | Promise<void>;
    "after:analyze"?: (context, analysis) => void | Promise<void>;
  };
}

interface ActionDefinition {
  name: string;
  detect?: (event: PageEvent) => boolean;
  record?: (event: PageEvent) => Step;
  execute: (step: Step, page: Page, options: any) => Promise<ActionResult>;
}
```

### 插件开发示例

```typescript
// @evidence/plugin-drag
import type { EvidencePlugin } from "bug-evidence-generator";

export default function dragPlugin(options = {}): EvidencePlugin {
  return {
    name: "@evidence/plugin-drag",
    version: "1.0.0",
    type: "action",

    actions: [
      {
        name: "drag",

        detect: (event) => {
          return event.type === "drag" && event.target && event.dropTarget;
        },

        record: (event) => ({
          action: "drag",
          selector: getSelector(event.target),
          targetSelector: getSelector(event.dropTarget),
          description: `拖拽元素到目标位置`,
        }),

        execute: async (step, page, options) => {
          const source = await page.locator(step.selector);
          const target = await page.locator(step.targetSelector);
          await source.dragTo(target, { timeout: options.timeout || 5000 });
          return { status: "success" };
        },
      },
    ],
  };
}
```

### 插件安装和使用

```bash
# 安装插件
npm install --save-dev @evidence/plugin-drag

# 在配置中启用
# evidence.config.json
{
  "plugins": ["@evidence/plugin-drag"]
}
```

---

## 技术选型详细说明

### 1. 浏览器自动化：Playwright

**选择理由：**

- ✅ 内置 trace、video、screenshot 支持
- ✅ 跨浏览器支持（Chromium、Firefox、WebKit）
- ✅ 自动等待机制（避免手动 sleep）
- ✅ 强大的选择器引擎（CSS、XPath、Text、Role）
- ✅ TypeScript 原生支持

**关键 API 使用：**

```typescript
// 录制模式
const context = await browser.newContext({
  recordVideo: { dir: "./videos/" },
});

// Trace 录制
await context.tracing.start({ screenshots: true, snapshots: true });
await context.tracing.stop({ path: "trace.zip" });

// Console logs 收集
page.on("console", (msg) =>
  consoleLogs.push({
    type: msg.type(),
    text: msg.text(),
    location: msg.location(),
  }),
);

// Network logs 收集
page.on("request", (request) => {
  /* 收集请求 */
});
page.on("response", (response) => {
  /* 收集响应 */
});
```

### 2. DOM Diff 方案

**快照对比：**

- 使用 `page.content()` 获取完整 DOM
- 使用 `jsdiff` 库生成文本差异
- 使用 `diff2html` 生成可视化 HTML

**选择性深度分析：**

```typescript
class DOMAnalyzer {
  async compareSnapshots(before: string, after: string) {
    const diff = diffLines(before, after);
    return generateVisualDiffHTML(diff);
  }

  async analyzeStructuralChanges(
    beforeSnapshot: string,
    afterSnapshot: string,
    errorElements?: string[],
  ) {
    const beforeDom = parseDOM(beforeSnapshot);
    const afterDom = parseDOM(afterSnapshot);

    // 全局差异
    const globalChanges = compareDOMTrees(beforeDom, afterDom);

    // 深度分析错误相关元素
    const detailedAnalysis = errorElements?.map((selector) => {
      const beforeElement = beforeDom.querySelector(selector);
      const afterElement = afterDom.querySelector(selector);
      return analyzeElementChanges(beforeElement, afterElement);
    });

    return { globalChanges, detailedAnalysis };
  }
}
```

### 3. 视频录制策略

**关键片段 + 全程 trace：**

- 全程录制轻量级 trace（可回放的执行轨迹）
- 在关键节点（错误、断言失败、用户标记点）录制视频片段

```typescript
class VideoRecorder {
  async recordKeyMoment(
    page: Page,
    reason: "error" | "assertion-failed" | "user-marked",
    duration: number = 5000,
  ) {
    const videoPath = `./videos/${Date.now()}-${reason}.webm`;
    // 录制前后 5 秒
  }
}
```

### 4. LLM 集成（可选）

**步骤生成（有 API key 时）：**

```typescript
class StepGenerator {
  async generateFromDescription(
    description: string,
    apiUrl: string,
    apiKey: string,
  ): Promise<Step[]> {
    const prompt = `将以下 bug 描述转换为可执行的浏览器自动化步骤：\n${description}`;
    // 调用 LLM API
    return parseStepsYAML(response);
  }
}
```

**根因分析（有 API key 时）：**

```typescript
class HypothesisGenerator {
  async generateHypothesis(evidence: EvidencePackage) {
    const prompt = `
分析以下 bug 证据，生成根因假设：

# 执行步骤
${evidence.steps}

# Console Logs
${evidence.logs.console}

# 错误信息
${evidence.logs.errors}

要求：
1. 分析可能的根因
2. 标注每个假设的置信度
3. 列出支持每个假设的证据
4. 标记不确定性
`;
    // 调用 LLM API
    return {
      content: hypothesis,
      generatedAt: new Date().toISOString(),
      model: "claude-3-opus",
      disclaimer: "此假设由 AI 生成，需要人工验证",
    };
  }
}
```

---

## MVP 功能定义

### 阶段 1：核心录制和执行（2-3 周）

**功能：**

- ✅ 基础 CLI 命令：`init`, `record`, `run`, `serve`
- ✅ 配置文件解析（JSON 格式）
- ✅ 浏览器录制功能：
  - 基础操作：click, fill, goto, scroll, hover
  - 自动生成标准化步骤
- ✅ 步骤执行引擎：
  - 支持迭代调整
  - 失败反馈机制
  - 手动干预模式
- ✅ 基础证据收集：
  - Console logs
  - Network logs
  - 截图

**输出：**

- 可运行的 CLI 工具
- 基础录制和执行能力
- JSON 格式的步骤文件

### 阶段 2：证据收集和分析（2-3 周）

**功能：**

- ✅ 完整证据收集：
  - Trace 录制
  - 视频录制（关键节点）
  - DOM 快照
- ✅ DOM Diff 分析：
  - 快照对比
  - 选择性深度分析
- ✅ Evidence Package 生成：
  - 标准化目录结构
  - manifest.json
- ✅ HTML 报告生成（基础模板）

**输出：**

- 完整的证据包
- 可视化的 HTML 报告

### 阶段 3：高级功能和插件系统（3-4 周）

**功能：**

- ✅ 插件系统：
  - 插件加载器
  - 插件接口定义
  - NPM 包加载
- ✅ 自然语言生成步骤（LLM 辅助）：
  - 有 API key 时启用
  - 无 API key 时降级到手动输入
- ✅ 根因假设生成：
  - LLM 分析（有 API key）
  - 规则引擎（无 API key）
- ✅ 本地分享服务器：
  - HTTP 服务器
  - 在线浏览报告
- ✅ 环境信息收集：
  - 浏览器信息
  - 系统、硬件信息

**输出：**

- 完整的 v1.0.0 版本
- 可扩展的插件系统
- 完善的文档

---

## HTML 报告设计

### 内容包含

- **执行摘要**：成功/失败状态、环境信息、耗时
- **步骤时间线**：可视化展示每个步骤的执行情况、截图、日志
- **证据详情**：
  - 视频播放器（嵌入视频片段）
  - Console logs 过滤器
  - Network requests 时间线
  - DOM diff 可视化对比（左右分屏）
- **根因假设**：LLM 生成的分析（或降级为客观证据汇总）
- **Trace 使用指南**：
  - 下载 trace 文件按钮
  - 清晰的使用说明："想要深度分析？下载 trace 文件后，访问 https://trace.playwright.dev/ 或运行 `npx playwright show-trace trace.zip` 进行完整回放"

### 分享方式

```bash
evidence serve ./evidence-pack-20260409-143522 --port 3000

# 输出：
✓ Evidence server running at http://localhost:3000
✓ Shareable link: http://localhost:3000/share/abc123
  (link expires in 24h, configurable)
```

---

## 风险点与失败模式分析

### A. 技术风险

| 风险点                  | 影响                         | 缓解措施                                       |
| ----------------------- | ---------------------------- | ---------------------------------------------- |
| Playwright 浏览器兼容性 | 某些网站可能检测自动化浏览器 | 提供浏览器指纹配置；支持 stealth 插件          |
| 选择器稳定性            | 网站结构变化导致选择器失效   | 多种选择器策略；自动选择最稳定的选择器         |
| 异步操作时机            | 页面动态加载导致元素未就绪   | 自动等待机制；用户可配置等待策略；手动干预模式 |
| 视频录制性能            | 长时间录制占用存储和性能     | 关键节点录制策略；压缩配置；可选择关闭         |
| LLM 生成步骤准确性      | 生成的步骤可能不准确         | 人工确认机制；迭代调整；降级到录制模式         |

### B. 用户体验风险

| 风险点   | 影响                       | 缓解措施                               |
| -------- | -------------------------- | -------------------------------------- |
| 学习曲线 | 用户需要学习配置和步骤格式 | 录制模式优先；交互式引导；详细文档     |
| 调试困难 | 步骤执行失败时难以定位问题 | 失败诊断报告；截图和日志；手动干预模式 |
| 配置复杂 | 配置文件过于复杂           | 合理默认值；配置模板；配置校验         |

### C. 失败模式分析

**1. 无法录制操作**

- **原因**：操作类型未支持、页面结构复杂
- **处理**：记录失败原因、提供手动干预模式、允许手动编辑步骤、支持扩展插件

**2. 步骤执行失败**

- **原因**：选择器失效、元素未加载、权限问题
- **处理**：失败反馈机制、交互式调整、手动干预模式、记录失败步骤并继续执行

**3. 证据收集不完整**

- **原因**：权限限制、网络问题、浏览器崩溃
- **处理**：多层证据收集、错误标记和日志记录、允许重新执行

**4. LLM 生成错误步骤**

- **原因**：描述不清、模型理解偏差
- **处理**：人工确认步骤、迭代调整机制、降级到录制模式、明确标记 AI 生成内容

**5. 系统崩溃或中断**

- **原因**：内存溢出、浏览器崩溃、用户中断
- **处理**：实时保存证据、断点续传、从中断点恢复

### D. Fail-Closed 保障

```json
{
  "status": "failed",
  "failedAtStep": 5,
  "reason": "Selector not found",
  "isReproducible": false,
  "evidence": {
    // 仍保存已收集的证据
  }
}
```

---

## 后续演进路线

### v1.1.0 - 增强分析能力（3-4 个月后）

- 智能选择器：自动选择最稳定的选择器策略
- 对比分析：对比正常流程和异常流程的差异
- 自动化断言：基于历史运行自动生成断言
- 批量执行：支持批量运行多个测试案例
- CI/CD 集成：GitHub Actions、GitLab CI 插件

### v1.2.0 - 团队协作（6 个月后）

- 云端存储：支持上传到云存储（S3、OSS）
- 团队共享：证据包分享和协作
- 权限管理：访问控制和审计日志
- Web Dashboard：Web 界面管理和浏览证据包
- 集成 Issue Tracker：自动关联 GitHub Issues、Jira

### v2.0.0 - 智能化平台（1 年后）

- AI 辅助调试：基于历史数据提供修复建议
- 自动修复验证：验证 bug 修复是否有效
- 回归测试：自动生成回归测试用例
- 性能监控：长期监控应用性能指标
- 跨浏览器测试：并行测试多个浏览器

### 插件生态扩展

**Q2 2026：**

- `@evidence/plugin-visual-regression`：视觉回归测试
- `@evidence/plugin-accessibility`：可访问性检查
- `@evidence/plugin-api-mock`：API Mock 功能

**Q3 2026：**

- `@evidence/plugin-auth`：自动登录和认证
- `@evidence/plugin-performance`：性能分析增强
- `@evidence/plugin-mobile`：移动端模拟和测试

**Q4 2026：**

- `@evidence/plugin-cross-browser`：跨浏览器并行测试
- `@evidence/plugin-lighthouse`：Lighthouse 集成
- `@evidence/plugin-test-runner`：测试框架集成（Jest、Vitest）

---

## API key 使用说明

### 无 API key 时

- ✅ **可正常使用**：
  - 录制模式
  - 手动编写步骤
  - 浏览器自动化执行
  - 证据收集（console、network、DOM、截图、视频、trace）
  - HTML 报告生成
  - 本地分享服务器
- ⚠️ **降级功能**：
  - 无法使用自然语言生成步骤（需手动编写或录制）
  - 根因假设降级为客观证据汇总（仅展示收集的证据，不做推测）

### 有 API key 时

- ✅ **完整功能**：
  - 自然语言生成步骤（LLM 辅助）
  - 根因假设生成（LLM 分析）
  - 更智能的错误诊断建议

### 配置方式

```json
// evidence.config.json
{
  "analysis": {
    "llm": {
      "enabled": true,
      "provider": "anthropic",
      "apiKeyEnv": "ANTHROPIC_API_KEY", // 从环境变量读取
      "model": "claude-3-opus"
    }
  }
}
```

```bash
# 设置环境变量
export ANTHROPIC_API_KEY=sk-ant-xxx

# 运行命令
evidence record --url https://example.com
```

---

## 总结

本设计文档定义了 Bug Evidence Generator v1.0.0 的完整系统架构、用户使用流程、技术选型和实现计划。系统遵循"可复现性 > 智能性"、"可靠性 > 自动化程度"、"开源可用性 > 功能完整性"的核心原则，采用插件化架构确保可扩展性，支持在无 API key 环境下完整运行核心功能。

下一步将基于此设计文档创建详细的实现计划。
