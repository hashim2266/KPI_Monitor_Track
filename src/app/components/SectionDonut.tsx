import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router';
import type { Section } from '../data/tasks';

interface Props {
  section: Section;
  completion: number;
}

export function SectionDonut({ section, completion }: Props) {
  const navigate = useNavigate();
  const done = section.tasks.filter(t => t.status === 'Selesai').length;
  const inProgress = section.tasks.filter(t => t.status === 'Dalam Proses').length;
  const notStarted = section.tasks.filter(t => t.status === 'Belum Mula').length;
  const total = section.tasks.length;

  const donutData = [
    { value: completion },
    { value: Math.max(0, 100 - completion) },
  ];

  const ringColor = completion >= 60 ? '#2A9D5C' : '#1a5c38';

  return (
    <div
      onClick={() => navigate(`/section/${section.id}`)}
      className="p-5 cursor-pointer transition-all duration-300 group rounded-2xl"
      style={{ background: 'transparent', border: 'none' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: section.color }}>
            {section.name}
          </p>
          <h3 className="font-bold text-sm leading-tight" style={{ color: '#e8f5ee' }}>{section.fullName}</h3>
        </div>
        <span className="text-xs px-2 py-1 rounded-full text-white font-medium"
          style={{ backgroundColor: ringColor + '30', color: ringColor, border: `1px solid ${ringColor}40` }}>
          {completion >= 80 ? 'Baik' : completion >= 60 ? 'Sederhana' : 'Perlu Tindakan'}
        </span>
      </div>

      {/* Donut Chart — explicit px height to avoid 0x0 warning */}
      <div className="relative" style={{ height: 140 }}>
        <ResponsiveContainer width="100%" height={140}>
          <PieChart>
            <Pie
              data={donutData}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={78}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              strokeWidth={0}
              isAnimationActive={false}
            >
              <Cell key={`${section.id}-fill`} fill={ringColor} />
              <Cell key={`${section.id}-empty`} fill="rgba(255,255,255,0.05)" />
            </Pie>
            <Pie
              data={[{ value: 1 }]}
              cx="50%"
              cy="50%"
              innerRadius={82}
              outerRadius={84}
              dataKey="value"
              strokeWidth={0}
              isAnimationActive={false}
            >
              <Cell key={`${section.id}-ring`} fill={section.color + '30'} />
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-black" style={{ color: ringColor, fontFamily: "'DM Mono',monospace" }}>{completion}%</span>
          <span className="text-xs mt-1" style={{ color: '#6b7280' }}>Pencapaian</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 mt-2">
        <div className="text-center rounded-lg py-1.5" style={{ background: 'rgba(27,122,70,0.08)' }}>
          <p className="font-bold text-base" style={{ color: '#1B7A46' }}>{done}</p>
          <p className="text-xs" style={{ color: '#6b7280' }}>Selesai</p>
        </div>
        <div className="text-center rounded-lg py-1.5" style={{ background: 'rgba(27,122,70,0.05)' }}>
          <p className="font-bold text-base" style={{ color: '#145C34' }}>{inProgress}</p>
          <p className="text-xs" style={{ color: '#6b7280' }}>Berjalan</p>
        </div>
        <div className="text-center rounded-lg py-1.5" style={{ background: 'rgba(27,122,70,0.03)' }}>
          <p className="font-bold text-base" style={{ color: '#5a7a65' }}>{notStarted}</p>
          <p className="text-xs" style={{ color: '#6b7280' }}>Belum</p>
        </div>
      </div>

      <div className="mt-2 text-center">
        <p className="text-xs" style={{ color: '#9ca3af' }}>{total} tugasan</p>
        <p className="text-xs mt-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#1B7A46' }}>
          Klik untuk butiran →
        </p>
      </div>
    </div>
  );
}
