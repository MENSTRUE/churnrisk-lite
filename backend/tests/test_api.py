from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["onnx_ready"] is True
        assert data["n_processed_features"] == 45


def test_metrics_and_samples():
    with TestClient(app) as client:
        m = client.get("/api/v1/metrics")
        assert m.status_code == 200
        assert "test_metrics" in m.json()
        s = client.get("/api/v1/samples")
        assert s.status_code == 200
        assert len(s.json()) >= 1


def test_score_high_risk_customer():
    payload = {
        "customer": {
            "tenure": 2,
            "Contract": "Month-to-month",
            "InternetService": "Fiber optic",
            "OnlineSecurity": "No",
            "TechSupport": "No",
            "PaymentMethod": "Electronic check",
            "PaperlessBilling": "Yes",
            "MonthlyCharges": 95.5,
        }
    }
    with TestClient(app) as client:
        res = client.post("/api/v1/score", json=payload)
        assert res.status_code == 200
        data = res.json()
        assert data["churn_probability"] >= 0.50
        assert len(data["risk_drivers"]) > 0
        assert len(data["recommended_actions"]) > 0


def test_simulate_retention_offer():
    base = {
        "tenure": 3,
        "Contract": "Month-to-month",
        "InternetService": "Fiber optic",
        "OnlineSecurity": "No",
        "TechSupport": "No",
        "PaymentMethod": "Electronic check",
        "MonthlyCharges": 92.0,
    }
    proposed = dict(base, Contract="Two year", TechSupport="Yes", OnlineSecurity="Yes")
    with TestClient(app) as client:
        res = client.post("/api/v1/simulate", json={"current": base, "proposed": proposed})
        assert res.status_code == 200
        data = res.json()
        assert data["proposed_probability"] < data["current_probability"]
        assert data["annual_mrr_saved"] > 0


def test_batch_csv_scoring():
    csv_body = (
        "customerID,tenure,Contract,InternetService,OnlineSecurity,TechSupport,PaymentMethod,PaperlessBilling,MonthlyCharges,TotalCharges\n"
        "ACME-01,2,Month-to-month,Fiber optic,No,No,Electronic check,Yes,98.5,197.0\n"
        "ACME-02,60,Two year,DSL,Yes,Yes,Credit card (automatic),No,55.0,3300.0\n"
    )
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/batch-csv",
            files={"file": ("subs.csv", csv_body.encode("utf-8"), "text/csv")},
            data={"threshold": "0.62"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total_customers"] == 2
        assert data["results"][0]["customer_label"] == "ACME-01"
