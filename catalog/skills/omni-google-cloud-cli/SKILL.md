---
name: omni-google-cloud-cli
description: 使用 gemini-cli、google-colab-cli (A100/TPU 临时算力) 与 Jules CLI 扩展调用 Google AI 会员终端与云端代理额度。
---

# Gemini CLI、Colab GPU 与 Jules 异步编程指南

## 1. `gemini-cli`（终端配额开发）
- **仓库**：`https://github.com/google-gemini/gemini-cli`
- **定位**：直接登录 Google 账号使用会员自带的高频终端配额，适合在本地读取大仓库、重构代码与执行自动化脚本。

## 2. `google-colab-cli`（按需拉起 Colab A100/TPU）
- **仓库**：`https://github.com/googlecolab/google-colab-cli`
- **安装**：
  ```bash
  uv tool install google-colab-cli   # 或 pip install google-colab-cli
  ```
- **无浏览器跑批工作流**：
  - 使用 `colab run` 临时拉起云端 CPU / T4 / L4 / A100 / H100 / TPU 运行本地 Python 脚本或 `.ipynb`，拉回输出文件后自动销毁实例，节省计算单元。

## 3. `jules`（Gemini CLI 异步编程扩展）
- **仓库**：`https://github.com/gemini-cli-extensions/jules`
- **定位**：将耗时较长的修 Bug、批量处理 GitHub Issue、补全单元测试与提交 PR 任务委派给云端异步 VM 代理在后台执行。
