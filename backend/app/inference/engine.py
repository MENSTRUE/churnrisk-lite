import json
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort
import pandas as pd


def classify_band(prob: float, threshold: float) -> tuple[str, str]:
    if prob >= max(0.75, threshold + 0.10):
        return "CRITICAL", "P1 · Immediate Retention Call"
    if prob >= threshold:
        return "HIGH", "P2 · Targeted Save Offer"
    if prob >= 0.35:
        return "MODERATE", "P3 · Proactive Check-in"
    return "LOW", "P4 · Standard Lifecycle"


class ChurnRiskEngine:
    def __init__(self, models_dir: Path, default_threshold: float = 0.62) -> None:
        self.models_dir = models_dir
        self.default_threshold = default_threshold
        self.ready = False
        self.champion_model = "mlp_pytorch"
        self.input_name = "customer_features"
        self.feature_cols: list[str] = []
        self.num_cols: list[str] = []
        self.cat_cols: list[str] = []
        self.n_processed_features = 45
        self.preprocessor = None
        self.sample_customers: list[dict[str, Any]] = []
        self.session: ort.InferenceSession | None = None

    def load(self) -> None:
        prep_path = self.models_dir / "preprocessor.joblib"
        onnx_path = self.models_dir / "churn_risk_lite.onnx"
        meta_path = self.models_dir / "model_metadata.json"
        samples_path = self.models_dir / "sample_customers.json"

        bundle = joblib.load(prep_path)
        self.preprocessor = bundle["preprocessor"]
        self.feature_cols = list(bundle["feature_cols"])
        self.num_cols = list(bundle["num_cols"])
        self.cat_cols = list(bundle["cat_cols"])
        self.n_processed_features = len(bundle.get("feature_names_out", [])) or 45
        if "optimal_threshold" in bundle:
            self.default_threshold = float(bundle["optimal_threshold"])

        if meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.champion_model = str(meta.get("champion_model", "mlp_pytorch"))

        if samples_path.exists():
            self.sample_customers = json.loads(samples_path.read_text(encoding="utf-8"))

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self.ready = True

    def _normalize_row(self, rec: dict[str, Any]) -> dict[str, Any]:
        row = dict(rec)
        tenure = max(0, int(float(row.get("tenure", 1))))
        monthly = max(0.01, float(row.get("MonthlyCharges", 50.0)))
        total = row.get("TotalCharges")
        if total is None or total == "":
            total = round(monthly * max(tenure, 1), 2)
        else:
            total = float(total)

        row["SeniorCitizen"] = int(float(row.get("SeniorCitizen", 0)))
        row["tenure"] = tenure
        row["MonthlyCharges"] = monthly
        row["TotalCharges"] = total

        defaults = {
            "gender": "Female",
            "Partner": "No",
            "Dependents": "No",
            "PhoneService": "Yes",
            "MultipleLines": "No",
            "InternetService": "Fiber optic",
            "OnlineSecurity": "No",
            "OnlineBackup": "No",
            "DeviceProtection": "No",
            "TechSupport": "No",
            "StreamingTV": "No",
            "StreamingMovies": "No",
            "Contract": "Month-to-month",
            "PaperlessBilling": "Yes",
            "PaymentMethod": "Electronic check",
        }
        out = {}
        for c in self.feature_cols:
            if c in row and row[c] is not None and str(row[c]).strip() != "":
                out[c] = row[c]
            else:
                out[c] = defaults.get(c, 0)
        return out

    def predict_proba_batch(self, records: list[dict[str, Any]]) -> np.ndarray:
        assert self.ready and self.session is not None and self.preprocessor is not None
        norm_rows = [self._normalize_row(r) for r in records]
        df = pd.DataFrame(norm_rows, columns=self.feature_cols)
        for nc in self.num_cols:
            df[nc] = pd.to_numeric(df[nc], errors="coerce").fillna(0.0)
        X = self.preprocessor.transform(df).astype(np.float32)
        outs = self.session.run(None, {self.input_name: X})
        if len(outs) >= 2:
            probs = np.asarray(outs[1], dtype=np.float32)[:, 1]
        else:
            logits = np.asarray(outs[0], dtype=np.float32)
            e = np.exp(logits - logits.max(axis=1, keepdims=True))
            probs = (e / e.sum(axis=1, keepdims=True))[:, 1]
        return probs

    def score_customer(self, customer: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)
        base_row = self._normalize_row(customer)

        # Build counterfactual probes in ONE batched ONNX call for real-time local explainability & retention actions
        probe_specs: list[tuple[str, str, str, dict[str, Any]]] = []

        # 1. Retention action candidates
        if base_row["Contract"] == "Month-to-month":
            mod = dict(base_row, Contract="One year")
            probe_specs.append(("action", "Upgrade to 1-Year Contract", "Contract", mod))
            mod2 = dict(base_row, Contract="Two year")
            probe_specs.append(("action", "Upgrade to 2-Year Contract", "Contract", mod2))
        if base_row["TechSupport"] == "No" and base_row["InternetService"] != "No":
            mod = dict(base_row, TechSupport="Yes")
            probe_specs.append(("action", "Bundle Free Tech Support", "TechSupport", mod))
        if base_row["OnlineSecurity"] == "No" and base_row["InternetService"] != "No":
            mod = dict(base_row, OnlineSecurity="Yes")
            probe_specs.append(("action", "Add Online Security Shield", "OnlineSecurity", mod))
        if base_row["PaymentMethod"] == "Electronic check":
            mod = dict(base_row, PaymentMethod="Credit card (automatic)")
            probe_specs.append(("action", "Migrate to Auto-Pay (Credit Card)", "PaymentMethod", mod))
        if base_row["MonthlyCharges"] > 70.0:
            mod = dict(base_row, MonthlyCharges=round(base_row["MonthlyCharges"] * 0.85, 2))
            probe_specs.append(("action", "Offer 15% Loyalty Discount", "MonthlyCharges", mod))

        # 2. Local sensitivity baselines for driver attribution
        driver_baselines = [
            ("Contract", "One year"),
            ("PaymentMethod", "Credit card (automatic)"),
            ("InternetService", "DSL"),
            ("TechSupport", "Yes"),
            ("OnlineSecurity", "Yes"),
            ("PaperlessBilling", "No"),
            ("tenure", 36),
            ("MonthlyCharges", 55.0),
        ]
        for field, ref_val in driver_baselines:
            mod = dict(base_row)
            mod[field] = ref_val
            probe_specs.append(("driver", field, str(base_row[field]), mod))

        all_rows = [base_row] + [p[3] for p in probe_specs]
        probs = self.predict_proba_batch(all_rows)
        base_prob = float(probs[0])
        monthly = float(base_row["MonthlyCharges"])

        actions: list[dict[str, Any]] = []
        drivers: list[dict[str, Any]] = []

        for idx, (kind, label, field_or_val, mod_row) in enumerate(probe_specs, start=1):
            p_mod = float(probs[idx])
            if kind == "action":
                drop_pts = round((base_prob - p_mod) * 100.0, 2)
                if drop_pts > 0.5:
                    actions.append({
                        "title": label,
                        "field": field_or_val,
                        "proposed_value": str(mod_row[field_or_val]),
                        "new_probability": round(p_mod, 6),
                        "risk_reduction_pts": drop_pts,
                        "projected_annual_mrr_saved": round(monthly * 12.0 * max(0.0, base_prob - p_mod), 2),
                    })
            else:
                delta_pts = round((base_prob - p_mod) * 100.0, 2)
                impact = "INCREASES_RISK" if delta_pts > 1.0 else ("REDUCES_RISK" if delta_pts < -1.0 else "NEUTRAL")
                drivers.append({
                    "factor": label,
                    "current_value": field_or_val,
                    "impact": impact,
                    "delta_pts": delta_pts,
                })

        actions.sort(key=lambda a: a["risk_reduction_pts"], reverse=True)
        drivers.sort(key=lambda d: abs(d["delta_pts"]), reverse=True)

        band, priority = classify_band(base_prob, thr)
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 3)

        return {
            "churn_probability": round(base_prob, 6),
            "decision": "churn_risk" if base_prob >= thr else "retained",
            "risk_band": band,
            "outreach_priority": priority,
            "threshold": round(thr, 4),
            "monthly_revenue_at_risk": round(monthly * base_prob, 2),
            "annual_revenue_at_risk": round(monthly * 12.0 * base_prob, 2),
            "risk_drivers": drivers[:6],
            "recommended_actions": actions[:4],
            "latency_ms": latency_ms,
        }

    def simulate_offer(self, current: dict[str, Any], proposed: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)
        c_row = self._normalize_row(current)
        p_row = self._normalize_row(proposed)
        probs = self.predict_proba_batch([c_row, p_row])
        p_curr, p_prop = float(probs[0]), float(probs[1])
        c_band, _ = classify_band(p_curr, thr)
        p_band, _ = classify_band(p_prop, thr)
        saved = round(float(c_row["MonthlyCharges"]) * 12.0 * (p_curr - p_prop), 2)
        return {
            "current_probability": round(p_curr, 6),
            "proposed_probability": round(p_prop, 6),
            "delta_pts": round((p_prop - p_curr) * 100.0, 2),
            "current_risk_band": c_band,
            "proposed_risk_band": p_band,
            "annual_mrr_saved": saved,
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 3),
        }
