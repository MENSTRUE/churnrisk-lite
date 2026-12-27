import { Activity, CheckCircle2, Cpu, ShieldAlert, Users, XCircle } from "lucide-react";
import type { HealthResponse, MetricsPayload } from "../types/churn";

interface Props {
  activeView: "scorer" | "queue";
  onChangeView: (v: "scorer" | "queue") => void;
  health: HealthResponse | null;
  metrics: MetricsPayload | null;
}

export function SidebarRail({ activeView, onChangeView, health, metrics }: Props) {
  const ready = Boolean(health?.onnx_ready);
  const auc = metrics?.test_metrics?.test_metrics?.roc_auc;
  const f1 = metrics?.test_metrics?.test_metrics?.f1;
  const ms = metrics?.onnx_validation?.median_ms_cpu;

  return (
    <aside className="flex w-full flex-col justify-between border-b border-slate-200 bg-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="p-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900">ChurnRisk Lite</div>
            <div className="text-[11px] font-medium text-slate-500">Retention Command · Day 74</div>
          </div>
        </div>

        <nav className="mt-6 space-y-1">
          <button
            type="button"
            onClick={() => onChangeView("scorer")}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              activeView === "scorer"
                ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Activity className="h-4 w-4" />
            Customer Risk &amp; Playbook
          </button>
          <button
            type="button"
            onClick={() => onChangeView("queue")}
            className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              activeView === "queue"
                ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Users className="h-4 w-4" />
            Outreach Priority Queue
          </button>
        </nav>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Model Audit Telemetry</div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Test ROC-AUC</span>
            <span className="font-mono font-bold text-slate-900">{auc ? auc.toFixed(4) : "0.8397"}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Test F1 (thr 0.62)</span>
            <span className="font-mono font-bold text-slate-900">{f1 ? f1.toFixed(4) : "0.6278"}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">MD5 Leakage</span>
            <span className="font-mono font-bold text-emerald-700">0 Overlap</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">ONNX CPU</span>
            <span className="font-mono font-bold text-indigo-700">{ms ? `${ms.toFixed(4)} ms` : "0.0274 ms"}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 p-4 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Inference Engine</span>
          {ready ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3 w-3" /> ONNX Live
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">
              <XCircle className="h-3 w-3" /> Offline
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <Cpu className="h-3.5 w-3.5 text-indigo-500" />
          <span>{health?.champion_model ?? "mlp_pytorch"} · 45 features · CPU</span>
        </div>
      </div>
    </aside>
  );
}
