# Reports — Experiment Evidence & Audits

Seluruh file di direktori ini diekspor otomatis oleh `notebooks/day74_churnrisk_lite.ipynb`:
* `experiment_config.json`: Seed, hyperparameter, dan URL sumber hulu dataset.
* `auxiliary_sources_audit.json`: Audit ukuran, jumlah baris, dan kolom 4 file CSV input.
* `dataset_audit.json` & `split_summary.csv`: Jumlah pelanggan unik, daftar fitur numerik/kategorikal, dan rasio churn per split.
* `leakage_audit.json`: Bukti `cross_split_md5_overlap = 0` dan `40` duplikat dihapus sebelum split.
* `validation_comparison.csv` & `validation_selection.json`: Perbandingan 5 model/baseline dan penguncian champion `mlp_pytorch` (`thr = 0.62`).
* `test_metrics.json`, `test_per_class_metrics.csv`, `test_errors_top.csv`: Evaluasi held-out test (`n = 1.051`), metrik per kelas, dan 25 kesalahan teratas.
* `onnx_validation.json`: Paritas ONNX (`max_abs_diff = 1.19e-7`, `median_ms_cpu = 0.0274 ms`).
* `artifact_manifest.json`: Daftar checksum SHA-256 untuk 24 artefak.
