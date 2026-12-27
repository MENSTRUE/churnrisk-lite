# Desain Eksperimen & Pemilihan Champion

Lima model/baseline dibandingkan pada split **Validation (`n = 1.050`)** dengan penguncian **ROC-AUC tertinggi** (tie-breaker: `pr_auc`):

| Model | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`mlp_pytorch`** | **0.8526** | **0.6857** | **0.6533** | 0.6094 | 0.7040 | **0.62** |
| `rf_classifier` | 0.8510 | 0.6777 | 0.6472 | 0.5888 | 0.7184 | 0.52 |
| `logreg_balanced` | 0.8495 | 0.6769 | 0.6442 | 0.5600 | 0.7581 | 0.56 |
| `gb_classifier` | 0.8463 | 0.6741 | 0.6352 | 0.5627 | 0.7292 | 0.32 |
| `baseline_majority` | 0.5000 | 0.2638 | 0.0000 | 0.0000 | 0.0000 | 0.50 |

**Alasan Pemilihan:** `mlp_pytorch` mencapai ROC-AUC, PR-AUC, dan F1 tertinggi pada validasi, dengan ekspor ONNX CPU berparitas `1.19e-7` dan latensi `0.0274 ms`.
