---
name: omni-gemini-api
description: 使用官方 google-genai SDK 或 gemini-api CLI 进行文本、多模态、结构化输出、Live API 实时流与媒体生成。
---

# Gemini API 全栈开发指南

## SDK 选型与规范
- **Python**：使用新版 `google-genai`（`from google import genai`），切勿使用已废弃的旧版 `google-generativeai`。
- **TypeScript / JS**：使用 `@google/genai`（`new GoogleGenAI({ apiKey })`）。

## 常用能力模式
1. **结构化输出**：通过 `response_mime_type: "application/json"` 与 `response_schema` 强制返回符合 Schema 的 JSON。
2. **多模态与媒体生成**：支持图片/音视频理解、图像生成、TTS 语音合成与视频生成。
3. **Live API 实时双向流**：基于 WebSocket 实现低延迟音频/视频/文本双向流式交互，支持 VAD（语音活动检测）与异步函数调用。
4. **CLI 快速调用**：终端批处理媒体分析、转录或文本生成可直接使用 `gemini-api` CLI。
