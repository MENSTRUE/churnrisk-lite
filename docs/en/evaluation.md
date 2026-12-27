# Held-Out Test Evaluation & Error Analysis

* **Test Set:** `1,051` unique customers (`774` retained / `277` churn_risk).
* **Metrics:** ROC-AUC `0.8397` (95% CI `0.8141–0.8657`), PR-AUC `0.6311`, F1 `0.6278`.
* **Per-Class:** `retained` (F1 `0.8450`) and `churn_risk` (Precision `0.5689`, Recall `0.7004`, F1 `0.6278`).
* **ONNX CPU Parity:** `max_abs_diff = 1.19e-7`, median CPU latency **`0.0274 ms`**.
