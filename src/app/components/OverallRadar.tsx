import { sections } from '../data/tasks';

const SIZE = 200;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = 80;
const LEVELS = 4;

function polarToXY(angleDeg: number, radius: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

function polyPoints(values: number[], maxVal: number, r: number) {
  return values
    .map((v, i) => {
      const angle = (360 / values.length) * i;
      const pt = polarToXY(angle, (v / maxVal) * r);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');
}

export function OverallRadar() {
  const data = sections.map(s => ({
    label: s.name.replace('Seksyen ', 'S'),
    fullName: s.fullName,
    value: Math.round(s.tasks.reduce((sum, t) => sum + t.peratusan, 0) / s.tasks.length),
    color: s.color,
  }));

  const overall = Math.round(data.reduce((sum, d) => sum + d.value, 0) / data.length);
  const n = data.length;
  const angles = data.map((_, i) => (360 / n) * i);

  return (
    <div className="rounded-2xl p-5 h-full" style={{ background: 'transparent' }}>
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-bold text-sm" style={{ color: '#e8f5ee' }}>Prestasi Keseluruhan</h3>
        <span className="font-black text-xl" style={{ color: '#1B7A46' }}>{overall}%</span>
      </div>
      <p className="text-xs mb-3" style={{ color: '#6b7280' }}>Purata 4 Seksyen • {sections.reduce((a,s)=>a+s.tasks.length,0)} Tugasan</p>

      <div className="flex justify-center">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          {/* Grid rings */}
          {Array.from({ length: LEVELS }).map((_, li) => {
            const frac = (li + 1) / LEVELS;
            const pts = angles
              .map(a => {
                const pt = polarToXY(a, R * frac);
                return `${pt.x},${pt.y}`;
              })
              .join(' ');
            return (
              <polygon
                key={`grid-${li}`}
                points={pts}
                fill="none"
                stroke="rgba(27,122,70,0.15)"
                strokeWidth={1}
              />
            );
          })}

          {/* Axis lines */}
          {angles.map((a, i) => {
            const pt = polarToXY(a, R);
            return (
              <line
                key={`axis-${i}`}
                x1={CX} y1={CY}
                x2={pt.x} y2={pt.y}
                stroke="rgba(27,122,70,0.15)"
                strokeWidth={1}
              />
            );
          })}

          {/* Data polygon */}
          <polygon
            points={polyPoints(data.map(d => d.value), 100, R)}
            fill="rgba(27,122,70,0.12)"
            stroke="#1B7A46"
            strokeWidth={2}
          />

          {/* Data dots */}
          {data.map((d, i) => {
            const pt = polarToXY(angles[i], (d.value / 100) * R);
            return (
              <circle
                key={`dot-${i}`}
                cx={pt.x} cy={pt.y} r={4}
                fill="#1B7A46"
                stroke="#145C34"
                strokeWidth={1.5}
              />
            );
          })}

          {/* Labels */}
          {data.map((d, i) => {
            const labelR = R + 18;
            const pt = polarToXY(angles[i], labelR);
            return (
              <text
                key={`label-${i}`}
                x={pt.x} y={pt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#1B7A46"
                fontSize={10}
                fontWeight={600}
              >
                {d.label}
              </text>
            );
          })}

          {/* Value labels near dots */}
          {data.map((d, i) => {
            const valR = R + 5;
            const pt = polarToXY(angles[i], (d.value / 100) * R - valR);
            const dotPt = polarToXY(angles[i], (d.value / 100) * R);
            // Place value slightly inside the dot toward center
            const vx = CX + (dotPt.x - CX) * 0.72;
            const vy = CY + (dotPt.y - CY) * 0.72;
            return (
              <text
                key={`val-${i}`}
                x={vx} y={vy}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={d.color}
                fontSize={9}
                fontWeight={700}
              >
                {d.value}%
              </text>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-4 gap-1 mt-1">
        {data.map(d => (
          <div key={`leg-${d.label}`} className="text-center">
            <div className="text-xs font-bold" style={{ color: '#1B7A46' }}>{d.value}%</div>
            <div className="text-[10px]" style={{ color: '#6b7280' }}>{d.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
