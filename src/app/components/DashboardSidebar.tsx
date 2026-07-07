import { useEffect, useState } from 'react';
import { Calendar, Leaf, Clock } from 'lucide-react';
import { paperlessProgram, eventsThisMonth } from '../data/tasks';

const NEON = "#2A9D5C";
const DIM  = "#1a5c38";

export function DashboardSidebar() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const months = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
  const timeStr = now.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

  return (
    <aside className="flex flex-col gap-4 w-full">

      {/* Clock */}
      <div className="rounded-2xl p-5 border" style={{ background: 'linear-gradient(135deg,#071810,#0d2318)', borderColor: `${NEON}20` }}>
        <div className="flex items-center gap-2 mb-3">
          <Clock className="size-4" style={{ color: NEON }} />
          <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: `${NEON}60` }}>Masa Semasa</span>
        </div>
        <div className="text-center">
          <div className="text-4xl font-black tracking-widest font-mono" style={{ color: NEON, textShadow: `0 0 20px ${NEON}60` }}>{timeStr}</div>
          <div className="text-xs mt-2" style={{ color: `${NEON}50` }}>{dateStr}</div>
          <div className="text-xs mt-1 font-medium" style={{ color: `${NEON}70` }}>Malaysia (MYT • UTC+8)</div>
        </div>
      </div>

      {/* Paperless Program */}
      <div className="rounded-2xl p-5 border" style={{ background: 'linear-gradient(135deg,#071810,#0d2318)', borderColor: `${NEON}20` }}>
        <div className="flex items-center gap-2 mb-4">
          <Leaf className="size-4" style={{ color: NEON }} />
          <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: `${NEON}60` }}>Program Tanpa Kertas</span>
        </div>
        <div className="flex items-end gap-3 mb-4">
          <span className="text-4xl font-black" style={{ color: NEON, textShadow: `0 0 16px ${NEON}50` }}>{paperlessProgram.current}%</span>
          <span className="text-xs mb-1" style={{ color: `${NEON}40` }}>/ {paperlessProgram.target}% Sasaran</span>
        </div>
        <div className="w-full rounded-full h-2.5 mb-4" style={{ background: `${NEON}15` }}>
          <div className="h-2.5 rounded-full" style={{
            width: `${paperlessProgram.current}%`,
            background: `linear-gradient(to right, ${DIM}, ${NEON})`,
            boxShadow: `0 0 8px ${NEON}60`,
          }} />
        </div>
        <div className="space-y-2">
          {paperlessProgram.milestones.map((m, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="size-4 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                style={{
                  background: m.done ? NEON : 'transparent',
                  border: `1px solid ${m.done ? NEON : `${NEON}25`}`,
                  color: m.done ? '#071810' : `${NEON}30`,
                  boxShadow: m.done ? `0 0 6px ${NEON}60` : 'none',
                }}>
                {m.done ? '✓' : ''}
              </div>
              <span className="text-xs" style={{ color: m.done ? `${NEON}90` : `${NEON}35` }}>{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Events */}
      <div className="rounded-2xl p-5 border flex-1" style={{ background: 'linear-gradient(135deg,#071810,#0d2318)', borderColor: `${NEON}20` }}>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="size-4" style={{ color: NEON }} />
          <span className="text-xs uppercase tracking-wider font-semibold" style={{ color: `${NEON}60` }}>Acara Bulan Ini</span>
        </div>
        <div className="space-y-2.5">
          {eventsThisMonth.map((ev, i) => (
            <div key={i} className="flex gap-3 items-start">
              <div className="flex-shrink-0">
                <div className="rounded-lg px-2 py-1 min-w-[42px] text-center" style={{ background: `${NEON}12`, border: `1px solid ${NEON}25` }}>
                  <span className="text-xs font-bold" style={{ color: NEON }}>{ev.date}</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs leading-tight" style={{ color: `${NEON}80` }}>{ev.title}</p>
                <span className="text-[10px] px-1.5 py-0.5 rounded border mt-1 inline-block"
                  style={{ background: `${NEON}10`, borderColor: `${NEON}25`, color: `${NEON}60` }}>
                  {ev.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </aside>
  );
}
