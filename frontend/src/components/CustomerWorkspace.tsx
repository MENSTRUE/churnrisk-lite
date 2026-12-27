import { useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Clock, Download, RefreshCw, Sparkles, Wand2 } from "lucide-react";
import { DEFAULT_PROFILE } from "../hooks/useChurnCommand";
import { RiskGauge } from "./RiskGauge";
import type { CustomerProfile, ScoreResponse } from "../types/churn";

interface Props {
  score: ScoreResponse | null;
  loading: boolean;
  threshold: number;
  onThresholdChange: (t: number) => void;
  onScore: (profile: CustomerProfile, threshold: number) => void;
}

const ARCHETYPES: { label: string; profile: CustomerProfile }[] = [
  { label: "Flight-Risk Fiber", profile: DEFAULT_PROFILE },
  {
    label: "Loyal 2-Year VIP",
    profile: {
      ...DEFAULT_PROFILE,
      customer_label: "VIP-LOYAL-108",
      tenure: 58,
      Contract: "Two year",
      InternetService: "DSL",
      OnlineSecurity: "Yes",
      TechSupport: "Yes",
      PaymentMethod: "Credit card (automatic)",
      PaperlessBilling: "No",
      MonthlyCharges: 64.5,
      TotalCharges: 3741.0,
    },
  },
  {
    label: "Mid-Tenure Undecided",
    profile: {
      ...DEFAULT_PROFILE,
      customer_label: "MID-SAAS-319",
      tenure: 18,
      Contract: "Month-to-month",
      InternetService: "DSL",
      OnlineSecurity: "No",
      TechSupport: "Yes",
      PaymentMethod: "Bank transfer (automatic)",
      MonthlyCharges: 68.0,
      TotalCharges: 1224.0,
    },
  },
];

export function CustomerWorkspace({ score, loading, threshold, onThresholdChange, onScore }: Props) {
  const [profile, setProfile] = useState<CustomerProfile>(DEFAULT_PROFILE);

  function updateField<K extends keyof CustomerProfile>(key: K, val: CustomerProfile[K]) {
    const next = { ...profile, [key]: val };
    if (key === "tenure" || key === "MonthlyCharges") {
      next.TotalCharges = Number((Number(next.MonthlyCharges) * Math.max(1, Number(next.tenure))).toFixed(2));
    }
    setProfile(next);
  }

  function applyAction(field: string, proposedValue: string) {
    const next: CustomerProfile = { ...profile };
    if (field === "MonthlyCharges") {
      next.MonthlyCharges = Number(proposedValue);
      next.TotalCharges = Number((next.MonthlyCharges * Math.max(1, next.tenure)).toFixed(2));
    } else {
      (next as unknown as Record<string, unknown>)[field] = proposedValue;
    }
    setProfile(next);
    onScore(next, threshold);
  }

  function exportReport() {
    if (!score) return;
    const blob = new Blob([JSON.stringify({ customer: profile, assessment: score }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `churn_assessment_${profile.customer_label || "customer"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Quick Archetypes:</span>
          {ARCHETYPES.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => {
                setProfile(a.profile);
                onScore(a.profile, threshold);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="font-medium text-slate-500">Alert Threshold:</span>
          <input
            type="range"
            min={0.3}
            max={0.85}
            step={0.02}
            value={threshold}
            onChange={(e) => onThresholdChange(Number(e.target.value))}
            className="w-24 accent-indigo-600"
          />
          <span className="w-9 font-mono font-bold text-indigo-700">{Math.round(threshold * 100)}%</span>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Customer Attributes Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Subscriber Profile</h2>
            <span className="font-mono text-xs text-slate-400">{profile.customer_label}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-medium text-slate-600">Contract Type</span>
              <select
                value={profile.Contract}
                onChange={(e) => updateField("Contract", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option>Month-to-month</option>
                <option>One year</option>
                <option>Two year</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Payment Method</span>
              <select
                value={profile.PaymentMethod}
                onChange={(e) => updateField("PaymentMethod", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option>Electronic check</option>
                <option>Mailed check</option>
                <option>Bank transfer (automatic)</option>
                <option>Credit card (automatic)</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Tenure (Months)</span>
              <input
                type="number"
                min={0}
                max={120}
                value={profile.tenure}
                onChange={(e) => updateField("tenure", Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Monthly Charges ($)</span>
              <input
                type="number"
                step="0.5"
                min={10}
                value={profile.MonthlyCharges}
                onChange={(e) => updateField("MonthlyCharges", Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Internet Tier</span>
              <select
                value={profile.InternetService}
                onChange={(e) => updateField("InternetService", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-900"
              >
                <option>Fiber optic</option>
                <option>DSL</option>
                <option>No</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Paperless Billing</span>
              <select
                value={profile.PaperlessBilling}
                onChange={(e) => updateField("PaperlessBilling", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-900"
              >
                <option>Yes</option>
                <option>No</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Tech Support</span>
              <select
                value={profile.TechSupport}
                onChange={(e) => updateField("TechSupport", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-900"
              >
                <option>No</option>
                <option>Yes</option>
                <option>No internet service</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-medium text-slate-600">Online Security</span>
              <select
                value={profile.OnlineSecurity}
                onChange={(e) => updateField("OnlineSecurity", e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-slate-900"
              >
                <option>No</option>
                <option>Yes</option>
                <option>No internet service</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => onScore(profile, threshold)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Scoring with ONNX CPU..." : "Score Churn Risk & Generate Playbook"}
          </button>
        </div>

        {/* Right: Risk Gauge + Revenue at Risk + Counterfactual Playbook */}
        <div className="space-y-5 xl:col-span-7">
          {score ? (
            <>
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-12">
                <div className="flex items-center justify-center sm:col-span-5">
                  <RiskGauge probability={score.churn_probability} riskBand={score.risk_band} threshold={score.threshold} />
                </div>

                <div className="flex flex-col justify-between space-y-3 sm:col-span-7">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Outreach Priority</div>
                      <div className="mt-0.5 text-sm font-bold text-slate-900">{score.outreach_priority}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" /> {score.latency_ms} ms
                      </span>
                      <button
                        type="button"
                        onClick={exportReport}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                      >
                        <Download className="h-3 w-3" /> JSON
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[11px] text-slate-500">Monthly Rev at Risk</div>
                      <div className="mt-0.5 font-mono text-lg font-bold text-rose-600">
                        ${score.monthly_revenue_at_risk.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="text-[11px] text-slate-500">Annual Rev at Risk</div>
                      <div className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                        ${score.annual_revenue_at_risk.toFixed(0)}
                      </div>
                    </div>
                  </div>

                  {/* Top Local Drivers */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Local ONNX Sensitivity Drivers</div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      {score.risk_drivers.slice(0, 4).map((d) => (
                        <div key={d.factor} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5">
                          <span className="truncate font-medium text-slate-700">
                            {d.factor}: <span className="text-slate-500">{d.current_value}</span>
                          </span>
                          <span
                            className={`ml-1 inline-flex shrink-0 items-center font-mono font-bold ${
                              d.impact === "INCREASES_RISK"
                                ? "text-rose-600"
                                : d.impact === "REDUCES_RISK"
                                ? "text-emerald-600"
                                : "text-slate-400"
                            }`}
                          >
                            {d.impact === "INCREASES_RISK" && <ArrowUpRight className="h-3 w-3" />}
                            {d.impact === "REDUCES_RISK" && <ArrowDownRight className="h-3 w-3" />}
                            {d.delta_pts > 0 ? `+${d.delta_pts}` : d.delta_pts}pt
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Counterfactual Retention Playbook */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wand2 className="h-4 w-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900">One-Click Retention Playbook (Live ONNX Counterfactuals)</h3>
                  </div>
                  <span className="text-[11px] text-slate-500">Click an offer to apply &amp; re-score</span>
                </div>

                {score.recommended_actions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {score.recommended_actions.map((act) => (
                      <button
                        key={act.title}
                        type="button"
                        onClick={() => applyAction(act.field, act.proposed_value)}
                        className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-700">{act.title}</span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                            -{act.risk_reduction_pts} pts
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            New risk: <strong className="font-mono text-slate-800">{(act.new_probability * 100).toFixed(1)}%</strong>
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                            Save ${act.projected_annual_mrr_saved.toFixed(0)}/yr <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    Subscriber is already on an optimal retention posture. No urgent save intervention required.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-400">
              Scoring subscriber profile...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
