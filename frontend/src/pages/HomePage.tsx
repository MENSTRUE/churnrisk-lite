import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { CustomerWorkspace } from "../components/CustomerWorkspace";
import { OutreachQueue } from "../components/OutreachQueue";
import { SidebarRail } from "../components/SidebarRail";
import { useChurnCommand } from "../hooks/useChurnCommand";

export function HomePage() {
  const { health, metrics, score, batch, loading, error, runScore, runBatch } = useChurnCommand();
  const [activeView, setActiveView] = useState<"scorer" | "queue">("scorer");
  const [threshold, setThreshold] = useState(0.62);

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f7f9] text-slate-900 lg:flex-row">
      <SidebarRail
        activeView={activeView}
        onChangeView={setActiveView}
        health={health}
        metrics={metrics}
      />

      <main className="flex-1 p-5 lg:p-7">
        <div className="mx-auto max-w-6xl space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {activeView === "scorer" ? (
            <CustomerWorkspace
              score={score}
              loading={loading}
              threshold={threshold}
              onThresholdChange={setThreshold}
              onScore={runScore}
            />
          ) : (
            <OutreachQueue
              batch={batch}
              loading={loading}
              threshold={threshold}
              onRunBatch={runBatch}
            />
          )}
        </div>
      </main>
    </div>
  );
}
