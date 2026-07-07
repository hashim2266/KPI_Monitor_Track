import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, CheckCircle2, Clock3, AlertCircle, Download, Save, Pencil, X } from 'lucide-react';
import { sections } from '../data/tasks';
import type { Task } from '../data/tasks';
import { sbUpdatePencapaian } from '../supabase';

const NEON  = "#2A9D5C";
const DIM   = "#145C34";
const GOLD  = "#C9A84C";
const DARK  = "#071810";
const TORCH = `0 0 0 1px rgba(42,157,92,0.30), 0 0 12px rgba(42,157,92,0.22)`;

// ── Derive status + peratusan live from pencapaian ──
function calcPct(pencapaian: number, sasaran: number, type: Task['type']): number {
  if (type === 'percent') return Math.min(pencapaian, 100);
  return sasaran > 0 ? Math.min(Math.round((pencapaian / sasaran) * 100), 100) : 0;
}
function calcStatus(pct: number): Task['status'] {
  if (pct >= 100) return 'Selesai';
  if (pct > 0) return 'Dalam Proses';
  return 'Belum Mula';
}

function StatusBadge({ status }: { status: Task['status'] }) {
  const map = { 'Selesai': { icon: <CheckCircle2 style={{width:11,height:11}}/>, op: 1 }, 'Dalam Proses': { icon: <Clock3 style={{width:11,height:11}}/>, op: 0.7 }, 'Belum Mula': { icon: <AlertCircle style={{width:11,height:11}}/>, op: 0.4 } };
  const { icon, op } = map[status];
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 8px', borderRadius:99, fontSize:10, fontWeight:600, border:`1px solid ${NEON}40`, background:`${NEON}10`, color:NEON, opacity:op }}>
      {icon}{status}
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{ flex:1, height:5, background:`${NEON}15`, borderRadius:99, overflow:'hidden' }}>
        <div style={{ height:'100%', width:`${value}%`, background:`linear-gradient(to right,${DIM},${NEON})`, boxShadow:`0 0 5px ${NEON}60`, borderRadius:99, transition:'width .3s' }} />
      </div>
      <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:700, color:NEON, minWidth:32, textAlign:'right' }}>{value}%</span>
    </div>
  );
}

export default function SectionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const section = sections.find(s => s.id === id);

  // Local editable pencapaian state
  const [values, setValues] = useState<Record<number, number>>(() => {
    const init: Record<number, number> = {};
    section?.tasks.forEach(t => { init[t.id] = t.pencapaian; });
    return init;
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState<number | null>(null);
  const [saved, setSaved] = useState<Set<number>>(new Set());

  const handleSave = useCallback(async (task: Task) => {
    const newPencapaian = values[task.id] ?? task.pencapaian;
    setSaving(task.id);
    await sbUpdatePencapaian(task.id, newPencapaian, 'ketua-seksyen');
    // Update the task in-memory (sections array is module-level, update pencapaian)
    task.pencapaian = newPencapaian;
    task.peratusan  = calcPct(newPencapaian, task.sasaran, task.type);
    task.status     = calcStatus(task.peratusan);
    setSaving(null);
    setSaved(prev => new Set([...prev, task.id]));
    setEditingId(null);
    setTimeout(() => setSaved(prev => { const n = new Set(prev); n.delete(task.id); return n; }), 2000);
  }, [values]);

  if (!section) {
    return (
      <div style={{ minHeight:'100vh', background:'#020d06', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'DM Sans',sans-serif" }}>
        <div style={{ textAlign:'center' }}>
          <p style={{ color:`${NEON}60`, fontSize:14 }}>Seksyen tidak dijumpai.</p>
          <button onClick={() => navigate('/')} style={{ marginTop:12, color:NEON, background:'none', border:'none', cursor:'pointer', fontSize:12 }}>← Kembali ke Dashboard</button>
        </div>
      </div>
    );
  }

  const live = section.tasks.map(t => ({
    ...t,
    pencapaian: values[t.id] ?? t.pencapaian,
    peratusan:  calcPct(values[t.id] ?? t.pencapaian, t.sasaran, t.type),
    status:     calcStatus(calcPct(values[t.id] ?? t.pencapaian, t.sasaran, t.type)),
  }));

  const done       = live.filter(t => t.status === 'Selesai').length;
  const inProg     = live.filter(t => t.status === 'Dalam Proses').length;
  const notStarted = live.filter(t => t.status === 'Belum Mula').length;
  const avg        = Math.round(live.reduce((s, t) => s + t.peratusan, 0) / live.length);

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(160deg,#020d06,#030f07,#020c05)', fontFamily:"'DM Sans',sans-serif" }}>

      {/* Header */}
      <header style={{ position:'sticky', top:0, zIndex:50, background:'rgba(2,12,6,0.92)', backdropFilter:'blur(24px)', borderBottom:`1px solid ${NEON}28`, padding:'0 24px' }}>
        <div style={{ maxWidth:1400, margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', height:44 }}>
          <div style={{ display:'flex', alignItems:'center', gap:14 }}>
            <button onClick={() => navigate('/')} style={{ display:'flex', alignItems:'center', gap:6, color:`${NEON}70`, background:'none', border:'none', cursor:'pointer', fontSize:12, fontWeight:600 }}>
              <ArrowLeft style={{ width:14, height:14 }} /> Dashboard
            </button>
            <div style={{ width:1, height:20, background:`${NEON}20` }} />
            <div>
              <span style={{ fontSize:9, fontWeight:700, letterSpacing:'0.12em', textTransform:'uppercase', color:GOLD }}>{section.name}</span>
              <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:14, fontWeight:700, color:'#e8f5ee', margin:0 }}>{section.fullName}</h1>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:10, color:`${NEON}60` }}>Kemaskini pencapaian di bawah</span>
            <button style={{ display:'flex', alignItems:'center', gap:6, padding:'5px 12px', borderRadius:8, background:`${NEON}0a`, border:`1px solid ${NEON}25`, color:`${NEON}80`, fontSize:11, cursor:'pointer' }}>
              <Download style={{ width:12, height:12 }} /> Eksport
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth:1400, margin:'0 auto', padding:'20px 24px' }}>

        {/* Summary cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:20 }}>
          {[
            { label:'Jumlah Tugasan', value:section.tasks.length, op:1 },
            { label:'Selesai',        value:done,       op:1    },
            { label:'Dalam Proses',   value:inProg,     op:0.7  },
            { label:'Belum Mula',     value:notStarted, op:0.4  },
            { label:'Purata %',       value:`${avg}%`,  op:1    },
          ].map(c => (
            <div key={c.label} style={{ background:'rgba(4,28,14,0.65)', backdropFilter:'blur(16px)', border:`1px solid ${NEON}28`, borderRadius:12, padding:'12px 16px', boxShadow:TORCH }}>
              <p style={{ fontSize:9, color:`${NEON}60`, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.08em' }}>{c.label}</p>
              <p style={{ fontFamily:"'DM Mono',monospace", fontSize:26, fontWeight:700, color:NEON, opacity:c.op, margin:0 }}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Task Form Table */}
        <div style={{ background:'rgba(4,28,14,0.65)', backdropFilter:'blur(16px)', border:`1px solid ${NEON}28`, borderRadius:16, overflow:'hidden', boxShadow:TORCH }}>
          <div style={{ padding:'14px 20px', borderBottom:`1px solid ${NEON}15`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:14, fontWeight:700, color:'#e8f5ee', margin:0 }}>
              Kemaskini Pencapaian KPI — {section.name}
            </h2>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:10, color:`${NEON}50` }}>{section.tasks.length} tugasan</span>
              <span style={{ fontSize:9, padding:'2px 8px', borderRadius:99, background:`${GOLD}12`, border:`1px solid ${GOLD}30`, color:GOLD }}>
                Klik ✏ untuk kemaskini
              </span>
            </div>
          </div>

          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
              <thead>
                <tr style={{ borderBottom:`1px solid ${NEON}15`, background:`${NEON}06` }}>
                  {[
                    { h:'Bil',        w:40,  align:'center' },
                    { h:'Sub SKU / Aktiviti', w:null, align:'left'   },
                    { h:'Unit',       w:70,  align:'center' },
                    { h:'Sasaran',    w:80,  align:'center' },
                    { h:'Pencapaian', w:130, align:'center' },
                    { h:'%',          w:140, align:'center' },
                    { h:'Status',     w:120, align:'center' },
                    { h:'Simpan',     w:70,  align:'center' },
                  ].map(col => (
                    <th key={col.h} style={{ padding:'10px 12px', textAlign:col.align as any, fontSize:9, fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:`${NEON}55`, whiteSpace:'nowrap', width:col.w ?? undefined }}>
                      {col.h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {live.map((task, i) => {
                  const isEditing = editingId === task.id;
                  const isSaving  = saving === task.id;
                  const wasSaved  = saved.has(task.id);

                  return (
                    <tr key={task.id}
                      style={{ borderBottom:`1px solid ${NEON}08`, background: wasSaved ? `${NEON}10` : isEditing ? `${NEON}08` : i%2===0 ? 'transparent' : `${NEON}03`, transition:'background .2s' }}
                    >
                      {/* Bil */}
                      <td style={{ padding:'8px 12px', textAlign:'center', fontFamily:"'DM Mono',monospace", fontSize:10, color:`${NEON}45` }}>{task.bil}</td>

                      {/* Aktiviti */}
                      <td style={{ padding:'8px 12px' }}>
                        <span style={{ fontSize:11, color:'#c8ddd0', lineHeight:1.5 }}>{task.aktiviti}</span>
                      </td>

                      {/* Unit */}
                      <td style={{ padding:'8px 12px', textAlign:'center' }}>
                        <span style={{ fontSize:10, color:`${NEON}60`, fontFamily:"'DM Mono',monospace" }}>{task.unit}</span>
                      </td>

                      {/* Sasaran */}
                      <td style={{ padding:'8px 12px', textAlign:'center' }}>
                        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:`${NEON}70`, fontWeight:600 }}>
                          {task.type === 'percent' ? `${task.sasaran}%` : task.sasaran}
                        </span>
                      </td>

                      {/* Pencapaian — editable input */}
                      <td style={{ padding:'6px 12px', textAlign:'center' }}>
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            max={task.type === 'percent' ? 100 : task.sasaran * 2}
                            value={values[task.id] ?? task.pencapaian}
                            autoFocus
                            onChange={e => setValues(prev => ({ ...prev, [task.id]: parseFloat(e.target.value) || 0 }))}
                            onKeyDown={e => { if (e.key === 'Enter') handleSave(task); if (e.key === 'Escape') setEditingId(null); }}
                            style={{ width:80, textAlign:'center', background:`${NEON}12`, border:`2px solid ${NEON}60`, borderRadius:7, padding:'5px 8px', fontSize:12, fontWeight:700, color:'#e8f5ee', outline:'none', fontFamily:"'DM Mono',monospace", boxShadow:`0 0 0 2px ${NEON}25` }}
                          />
                        ) : (
                          <button onClick={() => setEditingId(task.id)}
                            style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'4px 10px', borderRadius:7, background:`${NEON}0a`, border:`1px solid ${NEON}20`, color:`${NEON}85`, cursor:'pointer', fontSize:11, fontFamily:"'DM Mono',monospace", fontWeight:700, transition:'all .15s' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${NEON}18`; (e.currentTarget as HTMLElement).style.borderColor = `${NEON}40`; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${NEON}0a`; (e.currentTarget as HTMLElement).style.borderColor = `${NEON}20`; }}
                          >
                            {task.type === 'percent' ? `${values[task.id] ?? task.pencapaian}%` : `${values[task.id] ?? task.pencapaian} ${task.unit}`}
                            <Pencil style={{ width:9, height:9, opacity:0.5 }} />
                          </button>
                        )}
                      </td>

                      {/* Progress bar */}
                      <td style={{ padding:'8px 16px' }}>
                        <ProgressBar value={task.peratusan} />
                      </td>

                      {/* Status */}
                      <td style={{ padding:'8px 12px', textAlign:'center' }}>
                        <StatusBadge status={task.status} />
                      </td>

                      {/* Save button */}
                      <td style={{ padding:'6px 12px', textAlign:'center' }}>
                        {isEditing ? (
                          <div style={{ display:'flex', gap:4, justifyContent:'center' }}>
                            <button onClick={() => handleSave(task)} disabled={isSaving}
                              style={{ padding:'5px 10px', borderRadius:7, background:NEON, border:'none', color:DARK, fontSize:10, fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:4, opacity:isSaving?0.6:1 }}>
                              <Save style={{ width:10, height:10 }} />
                              {isSaving ? '...' : 'Simpan'}
                            </button>
                            <button onClick={() => setEditingId(null)}
                              style={{ padding:'5px 8px', borderRadius:7, background:`${NEON}10`, border:'none', color:`${NEON}70`, fontSize:10, cursor:'pointer' }}>
                              <X style={{ width:10, height:10 }} />
                            </button>
                          </div>
                        ) : wasSaved ? (
                          <span style={{ fontSize:10, color:NEON, fontWeight:700 }}>✓ Disimpan</span>
                        ) : (
                          <button onClick={() => setEditingId(task.id)}
                            style={{ padding:'4px 10px', borderRadius:7, background:'transparent', border:`1px solid ${NEON}20`, color:`${NEON}55`, fontSize:9, cursor:'pointer' }}>
                            <Pencil style={{ width:9, height:9, display:'inline' }} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer hint */}
          <div style={{ padding:'12px 20px', borderTop:`1px solid ${NEON}10`, display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:10, color:`${NEON}45` }}>💡 Klik nilai pencapaian untuk edit · Enter untuk simpan · Esc untuk batal</span>
            <span style={{ marginLeft:'auto', fontSize:9, color:`${NEON}35` }}>Data disimpan ke Supabase secara automatik</span>
          </div>
        </div>
      </div>
    </div>
  );
}
