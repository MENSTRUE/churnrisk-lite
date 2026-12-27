import type { BatchScoreResponse, CustomerProfile, HealthResponse, MetricsPayload, ScoreResponse } from "../types/churn";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health check failed (${res.status})`);
  return res.json();
}

export async function fetchMetrics(): Promise<MetricsPayload> {
  const res = await fetch(`${API_BASE}/api/v1/metrics`);
  if (!res.ok) throw new Error(`Metrics fetch failed (${res.status})`);
  return res.json();
}

export async function scoreCustomerApi(customer: CustomerProfile, threshold: number): Promise<ScoreResponse> {
  const res = await fetch(`${API_BASE}/api/v1/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customer, threshold }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Scoring failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function scoreBatchCsvApi(file: File, threshold: number): Promise<BatchScoreResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("threshold", String(threshold));
  const res = await fetch(`${API_BASE}/api/v1/batch-csv`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Batch CSV failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
