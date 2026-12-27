import { Download, Sparkles, Upload } from "lucide-react";
import type { BatchScoreResponse } from "../types/churn";

interface Props {
  batch: BatchScoreResponse | null;
  loading: boolean;
  threshold: number;
  onRunBatch: (file: File, threshold: number) => void;
}

const SAMPLE_SUBSCRIBERS_CSV = `customerID,gender,SeniorCitizen,Partner,Dependents,tenure,PhoneService,MultipleLines,InternetService,OnlineSecurity,OnlineBackup,DeviceProtection,TechSupport,StreamingTV,StreamingMovies,Contract,PaperlessBilling,PaymentMethod,MonthlyCharges,TotalCharges
SAAS-101,Female,0,No,No,2,Yes,Yes,Fiber optic,No,No,No,No,Yes,Yes,Month-to-month,Yes,Electronic check,98.50,197.00
SAAS-102,Male,1,No,No,4,Yes,Yes,Fiber optic,No,No,Yes,No,Yes,No,Month-to-month,Yes,Electronic check,91.20,364.80
SAAS-103,Female,0,Yes,No,11,Yes,No,Fiber optic,No,Yes,No,No,Yes,Yes,Month-to-month,Yes,Mailed check,86.40,950.40
SAAS-104,Male,0,Yes,Yes,34,Yes,Yes,DSL,Yes,Yes,Yes,Yes,No,No,One year,No,Bank transfer (automatic),64.20,2182.80
SAAS-105,Female,0,Yes,Yes,62,Yes,Yes,DSL,Yes,Yes,Yes,Yes,Yes,Yes,Two year,No,Credit card (automatic),78.10,4842.20
SAAS-106,Male,0,No,No,1,Yes,No,Fiber optic,No,No,No,No,No,Yes,Month-to-month,Yes,Electronic check,84.00,84.00
SAAS-107,Female,1,Yes,No,7,Yes,Yes,Fiber optic,No,No,No,No,Yes,Yes,Month-to-month,Yes,Electronic check,102.30,716.10
SAAS-108,Male,0,Yes,No,48,Yes,No,No,No internet service,No internet service,No internet service,No internet service,No internet service,No internet service,Two year,No,Credit card (automatic),24.50,1176.00`;

export function OutreachQueue({ batch, loading, threshold, onRunBatch }: Props) {
  function loadSample() {
    const f = new File([SAMPLE_SUBSCRIBERS_CSV], "sample_saas_subscribers.csv", { type: "text/csv" });
    onRunBatch(f, threshold);
  }

  function exportCsv() {
    if (!batch) return;
    const header = "customer_label,contract,tenure,monthly_charges,payment_method,churn_probability,risk_band,outreach_priority,annual_revenue_at_risk,decision";
    const rows = batch.results.map(
      (r) =>
        `"${r.customer_label}","${r.contract}",${r.tenure},${r.monthly_charges},"${r.payment_method}",${r.churn_probability},${r.risk_band},"${r.outreach_priority}",${r.annual_revenue_at_risk},${r.decision}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "churn_outreach_priority_queue_day74.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Batch Outreach Priority Queue</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Upload customer CSV to rank accounts by <strong>Annual Revenue at Risk</strong> &amp; ONNX churn probability.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={loadSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample Cohort (8 accounts)
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            <Upload className="h-3.5 w-3.5" />
            Upload CSV
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onRunBatch(f, threshold);
              }}
            />
          </label>
          {batch && (
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
            >
              <Download className="h-3.5 w-3.5" />
              Export Outreach CSV
            </button>
          )}
        </div>
      </div>

      {batch ? (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Accounts Scored</div>
              <div className="mt-1 font-mono text-2xl font-bold text-slate-900">{batch.total_customers}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Flagged Churn Risk</div>
              <div className="mt-1 font-mono text-2xl font-bold text-rose-600">{batch.flagged_churn_risk}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Annual Revenue at Risk</div>
              <div className="mt-1 font-mono text-2xl font-bold text-amber-600">
                ${batch.total_annual_revenue_at_risk.toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Batch Latency</div>
              <div className="mt-1 font-mono text-2xl font-bold text-indigo-600">{batch.latency_ms} ms</div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Contract</th>
                  <th className="px-4 py-3">Tenure</th>
                  <th className="px-4 py-3">MRR</th>
                  <th className="px-4 py-3">Churn Prob</th>
                  <th className="px-4 py-3">Annual Risk</th>
                  <th className="px-4 py-3">Outreach Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batch.results.map((r) => (
                  <tr key={r.row_id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">{r.customer_label}</td>
                    <td className="px-4 py-2.5 text-slate-600">{r.contract}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">{r.tenure}m</td>
                    <td className="px-4 py-2.5 font-mono text-slate-700">${r.monthly_charges.toFixed(2)}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-900">{(r.churn_probability * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 font-mono font-semibold text-rose-600">
                      ${r.annual_revenue_at_risk.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          r.risk_band === "CRITICAL"
                            ? "bg-rose-100 text-rose-800"
                            : r.risk_band === "HIGH"
                            ? "bg-orange-100 text-orange-800"
                            : r.risk_band === "MODERATE"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {r.outreach_priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-center text-slate-500">
          <p className="text-sm font-semibold text-slate-700">No Cohort Scored Yet</p>
          <p className="mt-1 text-xs">Click <strong>Load Sample Cohort</strong> or upload a subscriber CSV to generate a ranked outreach queue.</p>
        </div>
      )}
    </div>
  );
}
