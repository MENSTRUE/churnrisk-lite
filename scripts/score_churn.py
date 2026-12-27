import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.engine import ChurnRiskEngine  # noqa: E402
from app.services.churn_service import ChurnService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Day 74 — ChurnRisk Lite Outreach Prioritizer CLI (ONNX CPU)")
    parser.add_argument("--csv", required=True, dest="csv_in", help="Input customer CSV file")
    parser.add_argument("--out", dest="csv_out", help="Optional output CSV ranked by Annual Revenue at Risk")
    parser.add_argument("--threshold", type=float, default=0.62, help="Churn decision threshold (default: 0.62)")
    parser.add_argument("--json", action="store_true", help="Print JSON summary")
    args = parser.parse_args()

    engine = ChurnRiskEngine(models_dir=ROOT / "models", default_threshold=args.threshold)
    engine.load()
    service = ChurnService(engine=engine, reports_dir=ROOT / "reports")

    res = service.score_csv(Path(args.csv_in).read_bytes(), threshold=args.threshold)

    if args.csv_out and res["results"]:
        out_path = Path(args.csv_out)
        with out_path.open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=list(res["results"][0].keys()))
            writer.writeheader()
            writer.writerows(res["results"])

    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Customers Scored        : {res['total_customers']} ({res['latency_ms']} ms)")
        print(f"Flagged Churn Risk      : {res['flagged_churn_risk']} (Critical: {res['critical_count']})")
        print(f"Total MRR at Risk       : ${res['total_mrr_at_risk']:,.2f}/mo (${res['total_annual_revenue_at_risk']:,.2f}/yr)")


if __name__ == "__main__":
    main()
