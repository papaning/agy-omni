---
name: omni-modern-web
description: 现代 Web 前端架构最佳实践、Core Web Vitals 指标诊断与 LCP 加载性能优化。
---

# 现代 Web 与 LCP 性能优化

## 现代 Web 开发基线
- 优先使用语义化 HTML、原生 CSS 现代特性（Grid/Flexbox、Container Queries、CSS 变量）与严格 TypeScript 类型。
- 首屏关键路径保持轻量，非关键交互组件按需懒加载（Dynamic Import）。

## LCP（Largest Contentful Paint）优化四步法
1. **识别 LCP 元素**：通过性能面板确认最大内容元素是首屏图片、SVG 还是大段文本块。
2. **消除资源发现延迟**：首屏 Hero 图片禁止 `loading="lazy"`，并在 `<head>` 添加 `fetchpriority="high"` 或 `<link rel="preload">`。
3. **压缩请求链**：减少阻塞渲染的同步 CSS/JS，内联关键 CSS，使用现代图片格式（WebP/AVIF）并指定明确宽高防止 CLS。
4. **优化 TTFB**：检查服务端缓存头、CDN 命中率与边缘渲染策略。
