# Frontend — ChurnRisk Lite Retention Command Center (React 18 + TypeScript + Tailwind CSS)

Antarmuka *Executive Light-Ivory SaaS Command Center* yang terhubung langsung ke FastAPI Backend (`http://127.0.0.1:8000`).

## Fitur Utama
* **SidebarRail (`src/components/SidebarRail.tsx`):** Navigasi vertikal (*Customer Risk & Playbook* vs *Outreach Priority Queue*), *Model Audit Telemetry* live dari `/api/v1/metrics`, dan status `ONNX Live`.
* **RiskGauge (`src/components/RiskGauge.tsx`):** Meteran risiko setengah lingkaran SVG berwarna dinamis lengkap dengan penanda *decision cut-off threshold*.
* **CustomerWorkspace (`src/components/CustomerWorkspace.tsx`):** 3 *Quick Archetypes* (*Flight-Risk Fiber*, *Loyal 2-Year VIP*, *Mid-Tenure Undecided*), form profil pelanggan, slider *Alert Threshold* (`30%–85%`), *Local ONNX Sensitivity Drivers*, **One-Click Retention Playbook**, dan **Export JSON**.
* **OutreachQueue (`src/components/OutreachQueue.tsx`):** Tombol **Load Sample Cohort (8 accounts)**, upload `.csv`, KPI *Annual Revenue at Risk*, tabel antrean prioritas (`P1–P4`), dan **Export Outreach CSV**.

## Setup, Build & Run (PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
**Status Build Terverifikasi:** `tsc && vite build` lulus bersih dalam `2.26s`.
