---
name: omni-bigquery-elt
description: BigQuery SQL 优化、BigFrames Python 数据处理、Dataform SQLX 与 dbt 管道开发及 Schema 映射。
---

# BigQuery 与 ELT 数据管道指南

## 技术选型
- **Python 数据分析 / ML**：默认使用 BigQuery DataFrames (`bigframes`)，兼顾 Pandas API 体验与 BigQuery 分布式算力。
- **SQLX 声明式管道**：使用 Dataform（`config { type: "table" | "incremental" }`、`ref()`、`assertions`）管理依赖与数据质量断言。
- **dbt on BigQuery**：遵循 `staging -> intermediate -> marts` 分层，大表启用分区（`partition_by`）与聚簇（`cluster_by`）控制扫描成本。

## Schema 映射与数据清洗
- 多表（>3 张表）集成前先输出 Mapping Manifesto（源表、目标表、字段类型转换、空值/去重策略、主键约束）。
- 执行 `bq` / `gcloud` 变更命令时确保遵循资源归属标签规范。
