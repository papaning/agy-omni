---
name: omni-flutter-testing
description: Dart 单元测试、Flutter WidgetTester 组件测试、Mockito Mock 生成、dart analyze 与 Dart 3 模式匹配。
---

# Dart 与 Flutter 测试及代码规范

## 测试金字塔实操
1. **单元测试 (`package:test`)**：覆盖纯业务逻辑、Repository 与边界异常；复杂外部依赖使用 `mockito` + `build_runner` 生成 Mock。
2. **组件测试 (`WidgetTester`)**：使用 `pumpWidget`、`find.byType`/`find.text`、`tap`/`enterText` + `pumpAndSettle` 验证 UI 渲染与交互状态。
3. **集成测试 (`integration_test`)**：覆盖端到端关键用户路径。

## 静态分析与 Dart 3 现代语法
- 每次提交前运行 `dart analyze` 与 `dart fix --apply` 清理警告。
- 优先使用 Dart 3 `switch` 表达式、`sealed class` 穷尽检查与 Record/Map 解构替代冗长的 `if-else` 链。
- 跨平台文件路径统一使用 `package:path`（如 `p.join`），禁止硬编码 `/` 或 `\` 拼接。
