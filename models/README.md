# Models Registry — Day 74 ChurnRisk Lite

Direktori ini menyimpan artefak model terverifikasi hasil eksekusi Kaggle (`notebooks/day74_churnrisk_lite.ipynb`).

| File | Deskripsi | Peran di Produksi Lokal |
| :--- | :--- | :--- |
| `churn_risk_lite.onnx` | Champion `mlp_pytorch` (`IR=10`, `Opset=17`, input `customer_features` `[batch, 45]`, output `logits` `[batch, 2]`) | **Aktif (ONNX Runtime CPU)** |
| `preprocessor.joblib` | `ColumnTransformer` (`StandardScaler` + `OneHotEncoder`, train-only) + daftar fitur & `optimal_threshold = 0.62` | **Aktif (Preprocessing)** |
| `sample_customers.json` | 6 profil pelanggan sampel untuk demo Studio | **Aktif (Demo Samples)** |
| `model_metadata.json` | Metadata champion, metrik test, top-10 fitur, dan validasi ONNX | **Aktif (Metadata)** |
| `mlp_pytorch.pt` | State dict PyTorch MLP champion | Arsip eksperimen |
| `rf_classifier.joblib` | Checkpoint pembanding Random Forest | Arsip eksperimen |
| `logreg_balanced.joblib` | Checkpoint pembanding Logistic Regression | Arsip eksperimen |
| `gb_classifier.joblib` | Checkpoint pembanding Gradient Boosting | Arsip eksperimen |

## Verifikasi Integritas (SHA-256)
Seluruh checksum SHA-256 tercatat pada [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json) (`24/24` terverifikasi). Inferensi tanpa training ulang dijalankan melalui `backend/` atau `scripts/score_churn.py`.
