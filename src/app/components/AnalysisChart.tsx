import { useState, useEffect, useRef } from "react";
import { sections, sectionAnalysis } from "../data/tasks";

// Per-section colors — distinct but within the green/gold palette
const SEC_COLORS = ["#2A9D5C", "#C9A84C", "#5DBEAA", "#A8D87A"];
const SEC_GLOWS  = ["#2A9D5C80", "#C9A84C80", "#5DBEAA80", "#A8D87A80"];

const METRICS = [
  { key: "complexity"  as const, label: "Kompleksiti Tugasan",   unit: "%" },
  { key: "kakitangan"  as const, label: "Jumlah Kakitangan",     unit: "org" },
  { key: "masaPatuh"   as const, label: "Pematuhan Masa",        unit: "%" },
];

const MONTHS = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun"];
const W = 680;
const H = 200;
const PAD = { top: 22, right: 20, bottom: 36, left: 44 };
const CW = W - PAD.left - PAD.right;
const CH = H - PAD.top - PAD.bottom;
type MetricKey = "complexity" | "kakitangan" | "masaPatuh";
type SectionKey = "s1" | "s2" | "s3" | "s4";
const SEC_KEYS: SectionKey[] = ["s1", "s2", "s3", "s4"];

// For kakitangan, max headcount across all sections (for normalising to 0-100 on chart)
const MAX_KAKITANGAN = 25;

function xPos(i: number) { return (i / (MONTHS.length - 1)) * CW; }
function yPos(v: number) { return CH - (v / 100) * CH; }

function buildPath(vals: number[]) {
  // Smooth bezier-like path using cubic segments
  if (vals.length < 2) return "";
  let d = `M ${xPos(0)} ${yPos(vals[0])}`;
  for (let i = 1; i < vals.length; i++) {
    const cpx = xPos(i - 0.5);
    const cpy1 = yPos(vals[i - 1]);
    const cpy2 = yPos(vals[i]);
    d += ` C ${cpx} ${cpy1}, ${cpx} ${cpy2}, ${xPos(i)} ${yPos(vals[i])}`;
  }
  return d;
}

function areaPath(vals: number[]) {
  const line = buildPath(vals);
  return `${line} L ${xPos(vals.length - 1)} ${CH} L ${xPos(0)} ${CH} Z`;
}

export function AnalysisChart() {
  const [activeMetric, setActiveMetric] = useState<MetricKey>("complexity");
  const [time, setTime]                 = useState(0);
  const [scanX, setScanX]               = useState(0);
  const [tooltip, setTooltip]           = useState<{ x: number; y: number; month: string; vals: number[] } | null>(null);
  const rafRef  = useRef<number>(0);
  const startRef = useRef<number>(0);

  // Continuous animation loop
  useEffect(() => {
    let cancelled = false;
    const tick = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = (ts - startRef.current) / 1000; // seconds
      setTime(elapsed);
      setScanX(((elapsed * 40) % CW)); // scanner sweeps at 40px/s
      if (!cancelled) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(rafRef.current); };
  }, []);

  // Normalise kakitangan to 0-100 for chart display; other metrics already 0-100
  const normalise = (val: number) =>
    activeMetric === "kakitangan" ? Math.round((val / MAX_KAKITANGAN) * 100) : val;

  // Animate values: each section has a small sinusoidal breathing offset
  const animatedVals = SEC_KEYS.map((sk, si) => {
    const monthly = sectionAnalysis[sk].monthly;
    return monthly.map((d, mi) => {
      const base = normalise(d[activeMetric]);
      const phase = si * 1.2 + mi * 0.7;
      const wave  = Math.sin(time * 1.5 + phase) * 2.5;
      return Math.max(0, Math.min(100, base + wave));
    });
  });

  return (
    <div style={{ padding: "12px 16px 10px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#e8f5ee", fontFamily: "'Playfair Display',serif", marginBottom: 2 }}>
            Analisis Operasi — Jan hingga Jun 2026
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            {sections.map((sec, si) => (
              <div key={sec.id} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <svg width={24} height={10}>
                  <line x1={0} y1={5} x2={24} y2={5} stroke={SEC_COLORS[si]} strokeWidth={2.5} />
                  <circle cx={12} cy={5} r={3} fill={SEC_COLORS[si]} style={{ filter: `drop-shadow(0 0 3px ${SEC_COLORS[si]})` }} />
                </svg>
                <span style={{ fontSize: 9, fontWeight: 600, color: SEC_COLORS[si] }}>
                  {sec.name.replace("Seksyen ", "S")}
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* Metric selector */}
        <div style={{ display: "flex", gap: 4 }}>
          {METRICS.map(m => (
            <button key={m.key} onClick={() => setActiveMetric(m.key)}
              style={{
                padding: "4px 10px", borderRadius: 99, fontSize: 9, fontWeight: 600,
                cursor: "pointer", transition: "all .18s",
                background: activeMetric === m.key ? "#2A9D5C" : "rgba(42,157,92,0.08)",
                color: activeMetric === m.key ? "#fff" : "#2A9D5C",
                border: `1px solid ${activeMetric === m.key ? "#2A9D5C" : "rgba(42,157,92,0.20)"}`,
                boxShadow: activeMetric === m.key ? "0 2px 12px rgba(42,157,92,0.35)" : "none",
              }}>
              {m.label.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Chart */}
      <div style={{ position: "relative" }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", overflow: "visible" }}
          onMouseLeave={() => setTooltip(null)}>
          <defs>
            {SEC_KEYS.map((_, si) => (
              <linearGradient key={`ag-${si}`} id={`ag-${si}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SEC_COLORS[si]} stopOpacity="0.18" />
                <stop offset="100%" stopColor={SEC_COLORS[si]} stopOpacity="0.01" />
              </linearGradient>
            ))}
            <linearGradient id="scan-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2A9D5C" stopOpacity="0" />
              <stop offset="50%" stopColor="#2A9D5C" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#2A9D5C" stopOpacity="0" />
            </linearGradient>
            {SEC_KEYS.map((_, si) => (
              <filter key={`gf-${si}`} id={`gf-${si}`} x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            ))}
            <filter id="scan-blur"><feGaussianBlur stdDeviation="4" /></filter>
          </defs>

          <g transform={`translate(${PAD.left},${PAD.top})`}>
            {/* Grid */}
            {[0, 25, 50, 75, 100].map(tick => {
              const y = yPos(tick);
              return (
                <g key={tick}>
                  <line x1={0} y1={y} x2={CW} y2={y}
                    stroke={tick === 0 ? "rgba(42,157,92,0.30)" : "rgba(255,255,255,0.04)"}
                    strokeWidth={tick === 0 ? 1.5 : 1}
                    strokeDasharray={tick === 0 ? undefined : "4,4"} />
                  <text x={-6} y={y} textAnchor="end" dominantBaseline="middle"
                    fill="rgba(42,157,92,0.65)" fontSize={8} fontFamily="'DM Mono',monospace">{tick}%</text>
                </g>
              );
            })}

            {/* Month labels */}
            {MONTHS.map((m, i) => (
              <text key={m} x={xPos(i)} y={CH + 18} textAnchor="middle"
                fill="rgba(42,157,92,0.75)" fontSize={9} fontFamily="'DM Mono',monospace" fontWeight={600}>{m}</text>
            ))}

            {/* Area fills */}
            {animatedVals.map((vals, si) => (
              <path key={`area-${si}`} d={areaPath(vals)} fill={`url(#ag-${si})`} />
            ))}

            {/* Lines */}
            {animatedVals.map((vals, si) => (
              <path key={`line-${si}`}
                d={buildPath(vals)}
                fill="none"
                stroke={SEC_COLORS[si]}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={`url(#gf-${si})`}
              />
            ))}

            {/* Animated pulsing dots */}
            {animatedVals.map((vals, si) =>
              vals.map((v, mi) => {
                // Pulse: each dot grows/shrinks at its own rhythm
                const phase = si * 1.1 + mi * 0.8;
                const pulse = 3 + Math.sin(time * 2.5 + phase) * 1.2;
                return (
                  <circle key={`dot-${si}-${mi}`}
                    cx={xPos(mi)} cy={yPos(v)} r={pulse}
                    fill={SEC_COLORS[si]}
                    stroke="#071810"
                    strokeWidth={1.5}
                    style={{ filter: `drop-shadow(0 0 ${4 + Math.sin(time * 2.5 + phase)}px ${SEC_COLORS[si]})` }}
                  />
                );
              })
            )}

            {/* Scanner sweep */}
            <g opacity={0.65}>
              <rect x={scanX - 18} y={0} width={36} height={CH}
                fill="url(#scan-grad)" filter="url(#scan-blur)" />
              <line x1={scanX} y1={0} x2={scanX} y2={CH}
                stroke="#2A9D5C" strokeWidth={1} opacity={0.5} />
            </g>

            {/* Hover detection columns */}
            {MONTHS.map((month, i) => (
              <rect key={`hov-${i}`}
                x={xPos(i) - CW / (MONTHS.length * 2)} y={0}
                width={CW / MONTHS.length} height={CH}
                fill="transparent" style={{ cursor: "crosshair" }}
                onMouseEnter={e => {
                  const rect = (e.target as SVGElement).closest("svg")!.getBoundingClientRect();
                  setTooltip({
                    x: (PAD.left + xPos(i)) * (rect.width / W) + rect.left,
                    y: rect.top + 10,
                    month,
                    vals: SEC_KEYS.map((sk) => sectionAnalysis[sk].monthly[i][activeMetric]),
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            ))}

            <line x1={0} y1={CH} x2={CW} y2={CH} stroke="rgba(42,157,92,0.25)" strokeWidth={1} />
          </g>
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div style={{
            position: "fixed", left: tooltip.x, top: tooltip.y,
            transform: "translate(-50%,-100%)", pointerEvents: "none", zIndex: 9999,
            background: "rgba(7,24,16,0.96)", border: "1px solid rgba(42,157,92,0.40)",
            borderRadius: 12, padding: "10px 14px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            minWidth: 150,
          }}>
            <p style={{ fontSize: 9, color: "rgba(42,157,92,0.70)", marginBottom: 8, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Mono',monospace" }}>
              {tooltip.month} 2026
            </p>
            {sections.map((sec, si) => (
              <div key={sec.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5, gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: SEC_COLORS[si], flexShrink: 0, boxShadow: `0 0 5px ${SEC_COLORS[si]}` }} />
                  <span style={{ fontSize: 9, color: SEC_COLORS[si], fontWeight: 600 }}>{sec.name.replace("Seksyen ", "S")}</span>
                </div>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 600, color: "#e8f5ee" }}>
                  {tooltip.vals[si]}{activeMetric === "kakitangan" ? " org" : "%"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom summary — latest value per section */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginTop: 8 }}>
        {sections.map((sec, si) => {
          const latest = sectionAnalysis[SEC_KEYS[si]].monthly.at(-1)![activeMetric];
          const first  = sectionAnalysis[SEC_KEYS[si]].monthly[0][activeMetric];
          const delta  = latest - first;
          const unit   = activeMetric === "kakitangan" ? " org" : "%";
          return (
            <div key={sec.id} style={{
              background: `${SEC_COLORS[si]}08`, border: `1px solid ${SEC_COLORS[si]}22`,
              borderLeft: `3px solid ${SEC_COLORS[si]}`,
              borderRadius: 8, padding: "8px 10px",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <p style={{ fontSize: 8, color: `${SEC_COLORS[si]}80`, fontWeight: 700, marginBottom: 1 }}>
                  {sec.name.replace("Seksyen ", "S")}
                </p>
                <p style={{ fontFamily: "'DM Mono',monospace", fontSize: 18, fontWeight: 600, color: SEC_COLORS[si] }}>{latest}{unit}</p>
              </div>
              <span style={{
                fontSize: 9, fontWeight: 700, fontFamily: "'DM Mono',monospace",
                color: delta >= 0 ? "#2A9D5C" : "#b85c38",
                background: delta >= 0 ? "rgba(42,157,92,0.12)" : "rgba(184,92,56,0.12)",
                padding: "2px 7px", borderRadius: 99,
              }}>
                {delta >= 0 ? "+" : ""}{delta}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
