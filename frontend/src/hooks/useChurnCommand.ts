import { useEffect, useState } from "react";
import { fetchHealth, fetchMetrics, scoreBatchCsvApi, scoreCustomerApi } from "../services/api";
import type { BatchScoreResponse, CustomerProfile, HealthResponse, MetricsPayload, ScoreResponse } from "../types/churn";

export const DEFAULT_PROFILE: CustomerProfile = {
  customer_label: "ACME-SUB-042",
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 3,
  PhoneService: "Yes",
  MultipleLines: "Yes",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "Yes",
  StreamingMovies: "Yes",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 94.8,
  TotalCharges: 284.4,
};

export function useChurnCommand() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [score, setScore] = useState<ScoreResponse | null>(null);
  const [batch, setBatch] = useState<BatchScoreResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
        return scoreCustomerApi(DEFAULT_PROFILE, h.optimal_threshold ?? 0.62);
      })
      .then((res) => setScore(res))
      .catch(() => setHealth(null));
  }, []);

  async function runScore(profile: CustomerProfile, threshold: number) {
    setLoading(true);
    setError(null);
    try {
      const data = await scoreCustomerApi(profile, threshold);
      setScore(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to score customer");
    } finally {
      setLoading(false);
    }
  }

  async function runBatch(file: File, threshold: number) {
    setLoading(true);
    setError(null);
    try {
      const data = await scoreBatchCsvApi(file, threshold);
      setBatch(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to score CSV batch");
    } finally {
      setLoading(false);
    }
  }

  return { health, metrics, score, batch, loading, error, runScore, runBatch };
}
