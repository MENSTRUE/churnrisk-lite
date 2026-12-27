# Model Card — ChurnRisk Lite (`mlp_pytorch` ONNX)

* **Intended Use:** Assist Customer Success teams in prioritizing at-risk subscribers for proactive retention outreach.
* **Out-of-Scope Use:** Automated account termination, discriminatory pricing, or causal guarantees on retention offers.
* **Architecture:** PyTorch MLP (`45 -> 64 -> 32 -> 2`, BatchNorm + SiLU + Dropout), exported to `models/churn_risk_lite.onnx` (`IR=10`, `Opset=17`).
* **Held-Out Test (`n = 1,051`):** ROC-AUC `0.8397` (95% CI `0.8141–0.8657`), PR-AUC `0.6311`, F1 `0.6278` at threshold `0.62`.
