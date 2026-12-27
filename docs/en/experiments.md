# Experiment Design & Champion Selection

Five models/baselines were evaluated on **Validation (`n = 1,050`)** locked on highest **ROC-AUC** (tie-breaker: `pr_auc`):

| Model | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`mlp_pytorch`** | **0.8526** | **0.6857** | **0.6533** | 0.6094 | 0.7040 | **0.62** |
| `rf_classifier` | 0.8510 | 0.6777 | 0.6472 | 0.5888 | 0.7184 | 0.52 |
| `logreg_balanced` | 0.8495 | 0.6769 | 0.6442 | 0.5600 | 0.7581 | 0.56 |
| `gb_classifier` | 0.8463 | 0.6741 | 0.6352 | 0.5627 | 0.7292 | 0.32 |
| `baseline_majority` | 0.5000 | 0.2638 | 0.0000 | 0.0000 | 0.0000 | 0.50 |
