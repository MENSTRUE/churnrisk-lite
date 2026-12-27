# Model Card — ChurnRisk Lite (`mlp_pytorch` ONNX)

* **Intended Use:** Membantu tim *Customer Success* memprioritaskan pelanggan berlangganan berisiko *churn* untuk intervensi retensi proaktif.
* **Out-of-Scope Use:** Penghentian layanan otomatis, penentuan harga diskriminatif, atau klaim kausalitas mutlak atas promo retensi.
* **Arsitektur:** PyTorch MLP (`45 -> 64 -> 32 -> 2`, BatchNorm1d + SiLU + Dropout), diekspor ke `models/churn_risk_lite.onnx` (`IR=10`, `Opset=17`).
* **Performa Held-Out Test (`n = 1.051`):** ROC-AUC `0.8397` (95% CI `0.8141–0.8657`), PR-AUC `0.6311`, F1 `0.6278` pada threshold `0.62`.
