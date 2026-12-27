# Dataset Provenance & Dataset Card

## Verified Upstream Sources
1. **Primary Corpus (`ibm_telco_customer_churn.csv` — 7,043 rows, 7,003 unique):**
   * **Upstream URL:** https://www.kaggle.com/datasets/blastchar/telco-customer-churn (IBM Sample Telco Customer Churn)
   * **Role:** Training, validation, and held-out test.
2. **Secondary Audited Source 1 (`bank_customer_churn_10k.csv` — 10,000 rows):**
   * **Upstream URL:** https://www.kaggle.com/datasets/shrutimechlearn/churn-modelling
3. **Secondary Audited Source 2 (`openml_telecom_churn_40701.csv` — 5,000 rows):**
   * **Upstream URL:** https://www.openml.org/d/40701
4. **Secondary Audited Source 3 (`uci_iranian_telecom_churn.csv` — 3,150 rows):**
   * **Upstream URL:** https://archive.ics.uci.edu/dataset/563/iranian+churn+dataset (UCI ID 563)

All secondary datasets are audited in `reports/auxiliary_sources_audit.json` and excluded from training.
