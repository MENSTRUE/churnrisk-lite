# Dataset Provenance & Dataset Card

## Sumber Hulu Asli (100% Terverifikasi)
1. **Korpus Utama (`ibm_telco_customer_churn.csv` — 7.043 baris, 7.003 unik):**
   * **URL Hulu:** https://www.kaggle.com/datasets/blastchar/telco-customer-churn (IBM Sample Telco Customer Churn)
   * **Peran:** Training, validation, dan held-out test.
2. **Korpus Sekunder 1 (`bank_customer_churn_10k.csv` — 10.000 baris):**
   * **URL Hulu:** https://www.kaggle.com/datasets/shrutimechlearn/churn-modelling
   * **Peran:** Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.
3. **Korpus Sekunder 2 (`openml_telecom_churn_40701.csv` — 5.000 baris):**
   * **URL Hulu:** https://www.openml.org/d/40701
   * **Peran:** Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.
4. **Korpus Sekunder 3 (`uci_iranian_telecom_churn.csv` — 3.150 baris):**
   * **URL Hulu:** https://archive.ics.uci.edu/dataset/563/iranian+churn+dataset (UCI ID 563)
   * **Peran:** Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.

## Cara Memperoleh Kembali Dataset
Unduh file utama `WA_Fn-UseC_-Telco-Customer-Churn.csv` dari tautan IBM Telco di atas, ubah namanya menjadi `ibm_telco_customer_churn.csv`, lalu letakkan di direktori input notebook (`day74_churnrisk_lite/`).
