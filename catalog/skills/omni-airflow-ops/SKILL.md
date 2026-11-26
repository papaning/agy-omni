---
name: omni-airflow-ops
description: Cloud Composer / Apache Airflow DAG 编写、Airflow 2 到 3 迁移检查以及失败任务的根因分析 (RCA)。
---

# Airflow / Cloud Composer 运维指南

## DAG 编写最佳实践
- 保持 DAG 文件顶层代码轻量：禁止在模块顶层发起外部 API 或数据库查询，重操作放入 Operator `execute` 或 `@task` 内部。
- 明确设置 `retries`、`retry_delay`、`execution_timeout` 与幂等性（基于 `logical_date` / `ds` 分区覆盖写入）。
- 版本迁移（Airflow 2.x -> 2.11 / 3.x）时扫描已废弃的 Provider 导入路径、`execution_date` 引用与旧版参数。

## 故障根因分析（RCA）流程
1. 收集失败 Task 实例日志、调度器（Scheduler）事件与资源（CPU/Memory/Pod OOMKilled）指标。
2. 定位直接异常堆栈与上游数据/依赖触发条件。
3. 输出包含“故障现象、直接原因、根本原因、临时止损与长期修复”的结构化 RCA 报告。
