# Evaluasi Held-Out Test & Error Analysis

* **Test Set:** `1.051` pelanggan unik (`774` bertahan / `277` churn).
* **Metrik Agregat:** ROC-AUC `0.8397` (95% CI `0.8141–0.8657`), PR-AUC `0.6311`, F1 `0.6278`.
* **Per-Kelas:** `retained` (Precision `88.31%`, Recall `81.01%`, F1 `84.50%`) dan `churn_risk` (Precision `56.89%`, Recall `70.04%`, F1 `62.78%`).
* **Error Analysis (`reports/test_errors_top.csv`):** *False positive* terbesar berasal dari pelanggan kontrak bulanan berbiaya tinggi yang secara historis tetap bertahan.
* **ONNX CPU Parity:** `max_abs_diff = 1.19e-7`, median latensi **`0.0274 ms`**.
