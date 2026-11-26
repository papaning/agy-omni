---
name: omni-devtools-debug
description: 使用 Chrome DevTools 排查内存泄漏、Cookie/Auth 会话异常以及网页无障碍 (a11y) 审计。
---

# Chrome DevTools 深度排障指南

## 1. 内存泄漏排查
- 在操作前后分别拍摄 Heap Snapshot，切换至 **Comparison** 视图按 `# Delta` 和 `Size Delta` 降序排查未释放对象。
- 重点检查：未清理的 `addEventListener`、`setInterval`、全局 Map/Cache、以及脱离 DOM 树但仍被闭包引用的 Detached DOM 节点。

## 2. Cookie 与认证排障
- 针对 401/403 或登录重定向死循环，检查响应头 `Set-Cookie` 与请求头 `Cookie`：
  - 跨站请求需 `SameSite=None; Secure`（必须 HTTPS）。
  - 核对 `Domain`、`Path`、`HttpOnly` 与过期时间是否被客户端拦截。

## 3. 无障碍（a11y）审计
- 确保所有交互控件支持键盘 `Tab` 聚焦与 `Enter`/`Space` 触发，焦点轮廓清晰可见。
- 图片提供有意义的 `alt`，图标按钮提供 `aria-label`，文本对比度满足 WCAG AA（常规文本 ≥ 4.5:1）。
