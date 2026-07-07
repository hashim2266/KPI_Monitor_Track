import { useEffect, useRef, useState } from "react";
import { sections } from "../data/tasks";

const NEON = "#2A9D5C";
const DARK = "#071810";
const W = 600;
const H = 200;
const PAD = { top: 16, right: 16, bottom: 32, left: 40 };
const CHART_W = W - PAD.left - PAD.right;
const CHART_H = H - PAD.top - PAD.bottom;
const N = 5;
const BAR_GAP = 24;
const BAR_W = (CHART_W - BAR_GAP * (N - 1)) / N;

function avgCompletion(s: typeof sections[0]) {
  return Math.round(s.tasks.reduce((sum, t) => sum + t.peratusan, 0) / s.tasks.length);
}

export function MainChart() {
  const [progress, setProgress] = useState(0); // 0→1 for bar grow animation
  const [scanX, setScanX] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pulse, setPulse] = useState(0);
  const rafRef = useRef<number>(0);
  const startRef = useRef<number>(0);

  const data = sections.map(s => ({
    name: s.name.replace("Seksyen ", "S"),
    value: avgCompletion(s),
  }));

  // Grow animation on mount
  useEffect(() => {
    let cancelled = false;
    const duration = 1200;
    const tick = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const t = Math.min((ts - startRef.current) / duration, 1);
      // ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      if (!cancelled) {
        setProgress(eased);
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(rafRef.current); };
  }, []);

  // Scanner sweep loop
  useEffect(() => {
    let cancelled = false;
    const duration = 2400;
    let start = 0;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const t = ((ts - start) % duration) / duration;
      if (!cancelled) {
        setScanX(t * CHART_W);
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(rafRef.current); };
  }, []);

  // Pulse glow cycle
  useEffect(() => {
    let cancelled = false;
    const duration = 1800;
    let start = 0;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const t = ((ts - start) % duration) / duration;
      if (!cancelled) {
        setPulse(Math.sin(t * Math.PI * 2) * 0.5 + 0.5); // 0→1→0
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { cancelled = true; cancelAnimationFrame(rafRef.current); };
  }, []);

  const yTicks = [0, 25, 50, 75, 100];

  return (
    <div style={{
      background: DARK,
      border: `1px solid ${NEON}22`,
      borderRadius: 20,
      padding: "20px 20px 16px",
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ color: NEON, fontWeight: 800, fontSize: 13, letterSpacing: "0.05em" }}>
          Prestasi Keseluruhan — 5 Seksyen
        </span>
        <span style={{
          color: NEON, fontSize: 11, fontWeight: 600,
          background: `${NEON}12`, border: `1px solid ${NEON}30`,
          borderRadius: 99, padding: "2px 10px",
          boxShadow: `0 0 ${8 + pulse * 8}px ${NEON}${Math.round(20 + pulse * 30).toString(16)}`,
        }}>● LIVE</span>
      </div>
      <p style={{ color: `${NEON}40`, fontSize: 11, marginBottom: 12 }}>Hover untuk sorotan</p>

      {/* SVG Chart */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        <defs>
          {/* Bar gradient — base: dark green shades only */}
          <linearGradient id="mc-g-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a5c38" stopOpacity="1" />
            <stop offset="60%" stopColor="#0d3320" stopOpacity="1" />
            <stop offset="100%" stopColor={DARK} stopOpacity="1" />
          </linearGradient>
          {/* Bar gradient — active: neon → mid → dark */}
          <linearGradient id="mc-g-active" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={NEON} stopOpacity="0.5" />
            <stop offset="50%" stopColor={NEON} stopOpacity="0.4" />
            <stop offset="100%" stopColor={DARK} stopOpacity="1" />
          </linearGradient>
          {/* Scanner gradient */}
          <linearGradient id="mc-g-scan" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={NEON} stopOpacity="0" />
            <stop offset="50%" stopColor={NEON} stopOpacity="0.6" />
            <stop offset="100%" stopColor={NEON} stopOpacity="0" />
          </linearGradient>
          {/* Neon glow filter */}
          <filter id="mc-f-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feFlood floodColor={NEON} floodOpacity="0.9" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Soft always-on glow */}
          <filter id="mc-f-soft" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feFlood floodColor={NEON} floodOpacity="0.35" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Scanner glow */}
          <filter id="mc-f-scan">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* Chart area clip */}
        <g transform={`translate(${PAD.left},${PAD.top})`}>

          {/* Grid lines */}
          {yTicks.map(tick => {
            const y = CHART_H - (tick / 100) * CHART_H;
            return (
              <g key={`grid-${tick}`}>
                <line
                  x1={0} y1={y} x2={CHART_W} y2={y}
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth={1}
                />
                <text x={-6} y={y} textAnchor="end" dominantBaseline="middle"
                  fill={`${NEON}40`} fontSize={9} fontFamily="monospace">
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((d, i) => {
            const x = i * (BAR_W + BAR_GAP);
            const fullH = (d.value / 100) * CHART_H;
            const animH = fullH * progress;
            const y = CHART_H - animH;
            const isHov = hovered === i;
            const glowIntensity = isHov ? 1 : 0.3 + pulse * 0.2;

            return (
              <g key={`bar-${i}`}>
                {/* Glow bloom behind bar */}
                <rect
                  x={x - 4} y={y - 4}
                  width={BAR_W + 8} height={animH + 4}
                  rx={8}
                  fill={isHov ? NEON : NEON}
                  opacity={glowIntensity * 0.15}
                  filter="url(#mc-f-soft)"
                />

                {/* Bar fill */}
                <rect
                  x={x} y={y}
                  width={BAR_W} height={animH}
                  rx={6}
                  fill={isHov ? "url(#mc-g-active)" : "url(#mc-g-base)"}
                  filter={isHov ? "url(#mc-f-glow)" : "url(#mc-f-soft)"}
                />

                {/* Neon top cap */}
                <rect
                  x={x} y={y}
                  width={BAR_W} height={3}
                  rx={3}
                  fill={NEON}
                  opacity={isHov ? 1 : 0.5 + pulse * 0.5}
                  filter="url(#mc-f-soft)"
                />

                {/* Left edge neon line — always on, pulses */}
                <line
                  x1={x} y1={y} x2={x} y2={y + animH}
                  stroke={NEON}
                  strokeWidth={isHov ? 2.5 : 1.5}
                  opacity={isHov ? 1 : 0.55 + pulse * 0.45}
                  filter="url(#mc-f-soft)"
                />
                {/* Right edge neon line */}
                <line
                  x1={x + BAR_W} y1={y} x2={x + BAR_W} y2={y + animH}
                  stroke={NEON}
                  strokeWidth={isHov ? 2.5 : 1.5}
                  opacity={isHov ? 1 : 0.55 + pulse * 0.45}
                  filter="url(#mc-f-soft)"
                />

                {/* Value label on hover */}
                {isHov && (
                  <g>
                    <rect
                      x={x + BAR_W / 2 - 20} y={y - 24}
                      width={40} height={18}
                      rx={5}
                      fill="#071810"
                      stroke={NEON}
                      strokeWidth={1}
                    />
                    <text
                      x={x + BAR_W / 2} y={y - 15}
                      textAnchor="middle" dominantBaseline="middle"
                      fill={NEON} fontSize={10} fontWeight={700} fontFamily="monospace"
                    >
                      {d.value}%
                    </text>
                  </g>
                )}

                {/* X label */}
                <text
                  x={x + BAR_W / 2} y={CHART_H + 14}
                  textAnchor="middle"
                  fill={isHov ? NEON : `${NEON}60`}
                  fontSize={11} fontWeight={700} fontFamily="monospace"
                >
                  {d.name}
                </text>

                {/* Hit area */}
                <rect
                  x={x} y={0}
                  width={BAR_W} height={CHART_H}
                  fill="transparent"
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                />
              </g>
            );
          })}

          {/* Scanner sweep line */}
          <g opacity={0.7}>
            <rect
              x={scanX - 16} y={0}
              width={32} height={CHART_H}
              fill="url(#mc-g-scan)"
              filter="url(#mc-f-scan)"
            />
            <line
              x1={scanX} y1={0} x2={scanX} y2={CHART_H}
              stroke={NEON}
              strokeWidth={1}
              opacity={0.6}
            />
          </g>

          {/* Bottom baseline */}
          <line
            x1={0} y1={CHART_H} x2={CHART_W} y2={CHART_H}
            stroke={`${NEON}30`} strokeWidth={1}
          />
        </g>
      </svg>

      {/* Bottom value row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4, marginTop: 8 }}>
        {data.map((d, i) => (
          <div key={`val-${i}`} style={{ textAlign: "center" }}>
            <div style={{
              color: hovered === i ? NEON : `${NEON}60`,
              fontSize: 13, fontWeight: 800, fontFamily: "monospace",
              textShadow: hovered === i ? `0 0 12px ${NEON}` : "none",
              transition: "all 0.2s",
            }}>
              {Math.round(d.value * progress)}%
            </div>
            <div style={{ color: `${NEON}30`, fontSize: 10 }}>{d.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
