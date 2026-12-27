export interface CustomerProfile {
  customer_label?: string;
  gender: string;
  SeniorCitizen: number;
  Partner: string;
  Dependents: string;
  tenure: number;
  PhoneService: string;
  MultipleLines: string;
  InternetService: string;
  OnlineSecurity: string;
  OnlineBackup: string;
  DeviceProtection: string;
  TechSupport: string;
  StreamingTV: string;
  StreamingMovies: string;
  Contract: string;
  PaperlessBilling: string;
  PaymentMethod: string;
  MonthlyCharges: number;
  TotalCharges?: number;
}

export interface RetentionAction {
  title: string;
  field: string;
  proposed_value: string;
  new_probability: number;
  risk_reduction_pts: number;
  projected_annual_mrr_saved: number;
}

export interface RiskDriver {
  factor: string;
  current_value: string;
  impact: "INCREASES_RISK" | "REDUCES_RISK" | "NEUTRAL";
  delta_pts: number;
}

export interface ScoreResponse {
  churn_probability: number;
  decision: "churn_risk" | "retained";
  risk_band: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  outreach_priority: string;
  threshold: number;
  monthly_revenue_at_risk: number;
  annual_revenue_at_risk: number;
  risk_drivers: RiskDriver[];
  recommended_actions: RetentionAction[];
  latency_ms: number;
}

export interface BatchCustomerItem {
  row_id: number;
  customer_label: string;
  contract: string;
  tenure: number;
  monthly_charges: number;
  payment_method: string;
  churn_probability: number;
  risk_band: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  outreach_priority: string;
  annual_revenue_at_risk: number;
  decision: "churn_risk" | "retained";
}

export interface BatchScoreResponse {
  total_customers: number;
  flagged_churn_risk: number;
  critical_count: number;
  avg_churn_probability: number;
  total_mrr_at_risk: number;
  total_annual_revenue_at_risk: number;
  threshold: number;
  results: BatchCustomerItem[];
  latency_ms: number;
}

export interface HealthResponse {
  status: string;
  onnx_ready: boolean;
  champion_model: string;
  input_name: string;
  n_processed_features: number;
  optimal_threshold: number;
}

export interface MetricsPayload {
  test_metrics?: {
    n_test_customers?: number;
    test_metrics?: { roc_auc?: number; pr_auc?: number; f1?: number };
    roc_auc_ci95?: [number, number];
  };
  leakage_audit?: {
    cross_split_md5_overlap?: number;
    duplicates_removed?: number;
  };
  onnx_validation?: {
    max_abs_diff?: number;
    median_ms_cpu?: number;
  };
}
