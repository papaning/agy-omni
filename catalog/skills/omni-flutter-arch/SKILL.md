---
name: omni-flutter-arch
description: Flutter 推荐分层架构 (UI/Logic/Data)、响应式布局、go_router 声明式路由与国际化配置。
---

# Flutter 架构与界面开发指南

## 推荐分层架构
- **UI 层**：仅负责渲染状态与派发用户事件，避免在 `Widget` 中直接写网络请求或复杂业务计算。
- **Logic / State 层**：使用 `ChangeNotifier`、`Riverpod` 或 `Bloc` 管理状态转换并向 UI 暴露不可变视图状态。
- **Data 层**：Repository 封装本地缓存与远端 API/HTTP 数据源，统一异常处理与模型序列化（`fromJson` / `toJson`）。

## 响应式布局与路由
- 使用 `LayoutBuilder`、`MediaQuery.sizeOf(context)` 与自适应断点（Compact / Medium / Expanded）适配手机、平板与桌面端。
- 多端深链与 Web URL 历史同步统一使用 `MaterialApp.router` + `go_router`。
- 国际化使用 `flutter_localizations` + `intl` + `l10n.yaml` 生成强类型文案。
