---
name: omni-literature-search
description: 跨库科研文献与临床试验检索：PubMed、arXiv、bioRxiv/medRxiv、Europe PMC、OpenAlex 与 ClinicalTrials.gov。
---

# 跨库科研文献检索指南

## 数据库路由策略
- **生物医学与临床摘要**：优先 **PubMed**（E-utilities）与 **Europe PMC**（支持开放获取全文 XML/纯文本与引文网络）。
- **预印本**：计算机/物理/数学/AI 查 **arXiv**；生命科学与医学预印本查 **bioRxiv / medRxiv**（注意按窄时间窗口 1-4 周 + 分类检索避免超时）。
- **学术计量与作者/机构画像**：查 **OpenAlex**（引用数、h-index、DOI 解析、资助机构）。
- **临床试验**：查 **ClinicalTrials.gov APIv2**（按 NCT ID、适应症、药物、阶段、招募状态与入排标准检索）。
