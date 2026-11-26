---
name: omni-antigravity-sdk
description: 使用 Google Antigravity SDK 编排自主智能体、多智能体协作以及开发自定义插件与 MCP App。
---

# Antigravity SDK 与插件开发指南

## 插件标准目录结构
- `plugin.json`：清单文件（`name`, `displayName`, `version`, `description`, `logo`）。
- `mcp_config.json`：声明 MCP Server，支持 `${PLUGIN_ROOT}` 与 `${PLUGIN_DATA}` 变量。
- `rules/AGENTS.md`：插件激活时自动注入的规则文件。
- `skills/<skill-name>/SKILL.md`：按需加载的技能文档。
- `hooks.json`：生命周期钩子配置（必须位于插件根目录）。

## MCP App 交互面板规范
- UI 资源声明为 `ui://...` 且 MIME 为 `text/html;profile=mcp-app`，必须是单文件自包含 HTML（内联 JS/CSS）。
- 通过 `com.google.antigravity/ui.entrypoints` 注册 `aux_pane`（右侧面板 `+` 菜单）与 `global`（左侧边栏）入口。
- 前端通过 `@modelcontextprotocol/ext-apps` 的 `App` 类与宿主通信，并响应 `onhostcontextchanged` 适配明暗主题变量。
