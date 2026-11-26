---
name: omni-android-cli
description: 使用 android CLI 管理 Android SDK、AVD 模拟器、屏幕交互检查与 Jetpack Compose 预览渲染。
---

# Android CLI 与设备调试指南

## 核心命令工作流
- **项目与构建**：使用 `android` CLI 创建或检查 Android 项目配置，确保 Gradle 与 SDK 组件版本匹配。
- **设备与模拟器 (AVD)**：通过 `adb devices` 与 Device Hub 列出、启动或管理虚拟/物理设备；使用 `android layout` 与 `android screen` 检查当前界面层级与截图。
- **Compose 预览**：修改 `@Preview` 组件后，使用 `android preview render` 重新渲染以确认 UI 变更符合预期。
