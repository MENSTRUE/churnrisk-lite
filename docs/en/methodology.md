# Methodology & Zero-Leakage Preprocessing

1. **Cleaning:** Drop `customerID`, coerce `TotalCharges` to numeric (median imputation), and map `Churn` to `0/1`.
2. **MD5 Deduplication:** Full feature-row MD5 deduplication removes `40` exact duplicates prior to splitting (`cross_split_md5_overlap = 0`).
3. **Stratified Split (70/15/15):** `4,902` train, `1,050` val, `1,051` test (`~26.37%` churn rate across splits).
4. **Train-Only ColumnTransformer:** `StandardScaler` on 4 numeric features + `OneHotEncoder(handle_unknown="ignore")` on 15 categorical features → `45` processed features.
