# Backend — ChurnRisk Lite (FastAPI + ONNX Runtime CPU)

Backend modular berbasis **FastAPI** untuk menjalankan inferensi probabilitas *churn*, *batched counterfactual retention playbook*, dan *batch CSV outreach prioritization* menggunakan `models/churn_risk_lite.onnx` (`CPUExecutionProvider`).

## Struktur Modul
* `app/main.py`: Inisialisasi FastAPI, CORS, dan *lifespan* untuk memuat `ChurnRiskEngine`.
* `app/core/config.py`: Konfigurasi berbasis `pydantic-settings` (membaca `.env`).
* `app/inference/engine.py`: Preprocessing `ColumnTransformer` (`preprocessor.joblib`), inferensi ONNX CPU, *batched counterfactual probes* (aksi retensi + *local sensitivity drivers*), dan *risk banding*.
* `app/services/churn_service.py`: Parsing CSV pelanggan (hingga 500 baris), peringkat berdasarkan *Annual Revenue at Risk*, dan pembacaan metrik dari `reports/`.
* `app/api/routes/health.py`: `GET /health` dan `GET /api/v1/metrics`.
* `app/api/routes/churn.py`: `GET /api/v1/samples`, `POST /api/v1/score`, `POST /api/v1/simulate`, dan `POST /api/v1/batch-csv`.
* `app/schemas/churn.py`: Kontrak skema Pydantic v2.

## API Endpoints
| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Status kesiapan ONNX, nama champion (`mlp_pytorch`), jumlah fitur (`45`), dan threshold optimal (`0.62`). |
| `GET` | `/api/v1/metrics` | Mengembalikan JSON asli dari `reports/` (`test_metrics`, `leakage_audit`, `onnx_validation`, dll.). |
| `GET` | `/api/v1/samples` | Mengembalikan profil sampel dari `models/sample_customers.json`. |
| `POST` | `/api/v1/score` | Menilai 1 pelanggan + *Local ONNX Sensitivity Drivers* + *One-Click Retention Playbook*. |
| `POST` | `/api/v1/simulate` | Membandingkan profil saat ini vs profil usulan retensi + estimasi *Annual MRR Saved*. |
| `POST` | `/api/v1/batch-csv` | Upload multipart `.csv` (maks. 5 MB, 500 baris) untuk menghasilkan antrean *outreach* terurut. |

## Setup, Run & Testing (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn app.main:app --reload --port 8000
```
**Status Pengujian Terverifikasi:** `5 passed in 8.41s` (Python 3.11.9, Windows).
