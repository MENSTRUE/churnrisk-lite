# Arsitektur Sistem & Kontrak API

* **Backend (`backend/app/`):** FastAPI modular (`routes` → `services` → `inference` → `ONNX Runtime CPU`).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS (Executive Light-Ivory Layout dengan `SidebarRail`, `RiskGauge`, `CustomerWorkspace`, dan `OutreachQueue`).
* **Kontrak Utama:** `POST /api/v1/score` (skor + *local sensitivity drivers* + *one-click retention actions*), `POST /api/v1/simulate`, dan `POST /api/v1/batch-csv` (maks. 5 MB / 500 akun).
