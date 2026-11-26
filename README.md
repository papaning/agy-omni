# AGY Omni Studio (`agy-omni`)

一个**全新、独立、模块化、可开箱即用**的 Google Antigravity 全能整合插件。

它通过**按需激活引擎 + 原生交互式 MCP App 控制面板**，将原本分散在 20+ 插件中的 150+ 冗余技能去重、重构为 **8 大领域模块（20 个高密度聚合技能）** 与 **3 条可独立开关的全局规则**，彻底解决多插件堆砌导致的上下文预算溢出、技能被截断与维护混乱问题。

---

## 为什么需要 AGY Omni？

| 痛点 | 传统多插件方式 | AGY Omni 方案 |
| :--- | :--- | :--- |
| **上下文预算溢出** | 150+ 技能描述全量注入，触发系统截断 | **按需软链接/同步**，未勾选模块零上下文占用 |
| **功能分散难管理** | 需要逐个编辑 `config.json` 或在列表翻找 | **内置 MCP App 可视化控制台**，支持搜索、预设、实时 Token 估算 |
| **旧插件冲突** | 启用新插件后旧插件仍常驻内存与上下文 | **自动扫描本地旧插件**，标记覆盖关系并支持一键禁用/恢复 |

---

## 系统架构

```mermaid
flowchart LR
  UI["MCP App 控制面板 (panel.html)"] -->|app.callServerTool| MCP["MCP Server (server.mjs)"]
  MCP --> Engine["OmniManager 引擎 (manager.mjs)"]
  Engine -->|读取| Reg["模块注册表 (registry/modules.json)"]
  Engine -->|持久化| State["状态文件 (.data/state.json)"]
  Engine -->|动态同步激活| Active["skills/ & rules/AGENTS.md"]
  Engine -->|扫描与安全开关| Legacy["~/.gemini/config/config.json"]
```

---

## 完整功能矩阵

### 1. 八大领域模块（20 个聚合技能）

| 模块 | 包含技能 (`id`) | 核心能力覆盖 | 可替代旧插件 |
| :--- | :--- | :--- | :--- |
| **核心效率与上下文工程** | `omni-context-engineering`<br>`omni-multi-agent` | 长会话压缩、分层规则配置、多智能体分工、端到端性能剖析 | `agentic-awesome-skills` |
| **现代 Web 与全栈调试** | `omni-modern-web`<br>`omni-devtools-debug`<br>`omni-firebase-stack` | 现代前端架构、LCP 优化、DevTools 内存泄漏/Cookie/a11y 排障、Firebase Auth/Hosting/Firestore 规则审计 | `modern-web-guidance-plugin`<br>`chrome-devtools-plugin`<br>`firebase` |
| **移动端开发** | `omni-flutter-arch`<br>`omni-flutter-testing`<br>`omni-android-cli` | Flutter 分层架构、响应式布局、`go_router`、Dart 3 测试与模式匹配、`android` CLI & Compose 预览 | `flutter`<br>`android-cli-plugin` |
| **AI 与 Agent 开发** | `omni-gemini-api`<br>`omni-antigravity-sdk` | `google-genai` / `@google/genai`、Live API 实时流、结构化输出、Antigravity SDK 与 MCP App 开发 | `gemini-api`<br>`google-antigravity-sdk` |
| **数据工程与云原生** | `omni-bigquery-elt`<br>`omni-ml-analytics`<br>`omni-airflow-ops` | BigQuery SQL/BigFrames、Dataform/dbt、Schema 映射、ML 建模评估、Airflow DAG 与 RCA 排障 | `data-agent-kit-plugin` |
| **科研文献与生信化学** | `omni-literature-search`<br>`omni-bio-databases`<br>`omni-cheminformatics` | PubMed/arXiv/bioRxiv/OpenAlex/ClinicalTrials、UniProt/PDB/AlphaFold/ClinVar/gnomAD、RDKit/ChEMBL/QSAR | `scientific-literature`<br>`structural-biology`<br>`genomics`<br>`chemistry` |
| **创意内容与交互视觉** | `omni-carousel-design`<br>`omni-generative-ui` | `1440x1920` 社交媒体图文轮播设计、自包含交互式 HTML/SVG 组件 | `cy-carousel-plugin` |
| **Google AI 会员工具箱** | `omni-google-ai-media`<br>`omni-google-cloud-cli` | `gflow-cli` (Veo/Omni/生图)、`notebooklm-py` 播客/脑图、`gemini-cli`、`google-colab-cli` (A100)、`jules` 异步编程 | - |

### 2. 三条可独立开关的全局规则

- `chinese-interaction`：强制简体中文回复与工程注释，保留品牌名、代码关键字与标准技术缩写英文原样。
- `performance-hygiene`：先定位后按范围读取、并行批处理、避免大图导致上下文缓存失效。
- `science-viz-priority`：科研 3D 结构可视化优先调用交互式 Sidecar 查看器。

### 3. 六种一键场景预设

| 预设 ID | 名称 | 适用场景 |
| :--- | :--- | :--- |
| `minimal` | **极简核心** | 日常通用开发，仅开启核心效率与中文/性能规则（上下文开销最低） |
| `fullstack` | **全栈 Web** | 前端、Node/TS、Chrome DevTools 排障、Firebase 与 AI 集成 |
| `mobile` | **移动开发** | Flutter / Dart 3 与 Android 跨端应用开发 |
| `data-ai` | **数据与 AI** | BigQuery、dbt/Dataform、ML 分析、Airflow 与 Gemini/Agent 开发 |
| `research` | **科研生信** | 文献检索、生物/基因组数据库、RDKit 化学信息学与 3D 可视化 |
| `all` | **全能模式** | 开启全部 8 大模块 20 项技能与 3 条规则 |

### 4. MCP 工具列表

- `open_control_panel`：打开可视化控制面板（支持对话内联、右侧面板 `aux_pane` 与左侧边栏 `global` 入口）。
- `apply_preset`：通过对话或面板一键切换场景预设。
- `app_save_selection`（面板专用）：保存自定义勾选的技能与规则并同步目录。
- `app_toggle_legacy_plugin`（面板专用）：在 `~/.gemini/config/config.json` 中启用或禁用指定旧插件。
- `app_disable_replaced_legacy`（面板专用）：一键禁用所有已被当前已选模块覆盖的旧插件。

---

## 安装与使用

### 1. 克隆并构建
```bash
git clone https://github.com/papaning/agy-omni.git
cd agy-omni
npm install
npm run build:ui
```

### 2. 挂载到 Antigravity
```bash
ln -s "$(pwd)" ~/.gemini/config/plugins/agy-omni
```

### 3. 运行测试
```bash
npm test
```

### 4. 打开控制面板
- 在 Antigravity 对话中输入：**“打开 AGY Omni 模块控制面板”**
- 或在左侧边栏 / 右侧辅助面板 `+` 菜单中选择 **AGY Omni 控制台**。

---

## 目录结构

```text
agy-omni/
├── plugin.json           # Antigravity 插件清单
├── mcp_config.json       # MCP Server 启动配置
├── registry/
│   └── modules.json      # 模块、技能、规则、预设与旧插件映射表
├── catalog/              # 全量技能与规则源库（未激活时不占上下文）
│   ├── rules/
│   └── skills/
├── src/
│   ├── manager.mjs       # 模块同步、Token 估算与旧插件管理引擎
│   └── server.mjs        # MCP Server & MCP App 入口
├── ui/
│   ├── panel.js          # 交互式控制台前端逻辑
│   └── dist/panel.html   # esbuild 单文件自包含构建产物
├── scripts/
│   └── build-ui.mjs      # 单文件 UI 打包脚本
└── test/
    └── manager.test.mjs  # 单元测试与 MCP 协议端到端测试
```

## License

MIT
