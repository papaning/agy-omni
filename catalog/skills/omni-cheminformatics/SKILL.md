---
name: omni-cheminformatics
description: 化学信息学与分子设计：RDKit 理化性质与 PAINS 过滤、PubChem/ChEMBL 检索、3D 构象生成与 QSAR 建模。
---

# 化学信息学与分子设计指南

## 核心流程
1. **结构与活性检索**：通过 **PubChem**（名称/CID/SMILES）与 **ChEMBL**（靶点、IC50/Ki 生物活性、已批准药物）获取标准化分子数据。
2. **RDKit 性质与成药性过滤**：计算 MW、cLogP、TPSA、HBD/HBA、SA Score、CNS MPO，并执行 PAINS / Brenk 结构警报筛查与 pH 7.4 电离态标准化。
3. **3D 物理与构象**：使用 ETKDGv3 生成 3D 构象系综，评估配体张力能或对接准备。
4. **SAR / QSAR 建模**：小样本系列采用正则化回归 + 嵌套交叉验证 + 骨架划分（Scaffold Split），结合匹配分子对（MMPA）分析活性悬崖。
