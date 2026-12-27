# Scripts — Local CLI Utilities

* **`score_churn.py`**: Utilitas CLI untuk menilai CSV pelanggan dan mengurutkan prioritas *outreach* berdasarkan *Annual Revenue at Risk* langsung dari terminal menggunakan ONNX CPU.

### Contoh Penggunaan (PowerShell)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/score_churn.py --csv subscribers.csv --out outreach_queue.csv --threshold 0.62
python scripts/score_churn.py --csv subscribers.csv --json
```
