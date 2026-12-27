# Day 74 — ChurnRisk Lite: Subscription Churn Probability & Outreach Priority Engine (ONNX CPU)

> **100 Days of Projects (Day 74/100)** · **Repository:** `https://github.com/MENSTRUE/churnrisk-lite`  
> **Dokumentasi Lengkap:** [Bahasa Indonesia (`docs/id/`)](docs/id/README.md) · [English (`docs/en/`)](docs/en/README.md)

[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-CPU%20IR10%20Opset17-4f46e5)](#7-model-artifacts-onnx-cpu--checksum)
[![Pytest](https://img.shields.io/badge/Backend%20Pytest-5%2F5%20Passed-10b981)](#9-instalasi-cara-menjalankan--pengujian-windows-powershell)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b)](LICENSE)

---

## 1. Identitas Proyek & Executive Summary

**ChurnRisk Lite** adalah mesin prediksi probabilitas *churn* pelanggan berlangganan (*SaaS, telco, gym, UMKM*) dan prioritisasi *outreach* retensi berbasis **ONNX Runtime CPU** (`0.0274 ms` median per pelanggan), dilengkapi **FastAPI Backend** (termasuk *batched counterfactual retention probes*), **Executive SaaS Retention Command Center (React/TypeScript)**, **5 automated tests (`pytest`)**, serta **CLI lokal**.

* **Masalah Nyata:** Pelanggan berisiko berhenti (*churn*) pada bisnis berlangganan sering tidak diprioritaskan untuk *follow-up* retensi sebelum mereka benar-benar membatalkan langganan, sehingga menyebabkan kebocoran *Monthly Recurring Revenue* (MRR).
* **Champion Model:** `mlp_pytorch` (PyTorch MLP `45 -> 64 -> 32 -> 2`, BatchNorm + SiLU + Dropout, `CrossEntropyLoss` berbobot kelas) — dipilih murni pada split **Validation** (`ROC-AUC = 0.8526`, `PR-AUC = 0.6857`, `F1 = 0.6533` pada threshold optimal `0.62`), mengungguli Random Forest, Logistic Regression, Gradient Boosting, dan Majority Baseline.
* **Held-Out Test (`n = 1.051` pelanggan, `optimal_threshold = 0.62`):** **ROC-AUC = `0.8397`** (95% Bootstrap CI `0.8141 – 0.8657`), **PR-AUC = `0.6311`**, **F1 = `0.6278`** (`churn_risk`: Recall `70.04%`, Precision `56.89%`; `retained`: F1 `84.50%`).
* **Zero-Leakage MD5 Audit:** Deduplikasi MD5 penuh atas baris fitur dilakukan **sebelum** *stratified split* 70/15/15 (`train: 4.902` | `val: 1.050` | `test: 1.051`, **`cross_split_md5_overlap = 0`**), serta `ColumnTransformer` (`StandardScaler` + `OneHotEncoder`) di-`fit` eksklusif pada split `train`.
* **ONNX CPU Parity:** `models/churn_risk_lite.onnx` (`IR=10`, `Opset=17`), `max_abs_diff = 1.19e-7` (`passed: true`), median latensi CPU **`0.0274 ms`**.

![ChurnRisk Lite — Critical Risk Profile & Playbook](assets/screenshots/Screenshot%202026-12-27%20100222.png)
*Tangkapan layar aktual aplikasi live (`http://localhost:5173`) terhubung ke FastAPI ONNX CPU (`http://127.0.0.1:8000`): profil `Flight-Risk Fiber` (`ACME-SUB-042`, kontrak bulanan, tenure 3 bulan, $94.8/bln) mendapat skor `93.6% CRITICAL RISK` (`P1 · Immediate Retention Call`, $1.064/thn berisiko) dalam `8.754 ms`, lengkap dengan 4 aksi *One-Click Retention Playbook* berbasis *live ONNX counterfactuals*.*

![ChurnRisk Lite — Moderate Risk Profile](assets/screenshots/Screenshot%202026-12-27%20100238.png)
*Profil `Mid-Tenure Undecided` (`MID-SAAS-319`, tenure 18 bulan, $68/bln): `57.8% MODERATE RISK` (`P3 · Proactive Check-in`, $472/thn berisiko) dengan rekomendasi `Upgrade to 2-Year Contract` yang menurunkan risiko `-38.86 pts` (hemat `$317/yr`).*

![ChurnRisk Lite — Low Risk VIP Profile](assets/screenshots/Screenshot%202026-12-27%20100231.png)
*Profil `Loyal 2-Year VIP` (`VIP-LOYAL-108`, kontrak 2 tahun, tenure 58 bulan): `4.9% LOW RISK` (`P4 · Standard Lifecycle`, $38/thn berisiko) dalam `7.719 ms` — sistem menyatakan pelanggan sudah pada postur retensi optimal.*

---

## 2. Problem Statement, Target Users & Objectives

### Real-World Problem Statement
Tim *Customer Success* dan *Retention* pada bisnis berlangganan memiliki kapasitas *outreach* terbatas. Tanpa skor probabilitas *churn*, estimasi *Annual Revenue at Risk*, serta simulasi dampak intervensi (mis. migrasi kontrak atau bundling dukungan teknis), tim sering menghubungi pelanggan yang salah atau terlambat bertindak.

### Target Users & Use Cases
1. **Customer Success / Retention Manager:** Menilai risiko akun secara individual, melihat *Local ONNX Sensitivity Drivers*, mengklik simulasi *One-Click Retention Playbook*, dan memprioritaskan antrean CSV pelanggan berdasarkan *Annual Revenue at Risk*.
2. **Developer / Growth Engineer:** Mengintegrasikan endpoint REST `/api/v1/score`, `/api/v1/simulate`, `/api/v1/batch-csv`, atau CLI `scripts/score_churn.py` ke CRM internal tanpa ketergantungan GPU.
3. **Researcher / Reviewer:** Mengaudit deduplikasi MD5 *zero-leakage*, kalibrasi threshold optimal pada validasi, perbandingan 5 model/baseline, serta paritas ONNX CPU (`1.19e-7`).

### Objectives, Scope & Non-Goals
* **In-Scope:** Klasifikasi biner probabilitas *churn* dari 19 atribut pelanggan (4 numerik + 15 kategorikal → 45 fitur terproses), *risk banding* (`CRITICAL / HIGH / MODERATE / LOW`), *local counterfactual explainability*, simulasi penawaran retensi, dan *batch CSV outreach queue* hingga 500 akun per permintaan.
* **Non-Goals:** Bukan platform CRM otomatis yang mengirim email/WhatsApp langsung ke pelanggan, tidak memodelkan *survival analysis* waktu-hingga-churn secara eksplisit, dan tidak terhubung langsung ke *payment gateway*.

---

## 3. Before–Now–Next & Status Implementasi

| Fase | Status | Ringkasan |
| :--- | :--- | :--- |
| **Before** | Selesai | Follow-up retensi reaktif setelah pelanggan membatalkan langganan; eksperimen di Kaggle membandingkan 5 model/baseline (`baseline_majority`, `logreg_balanced`, `rf_classifier`, `gb_classifier`, `mlp_pytorch`). |
| **Now** | **Terverifikasi** | Pipeline Kaggle zero-leakage selesai (`Test ROC-AUC 0.8397`, `PR-AUC 0.6311`, `F1 0.6278`), ONNX CPU tervalidasi (`0.0274 ms`), Backend FastAPI (`5/5 pytest passed`), Executive SaaS Frontend (`npm run build` sukses + 3 live screenshots), CLI lokal, dan dokumentasi bilingual lengkap. |
| **Next** | Direncanakan | Kalibrasi probabilitas (*Platt Scaling / Isotonic Regression*), integrasi *SHAP* penuh, konektor webhook CRM (HubSpot/Salesforce), dan *uplift modeling* untuk mengukur efektivitas promo retensi. |

### Matriks Kematangan Fitur
* ✅ **Berjalan & Teruji:** Inferensi ONNX CPU (`score`, `simulate`, `batch-csv`), *batched counterfactual playbook*, *Local ONNX Sensitivity Drivers*, `GET /health`, `GET /api/v1/metrics`, `GET /api/v1/samples`, UI Executive Light-Ivory (RiskGauge + SidebarRail + OutreachQueue), `pytest` (5/5), `vite build`, CLI `scripts/score_churn.py`.
* ⏳ **Belum Diuji di Lingkungan Produksi:** Kalibrasi pada data SaaS/gym non-telco, *load testing* ribuan akun simultan, dan deployment cloud publik.
* 📋 **Direncanakan:** Autentikasi API, *database* riwayat *outreach*, dan CI/CD GitHub Actions.

---

## 4. Arsitektur Sistem & Alur Inferensi

```mermaid
flowchart LR
  A[Customer Profile / Cohort CSV] --> B[React + TS Retention Command Center :5173]
  B -->|REST JSON / Multipart CSV| C[FastAPI Backend :8000]
  C --> D[ColumnTransformer: StandardScaler + OneHotEncoder -> 45 Features]
  D --> E[ONNX Runtime CPU: churn_risk_lite.onnx]
  E --> F[Batched Counterfactual Probes & Annual Revenue at Risk]
  F --> G[Risk Gauge + One-Click Playbook + Ranked Outreach CSV/JSON]
```

Lihat juga diagram pipeline sumber di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [`docs/id/architecture.md`](docs/id/architecture.md).

---

## 5. Dataset Sources, Provenance & Audit (Sumber Hulu Asli)

Dataset mentah **tidak disimpan** di dalam repository Git ini sesuai standar kebersihan repo. Seluruh sumber hulu asli dapat diperoleh ulang dari penyedia resminya:

| File Input | Peran | Sumber Hulu Asli | Volume |
| :--- | :--- | :--- | ---: |
| `ibm_telco_customer_churn.csv` | **Korpus Utama** (Training / Validation / Test) | [IBM Telco Customer Churn (Blastchar / IBM Sample Data)](https://www.kaggle.com/datasets/blastchar/telco-customer-churn) | 7.043 baris (`7.003` unik pasca-MD5) |
| `bank_customer_churn_10k.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [Bank Customer Churn Modelling (10k)](https://www.kaggle.com/datasets/shrutimechlearn/churn-modelling) | 10.000 baris |
| `openml_telecom_churn_40701.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [OpenML #40701 — Telecom Churn](https://www.openml.org/d/40701) | 5.000 baris |
| `uci_iranian_telecom_churn.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [UCI Machine Learning Repository: Iranian Churn Dataset (ID 563)](https://archive.ics.uci.edu/dataset/563/iranian+churn+dataset) | 3.150 baris |

### Pembersihan, Deduplikasi MD5 & Stratified Split (70/15/15)
* **Pembersihan:** Kolom `customerID` dibuang, nilai kosong pada `TotalCharges` dikonversi numerik & diimputasi median, target `Churn` dinormalisasi ke `0/1`.
* **Zero-Leakage MD5 Deduplication:** `40` baris fitur duplikat dihapus via hash MD5 sebelum split → **`7.003` pelanggan unik** (`overall_churn_rate = 26.37%`).
* **Stratified Split (`SEED = 42`):**
  * `train`: **4.902** pelanggan (`1.293` churn, `26.38%`)
  * `val`: **1.050** pelanggan (`277` churn, `26.38%`)
  * `test`: **1.051** pelanggan (`277` churn, `26.36%`)
  * **`cross_split_md5_overlap`: `0`** (`verified_disjoint: true` pada [`reports/leakage_audit.json`](reports/leakage_audit.json)).

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Tingkat churn (%) berdasarkan jenis kontrak (kiri) dan distribusi lama berlangganan/tenure antara pelanggan bertahan vs churn (kanan).*

---

## 6. Metodologi, Eksperimen & Evaluasi

### Perbandingan 5 Model & Baseline pada Validation Split (`n = 1.050` pelanggan)
`ColumnTransformer` (`StandardScaler` untuk 4 fitur numerik + `OneHotEncoder(handle_unknown="ignore")` untuk 15 fitur kategorikal → **45 fitur**) di-`fit` **hanya pada split `train`**. Champion dikunci murni pada **Validation ROC-AUC tertinggi** (tie-breaker: `pr_auc`), dengan *decision threshold* optimal dikalibrasi pada `val`.

| Model | Trainable | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`mlp_pytorch`** | Ya | **0.8526** | **0.6857** | **0.6533** | 0.6094 | 0.7040 | **0.62** | **Champion (Locked on Val)** |
| `rf_classifier` | Ya | 0.8510 | 0.6777 | 0.6472 | 0.5888 | 0.7184 | 0.52 | Pembanding Tree |
| `logreg_balanced` | Ya | 0.8495 | 0.6769 | 0.6442 | 0.5600 | 0.7581 | 0.56 | Pembanding Linear |
| `gb_classifier` | Ya | 0.8463 | 0.6741 | 0.6352 | 0.5627 | 0.7292 | 0.32 | Pembanding Boosting |
| `baseline_majority` | Tidak | 0.5000 | 0.2638 | 0.0000 | 0.0000 | 0.0000 | 0.50 | Baseline Mayoritas |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kurva training loss `mlp_pytorch` selama 30 epoch (kiri) dan perbandingan Validation ROC-AUC lintas 5 model/baseline (kanan).*

### Hasil Final Held-Out Test (`n = 1.051` pelanggan, `thr = 0.62`, dievaluasi satu kali)
* **ROC-AUC:** **`0.8397`** (95% Bootstrap CI: `0.8141 – 0.8657`)
* **PR-AUC:** **`0.6311`** | **F1 (`churn_risk`):** **`0.6278`**
* **Per-Kelas (`reports/test_per_class_metrics.csv`):**
  * `retained` (`n = 774`): Precision `0.8831`, Recall `0.8101`, F1 `0.8450`
  * `churn_risk` (`n = 277`): Precision `0.5689`, Recall `0.7004`, F1 `0.6278`

![Held-Out Test Confusion Matrix and Top Churn Drivers](assets/plots/03_test_evaluation.png)
*Confusion matrix held-out test pada threshold optimal `0.62` (kiri) dan 10 faktor pendorong risiko churn teratas (kanan).*

---

## 7. Model Artifacts, ONNX CPU & Checksum

Seluruh artefak tersimpan di `models/` & `reports/` dengan verifikasi SHA-256 pada [`reports/artifact_manifest.json`](reports/artifact_manifest.json) (**`24/24` artefak terverifikasi 100%**).

* **Model ONNX:** `models/churn_risk_lite.onnx` (`IR=10`, `Opset=17`, input `customer_features` `float32[batch, 45]`, output `logits` `float32[batch, 2]`).
* **Preprocessor & Metadata:** `models/preprocessor.joblib` (memerlukan `scikit-learn==1.6.1`), `models/sample_customers.json`, `models/model_metadata.json`.
* **Validasi Paritas ONNX (`reports/onnx_validation.json`):** `max_abs_diff = 1.1921e-7` (`passed: true`), median latensi CPU **`0.0274 ms`**.

---

## 8. Struktur Repository Aktual

```text
churnrisk-lite/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day74_churnrisk_lite.ipynb
├── models/
│   ├── README.md
│   ├── churn_risk_lite.onnx
│   ├── preprocessor.joblib
│   ├── mlp_pytorch.pt
│   ├── rf_classifier.joblib
│   ├── logreg_balanced.joblib
│   ├── gb_classifier.joblib
│   ├── sample_customers.json
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── plots/ (01_dataset_overview.png, 02_learning_curves.png, 03_test_evaluation.png)
│   ├── diagrams/ (inference_pipeline.mmd)
│   ├── screenshots/ (Screenshot 2026-12-27 100222.png, 100231.png, 100238.png)
│   └── examples/ (.gitkeep)
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── app/ (main.py, api/routes/, core/, inference/, schemas/, services/)
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (components/, pages/, hooks/, services/, types/, styles/)
├── scripts/
│   ├── README.md
│   └── score_churn.py
└── docs/
    ├── README.md
    ├── id/ (11 dokumen lengkap Bahasa Indonesia)
    └── en/ (11 dokumen lengkap English)
```

---

## 9. Instalasi, Cara Menjalankan & Pengujian (Windows PowerShell)

### Prasyarat
* Python **3.11** (teruji di Python 3.11.9) + `pip`
* Node.js **18+** & `npm`
* Tidak memerlukan GPU (100% CPU).

### Setup & Jalankan Tanpa Training Ulang
```powershell
git clone https://github.com/MENSTRUE/churnrisk-lite.git
cd churnrisk-lite

# 1. Backend Setup & Pytest (5/5 tests)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v

# 2. Jalankan Backend API (Terminal 1)
uvicorn app.main:app --reload --port 8000
```

```powershell
# 3. Frontend Setup & Dev Server (Terminal 2)
cd frontend
npm install
npm run build
npm run dev
```

### Prioritisasi Outreach via CLI (Tanpa Menjalankan Server)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/score_churn.py --csv subscribers.csv --out outreach_queue.csv --threshold 0.62
```

---

## 10. Claim Boundaries, Known Limitations & Security

* **Domain Telco & Generalisasi:** Model dilatih pada dataset IBM Telco Customer Churn (`n = 7.003` unik). Penerapan pada vertikal langganan lain (SaaS B2B, gym, atau aplikasi mobile) memerlukan penyesuaian fitur dan pelatihan ulang.
* **Counterfactual Bersifat Korelasional:** Penurunan probabilitas pada *One-Click Retention Playbook* mencerminkan sensitivitas model prediktif (bukan jaminan kausal bahwa pelanggan pasti bertahan setelah diberi penawaran).
* **Prototipe Penelitian & Privasi:** Prototipe siap demo lokal (belum ada autentikasi API atau database). Data CSV pelanggan diproses 100% di memori CPU lokal dan tidak disimpan ke disk.

---

## 11. Navigasi Dokumentasi Lengkap & Lisensi

* **Panduan Agent:** [`AGENTS.md`](AGENTS.md) · [`backend/AGENTS.md`](backend/AGENTS.md) · [`frontend/AGENTS.md`](frontend/AGENTS.md)
* **Dokumentasi Komponen:** [`backend/README.md`](backend/README.md) · [`frontend/README.md`](frontend/README.md) · [`models/README.md`](models/README.md) · [`notebooks/README.md`](notebooks/README.md) · [`reports/README.md`](reports/README.md) · [`assets/README.md`](assets/README.md) · [`scripts/README.md`](scripts/README.md)
* **Dokumentasi Teknis Mendalam:** [`docs/id/README.md`](docs/id/README.md) (Bahasa Indonesia) · [`docs/en/README.md`](docs/en/README.md) (English)
* **Lisensi:** Kode proyek dirilis di bawah **[MIT License](LICENSE)**. Dataset hulu mengikuti ketentuan masing-masing penyedia (IBM Sample Data, OpenML, UCI).
