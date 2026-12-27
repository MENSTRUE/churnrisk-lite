# Notebooks — Day 74 ChurnRisk Lite

* **`day74_churnrisk_lite.ipynb`**: Notebook eksperimen lengkap yang dijalankan di Kaggle (Python 3.13.16, PyTorch 2.11.0+cu130, `SEED=42`).
* **Alur Eksekusi:**
  1. Audit 4 file dataset (`ibm_telco_customer_churn.csv`, `bank_customer_churn_10k.csv`, `openml_telecom_churn_40701.csv`, `uci_iranian_telecom_churn.csv`).
  2. Pembersihan `TotalCharges`, deduplikasi MD5 penuh (`7.003` pelanggan unik), dan *stratified split* 70/15/15 (`0` overlap).
  3. Preprocessing `ColumnTransformer` train-only (`45` fitur) & perbandingan 5 model/baseline pada `val`, penguncian champion `mlp_pytorch` (`thr = 0.62`).
  4. Evaluasi held-out test (`n=1.051`, ROC-AUC `0.8397`, PR-AUC `0.6311`, F1 `0.6278`), ekspor ONNX CPU (`0.0274 ms`), dan pembuatan `day74_churnrisk_lite_artifacts.zip`.
