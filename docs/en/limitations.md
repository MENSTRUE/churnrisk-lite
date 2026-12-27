# Limitations & Claim Boundaries

1. **Domain Specificity:** Trained on Telco data; SaaS/gym verticals require domain-specific retraining.
2. **Correlational Counterfactuals:** One-Click Retention Playbook shows predictive sensitivity, not guaranteed causal uplift.
3. **Batch Scale:** Capped at 500 rows per CSV request (`5 MB`) in this local prototype.
4. **Scikit-Learn Pinning:** `models/preprocessor.joblib` requires `scikit-learn==1.6.1`.
