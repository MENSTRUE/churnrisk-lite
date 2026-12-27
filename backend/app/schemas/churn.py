from typing import Literal, Optional
from pydantic import BaseModel, Field


class CustomerProfile(BaseModel):
    customer_label: Optional[str] = Field(default=None, max_length=80)
    gender: str = Field(default="Female")
    SeniorCitizen: int = Field(default=0, ge=0, le=1)
    Partner: str = Field(default="No")
    Dependents: str = Field(default="No")
    tenure: int = Field(default=6, ge=0, le=120)
    PhoneService: str = Field(default="Yes")
    MultipleLines: str = Field(default="No")
    InternetService: str = Field(default="Fiber optic")
    OnlineSecurity: str = Field(default="No")
    OnlineBackup: str = Field(default="No")
    DeviceProtection: str = Field(default="No")
    TechSupport: str = Field(default="No")
    StreamingTV: str = Field(default="Yes")
    StreamingMovies: str = Field(default="Yes")
    Contract: str = Field(default="Month-to-month")
    PaperlessBilling: str = Field(default="Yes")
    PaymentMethod: str = Field(default="Electronic check")
    MonthlyCharges: float = Field(default=89.5, gt=0)
    TotalCharges: Optional[float] = Field(default=None, ge=0)


class ScoreRequest(BaseModel):
    customer: CustomerProfile
    threshold: Optional[float] = Field(default=None, ge=0.10, le=0.95)


class RetentionAction(BaseModel):
    title: str
    field: str
    proposed_value: str
    new_probability: float
    risk_reduction_pts: float
    projected_annual_mrr_saved: float


class RiskDriver(BaseModel):
    factor: str
    current_value: str
    impact: Literal["INCREASES_RISK", "REDUCES_RISK", "NEUTRAL"]
    delta_pts: float


class ScoreResponse(BaseModel):
    churn_probability: float
    decision: Literal["churn_risk", "retained"]
    risk_band: Literal["CRITICAL", "HIGH", "MODERATE", "LOW"]
    outreach_priority: str
    threshold: float
    monthly_revenue_at_risk: float
    annual_revenue_at_risk: float
    risk_drivers: list[RiskDriver]
    recommended_actions: list[RetentionAction]
    latency_ms: float


class SimulateRequest(BaseModel):
    current: CustomerProfile
    proposed: CustomerProfile
    threshold: Optional[float] = Field(default=None, ge=0.10, le=0.95)


class SimulateResponse(BaseModel):
    current_probability: float
    proposed_probability: float
    delta_pts: float
    current_risk_band: str
    proposed_risk_band: str
    annual_mrr_saved: float
    latency_ms: float


class BatchCustomerItem(BaseModel):
    row_id: int
    customer_label: str
    contract: str
    tenure: int
    monthly_charges: float
    payment_method: str
    churn_probability: float
    risk_band: Literal["CRITICAL", "HIGH", "MODERATE", "LOW"]
    outreach_priority: str
    annual_revenue_at_risk: float
    decision: Literal["churn_risk", "retained"]


class BatchScoreResponse(BaseModel):
    total_customers: int
    flagged_churn_risk: int
    critical_count: int
    avg_churn_probability: float
    total_mrr_at_risk: float
    total_annual_revenue_at_risk: float
    threshold: float
    results: list[BatchCustomerItem]
    latency_ms: float


class HealthResponse(BaseModel):
    status: str
    onnx_ready: bool
    champion_model: str
    input_name: str
    n_processed_features: int
    optimal_threshold: float
