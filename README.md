# AGY Omni Studio (`agy-omni`)

一个**全新、独立、模块化、可发布到 GitHub** 的 Google Antigravity 全能整合插件。

它解决了传统“多插件堆砌导致上下文预算溢出、技能截断、管理混乱”的痛点，通过内置的 **MCP App 交互式控制面板**，让你随时按需勾选需要的功能模块、规则与场景预设，并支持检测和一键禁用冗余旧插件。

---

## 核心特性

- **7 大领域模块，18 个精简聚合技能**：
  1. **核心效率与上下文工程**：`omni-context-engineering`、`omni-multi-agent`
  2. **现代 Web 与全栈调试**：`omni-modern-web`、`omni-devtools-debug`、`omni-firebase-stack`
  3. **移动端开发**：`omni-flutter-arch`、`omni-flutter-testing`、`omni-android-cli`
  4. **AI 与 Agent 开发**：`omni-gemini-api`、`omni-antigravity-sdk`
  5. **数据工程与云原生**：`omni-bigquery-elt`、`omni-ml-analytics`、`omni-airflow-ops`
  6. **科研文献与生信化学**：`omni-literature-search`、`omni-bio-databases`、`omni-cheminformatics`
  7. **创意内容与交互视觉**：`omni-carousel-design`、`omni-generative-ui`
- **3 条可独立开关的全局规则**：简体中文交互规范、高效批处理与上下文卫生规范、科研 3D 可视化优先。
- **6 种一键场景预设**：极简核心 / 全栈 Web / 移动开发 / 数据与 AI / 科研生信 / 全能模式。
- **可视化 MCP App 控制面板**：支持从 Antigravity 左侧边栏、右侧 `+` 面板或对话中直接打开，实时估算 Token 开销。
- **旧插件冲突检测与一键禁用**：自动扫描 `~/.gemini/config/plugins`，标记已被当前模块覆盖的旧插件并支持安全禁用。

---

## 快速安装与使用

### 1. 克隆并构建
```bash
git clone https://github.com/agy-community/agy-omni.git
cd agy-omni
npm install
npm run build:ui
```

### 2. 挂载到 Antigravity
将本仓库软链接（或复制）到 `~/.gemini/config/plugins/agy-omni`：
```bash
ln -s "$(pwd)" ~/.gemini/config/plugins/agy-omni
```

### 3. 打开控制面板
- 在 Antigravity 对话中输入：**“打开 AGY Omni 模块控制面板”**
- 或在左侧边栏 / 右侧面板 `+` 菜单中选择 **AGY Omni 控制台**。

---

## 目录结构

```text
agy-omni/
├── plugin.json           # 插件清单
├── mcp_config.json       # MCP Server 启动配置
├── registry/
│   └── modules.json      # 模块、技能、规则与预设注册表
├── catalog/              # 全量技能与规则源库（未激活前不占上下文）
│   ├── rules/
│   └── skills/
├── src/
│   ├── manager.mjs       # 模块同步、预算估算与旧插件管理引擎
│   └── server.mjs        # MCP Server & MCP App 入口
├── ui/
│   ├── panel.js          # 交互式控制台前端
│   └── dist/panel.html   # esbuild 单文件自包含构建产物
├── scripts/
│   └── build-ui.mjs      # UI 单文件打包脚本
└── test/
    └── manager.test.mjs  # 自动化单元测试
```

## License

MIT
