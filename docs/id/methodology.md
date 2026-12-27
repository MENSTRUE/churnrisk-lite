# Metodologi & Preprocessing Zero-Leakage

1. **Pembersihan:** Menghapus `customerID`, mengonversi `TotalCharges` ke numerik (imputasi median), dan memetakan target `Churn` ke `0/1`.
2. **Deduplikasi MD5:** Hash MD5 dihitung pada seluruh 19 kolom fitur; `40` duplikat persis dibuang sebelum split (`cross_split_md5_overlap = 0`).
3. **Stratified Split (70/15/15):** `4.902` train, `1.050` val, `1.051` test dengan proporsi churn konsisten `~26.37%`.
4. **Train-Only ColumnTransformer:** `StandardScaler` untuk 4 fitur numerik (`SeniorCitizen`, `tenure`, `MonthlyCharges`, `TotalCharges`) dan `OneHotEncoder(handle_unknown="ignore")` untuk 15 fitur kategorikal → menghasilkan `45` fitur.
