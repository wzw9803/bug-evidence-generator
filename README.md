# Bug Evidence Generator（Doing）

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

- [系统设计文档](./docs/superpowers/specs/2026-04-09-bug-evidence-generator-design.md)
- [阶段 1 实现计划](./docs/superpowers/plans/2026-04-09-bug-evidence-generator-phase1.md)

## 开发

```bash
npm run dev        # 开发模式
npm test           # 运行测试
npm run build      # 构建
```

## License

MIT
