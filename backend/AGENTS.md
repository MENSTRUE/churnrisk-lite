# backend/AGENTS.md

* Pertahankan `scikit-learn==1.6.1` agar kompatibel dengan `models/preprocessor.joblib`.
* Pastikan semua *counterfactual probes* dieksekusi dalam satu pemanggilan `predict_proba_batch` agar latensi tetap rendah.
* Jalankan `python -m pytest -v` sebelum commit.
