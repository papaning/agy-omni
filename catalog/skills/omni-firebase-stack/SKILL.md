---
name: omni-firebase-stack
description: Firebase 全栈开发：Authentication、Hosting/App Hosting 部署、Data Connect 与 Firestore 安全规则审计。
---

# Firebase 全栈与安全规则指南

## 核心工作流
- **项目初始化与切换**：使用 `firebase use` 确认当前目标项目，避免误操作生产环境。
- **静态站点 vs SSR**：纯静态/SPA 使用 classic Hosting（`firebase.json` `hosting`）；Next.js / Angular SSR 应用使用 Firebase App Hosting（`apphosting.yaml`）。
- **身份认证**：前端集成 Firebase Auth 后，所有后端与数据库访问必须校验 `request.auth != null` 及细粒度权限。

## Firestore 安全规则审计清单
1. **禁止默认放行**：严禁出现 `allow read, write: if true;`。
2. **Create vs Update 分离校验**：`create` 校验必填字段与初始状态（如 `request.resource.data.ownerId == request.auth.uid`）；`update` 校验不可变字段未被篡改（`affectedKeys().hasOnly(...)`）。
3. **防越权与防滥用**：校验字段类型、字符串长度与数组大小限制，防止特权字段（如 `role`、`isAdmin`）被客户端写入。
