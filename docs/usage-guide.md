# Bug Evidence Generator 使用指南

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

#### 2. 录制操作

```bash
../dist/cli/index.js record --url https://example.com --output ./evidence-packages
```

录制流程：
1. 浏览器自动打开目标 URL
2. 执行你的操作
3. 按 Ctrl+C 结束录制
4. 自动生成证据包

#### 3. 执行步骤文件

创建 `bug-steps.yaml`:

```yaml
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

执行：

```bash
../dist/cli/index.js run --steps bug-steps.yaml --url https://example.com --output ./evidence-packages
```

#### 4. 分享证据

```bash
../dist/cli/index.js serve --path ./evidence-packages/evidence-pack-xxx --port 3000
```

访问 http://localhost:3000 查看 HTML 报告。

## 支持的操作

| 动作 | 必需参数 | 可选参数 | 说明 |
|------|---------|---------|------|
| `goto` | `url` | `timeout` | 导航到 URL |
| `click` | `selector` | `waitFor`, `timeout` | 点击元素 |
| `fill` | `selector`, `value` | `timeout` | 填写输入框 |
| `scroll` | - | `selector`, `x`, `y` | 滚动页面 |
| `hover` | `selector` | - | 悬停元素 |
| `screenshot` | - | - | 截图 |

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

## 高级配置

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
    "actions": ["click", "fill", "goto"],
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

## 开发

```bash
npm run dev        # 开发模式
npm test           # 运行测试
npm run build      # 构建
```

## License

MIT
