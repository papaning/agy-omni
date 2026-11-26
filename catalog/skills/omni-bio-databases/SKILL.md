---
name: omni-bio-databases
description: 查询 UniProt、PDB、AlphaFold、ClinVar、gnomAD、Ensembl、STRING 与 Reactome 等生物及基因组数据库。
---

# 生物与基因组数据库工作流

## 常用数据库定位
- **蛋白序列与功能注释**：**UniProt**（ID 映射、结构域、亚细胞定位）；结构域家族查 **InterPro**；蛋白互作网络查 **STRING**；信号通路富集查 **Reactome**。
- **3D 蛋白结构**：实验解析结构查 **PDB**（`.cif`/`.pdb`）；预测结构与 pLDDT 置信度查 **AlphaFold DB**（需 UniProt ID）。
- **基因与变异评估**：ID 转换与 VEP 效应预测查 **Ensembl**；人群等位基因频率与约束指标（pLI/LOEUF）查 **gnomAD**；临床致病性分类查 **ClinVar**；组织表达与 eQTL 查 **GTEx**。
