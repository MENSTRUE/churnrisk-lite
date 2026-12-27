# Limitasi & Batasan Klaim

1. **Spesifisitas Domain:** Dilatih pada data Telco; bisnis SaaS/gym memerlukan pelatihan ulang dengan fitur penggunaan produk masing-masing.
2. **Counterfactual Korelasional:** Rekomendasi *One-Click Retention Playbook* mencerminkan sensitivitas model, bukan jaminan kausalitas.
3. **Kapasitas Batch Lokal:** Dibatasi 500 baris per permintaan CSV (`5 MB`) demi responsivitas lokal.
4. **Versi Scikit-Learn:** `models/preprocessor.joblib` mensyaratkan `scikit-learn==1.6.1`.
