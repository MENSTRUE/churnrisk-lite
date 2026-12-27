interface Props {
  probability: number;
  riskBand: string;
  threshold: number;
}

export function RiskGauge({ probability, riskBand, threshold }: Props) {
  const pct = Math.max(0, Math.min(1, probability));
  const r = 74;
  const cx = 96;
  const cy = 92;
  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - pct);

  const color =
    riskBand === "CRITICAL"
      ? "#e11d48"
      : riskBand === "HIGH"
      ? "#ea580c"
      : riskBand === "MODERATE"
      ? "#d97706"
      : "#059669";

  // Threshold marker angle (left=PI, right=0)
  const thrAngle = Math.PI * (1 - Math.max(0.1, Math.min(0.95, threshold)));
  const tx1 = cx + (r - 10) * Math.cos(thrAngle);
  const ty1 = cy - (r - 10) * Math.sin(thrAngle);
  const tx2 = cx + (r + 10) * Math.cos(thrAngle);
  const ty2 = cy - (r + 10) * Math.sin(thrAngle);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 192 114" className="w-52">
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 320ms ease" }}
        />
        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#0f172a" strokeWidth="2.2" />
        <text x={cx} y={cy - 18} textAnchor="middle" className="fill-slate-900 text-2xl font-bold" fontSize="26">
          {(pct * 100).toFixed(1)}%
        </text>
        <text x={cx} y={cy + 2} textAnchor="middle" fill={color} fontSize="11" fontWeight="700">
          {riskBand} RISK
        </text>
      </svg>
      <div className="text-[11px] text-slate-500">Decision cut-off marker: {Math.round(threshold * 100)}%</div>
    </div>
  );
}
