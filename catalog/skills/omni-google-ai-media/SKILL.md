---
name: omni-google-ai-media
description: 通过 gflow-cli (Flow/Veo/Omni/Nano Banana) 与 notebooklm-py 自动化生成音视频、图像、播客与思维导图。
---

# Flow 影音与 NotebookLM 自动化工作流

## 1. `gflow-cli`（Google Flow 视频与生图）
- **仓库**：`https://github.com/ffroliva/gflow-cli`
- **安装与接入 MCP**：
  ```bash
  uv tool install gflow-cli   # 或 pip install -U gflow-cli
  gflow mcp setup            # 注册 MCP 服务（提供 gflow_generate_image / gflow_generate_video）
  ```
- **典型用法**：
  - 使用 Google AI Pro/Ultra 每月 Flow 积分驱动 Veo / Omni 生成视频与 Nano Banana 生图并直接落盘。
  - 支持 `--tool creative-director` 将简单提示词扩展为专业分镜脚本后再生成。

## 2. `notebooklm-py`（NotebookLM Plus 批量知识提炼）
- **仓库**：`https://github.com/teng-lin/notebooklm-py`
- **核心能力**：
  - 批量导入本地 PDF、网页 URL 或 YouTube 链接至 NotebookLM 笔记本。
  - 命令行一键生成**音频播客（Audio Overviews）**、**思维导图（Mind Maps）**、**学习卡片（Flashcards）**与**幻灯片提纲**。
- **使用原则**：首次使用需完成对应工具的本地 Google 账号会话认证；大批量文献先分主题建本再生成产物。
