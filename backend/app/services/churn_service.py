import csv
import io
import json
import time
from pathlib import Path
from typing import Any

from app.inference.engine import ChurnRiskEngine, classify_band


class ChurnService:
    def __init__(self, engine: ChurnRiskEngine, reports_dir: Path) -> None:
        self.engine = engine
        self.reports_dir = reports_dir

    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if self.engine.ready else "loading",
            "onnx_ready": self.engine.ready,
            "champion_model": self.engine.champion_model,
            "input_name": self.engine.input_name,
            "n_processed_features": self.engine.n_processed_features,
            "optimal_threshold": self.engine.default_threshold,
        }

    def get_metrics(self) -> dict[str, Any]:
        def _read(name: str) -> dict[str, Any]:
            p = self.reports_dir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

        return {
            "test_metrics": _read("test_metrics.json"),
            "validation_selection": _read("validation_selection.json"),
            "leakage_audit": _read("leakage_audit.json"),
            "onnx_validation": _read("onnx_validation.json"),
            "dataset_audit": _read("dataset_audit.json"),
        }

    def get_samples(self) -> list[dict[str, Any]]:
        return self.engine.sample_customers

    def score_customer(self, customer: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        return self.engine.score_customer(customer, threshold=threshold)

    def simulate(self, current: dict[str, Any], proposed: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        return self.engine.simulate_offer(current, proposed, threshold=threshold)

    def score_csv(self, csv_bytes: bytes, threshold: float | None = None, max_rows: int = 500) -> dict[str, Any]:
        t0 = time.perf_counter()
        text = csv_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("CSV file must contain a header row.")

        rows: list[dict[str, Any]] = []
        labels: list[str] = []
        for idx, row in enumerate(reader, start=1):
            label = str(row.get("customerID") or row.get("customer_id") or row.get("customer_label") or f"CUST-{idx:04d}").strip()
            rows.append(dict(row))
            labels.append(label)
            if len(rows) >= max_rows:
                break

        if not rows:
            raise ValueError("CSV file contains no customer rows.")

        thr = self.engine.default_threshold if threshold is None else float(threshold)
        probs = self.engine.predict_proba_batch(rows)

        items: list[dict[str, Any]] = []
        total_mrr_risk = 0.0
        flagged = 0
        critical = 0

        for idx, (raw, label, p) in enumerate(zip(rows, labels, probs), start=1):
            prob = float(p)
            monthly = float(raw.get("MonthlyCharges") or 50.0)
            tenure = int(float(raw.get("tenure") or 1))
            contract = str(raw.get("Contract") or "Month-to-month")
            payment = str(raw.get("PaymentMethod") or "Electronic check")
            band, priority = classify_band(prob, thr)
            decision = "churn_risk" if prob >= thr else "retained"
            if decision == "churn_risk":
                flagged += 1
            if band == "CRITICAL":
                critical += 1
            mrr_risk = monthly * prob
            annual_risk = mrr_risk * 12.0
            total_mrr_risk += mrr_risk

            items.append({
                "row_id": idx,
                "customer_label": label,
                "contract": contract,
                "tenure": tenure,
                "monthly_charges": round(monthly, 2),
                "payment_method": payment,
                "churn_probability": round(prob, 6),
                "risk_band": band,
                "outreach_priority": priority,
                "annual_revenue_at_risk": round(annual_risk, 2),
                "decision": decision,
            })

        items.sort(key=lambda x: (x["annual_revenue_at_risk"], x["churn_probability"]), reverse=True)
        latency_ms = round((time.perf_counter() - t0) * 1000.0, 3)

        return {
            "total_customers": len(items),
            "flagged_churn_risk": flagged,
            "critical_count": critical,
            "avg_churn_probability": round(float(probs.mean()), 6),
            "total_mrr_at_risk": round(total_mrr_risk, 2),
            "total_annual_revenue_at_risk": round(total_mrr_risk * 12.0, 2),
            "threshold": round(thr, 4),
            "results": items[:150],
            "latency_ms": latency_ms,
        }
