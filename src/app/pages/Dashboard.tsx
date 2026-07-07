import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, ChevronRight, Calendar, Leaf, Clock, Search, BookOpen, FileText, ExternalLink, CheckCircle2, Upload, Trash2, Pencil, X, Users, LogOut, UserCheck, UserX, Download } from 'lucide-react';
import { getAuth, logout, isSuperAdmin, getRequests, approveRequest, rejectRequest, cacheRequests, type AccessRequest } from '../auth';
import { sbGetRequests, sbSubmitRequest, sbApproveRequest, sbRejectRequest, sbGetReports, sbUploadReport, sbUpdateReport, sbDeleteReport, type DbMeetingReport } from '../supabase';
import { sections, eventsThisMonth, paperlessProgram } from '../data/tasks';
// SectionDonut removed — replaced by Section3DDonut below
import { OverallRadar } from '../components/OverallRadar';
import { CriticalTasks } from '../components/CriticalTasks';
import { AnalysisChart } from '../components/AnalysisChart';
import { AnalyticsDashboard } from '../components/AnalyticsDashboard';

/* ── Palette ─────────────────────────────────────────── */
const ROYAL  = '#2A9D5C';
const DEEP   = '#1B6B3A';
const DARK   = '#071810';
const GOLD   = '#C9A84C';
const GLASS  = 'rgba(8,38,18,0.72)';
const BLUR   = 'blur(28px)';
const BORDER = `rgba(42,157,92,0.40)`;
const BGOLD  = `rgba(201,168,76,0.35)`;
const TEXT   = '#e8f5ee';

// Torch glow — strong visible edge lighting using proper rgba()
const TORCH      = '0 0 0 1px rgba(42,157,92,0.45), 0 0 14px rgba(42,157,92,0.35), 0 0 36px rgba(42,157,92,0.15), inset 0 1px 0 rgba(255,255,255,0.08)';
const TORCH_GOLD = '0 0 0 1px rgba(201,168,76,0.50), 0 0 14px rgba(201,168,76,0.32), 0 0 36px rgba(201,168,76,0.14), inset 0 1px 0 rgba(255,255,255,0.08)';
const TORCH_HOV  = '0 0 0 2px rgba(42,157,92,0.80), 0 0 22px rgba(42,157,92,0.55), 0 0 52px rgba(42,157,92,0.25), inset 0 1px 0 rgba(255,255,255,0.14)';

/* ── Helpers ─────────────────────────────────────────── */
function avg(id: string) {
  const s = sections.find(x => x.id === id);
  if (!s) return 0;
  return Math.round(s.tasks.reduce((a, t) => a + t.peratusan, 0) / s.tasks.length);
}



/* ── 3D Section Donut ───────────────────────────────── */
function Section3DDonut({ sec, onNavigate }: { sec: typeof sections[0]; onNavigate: () => void }) {
  const [drawn, setDrawn] = useState(0);
  const [hov, setHov] = useState(false);
  const raf = useRef<number>(0);

  const pct      = Math.round(sec.tasks.reduce((a, t) => a + t.peratusan, 0) / sec.tasks.length);
  const done     = sec.tasks.filter(t => t.status === 'Selesai').length;
  const inProg   = sec.tasks.filter(t => t.status === 'Dalam Proses').length;
  const pending  = sec.tasks.filter(t => t.status === 'Belum Mula').length;
  const total    = sec.tasks.length;

  useEffect(() => {
    setDrawn(0);
    let start = 0;
    const dur = 1400 + Math.random() * 300;
    const tick = (ts: number) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / dur, 1);
      setDrawn(1 - Math.pow(1 - t, 3));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const SIZE  = 110;
  const CX    = SIZE / 2;
  const CY    = SIZE / 2;

  const totalPct = pct / 100;
  const circ = (r: number) => 2 * Math.PI * r;

  const statusBars = [
    { label: 'Selesai',    count: done,    pct: Math.round(done/total*100),   color: ROYAL },
    { label: 'Berjalan',   count: inProg,  pct: Math.round(inProg/total*100), color: GOLD  },
    { label: 'Belum Mula', count: pending, pct: Math.round(pending/total*100),color: '#9cb8a8' },
  ];

  return (
    <div
      onClick={onNavigate}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? 'rgba(4,40,20,0.75)' : GLASS,
        backdropFilter: BLUR, WebkitBackdropFilter: BLUR,
        border: `1px solid ${hov ? `${ROYAL}55` : `${ROYAL}28`}`,
        borderRadius: 16, padding: '12px 12px 10px',
        cursor: 'pointer', transition: 'all .25s',
        boxShadow: hov ? TORCH_HOV : TORCH,
        transform: hov ? 'translateY(-3px)' : 'none',
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Gold top accent */}
      <div style={{ position: 'absolute', top: 0, left: '15%', right: '15%', height: 2, background: `linear-gradient(to right, transparent, ${GOLD}, transparent)`, borderRadius: '0 0 4px 4px', opacity: hov ? 1 : 0.5, transition: 'opacity .25s' }} />

      {/* Section badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: GOLD }}>
          {sec.name}
        </span>
        <span style={{ fontSize: 9, padding: '2px 8px', borderRadius: 99, fontWeight: 600, background: pct >= 80 ? `${ROYAL}15` : `${GOLD}15`, color: pct >= 80 ? ROYAL : GOLD, border: `1px solid ${pct >= 80 ? `${ROYAL}30` : `${GOLD}30`}` }}>
          {pct >= 80 ? 'Baik' : pct >= 60 ? 'Sederhana' : 'Perlu Tindakan'}
        </span>
      </div>

      <p style={{ fontSize: 10, fontWeight: 700, color: TEXT, lineHeight: 1.3, marginBottom: 8, fontFamily: "'Playfair Display',serif" }}>
        {sec.fullName}
      </p>

      {/* 3D SVG Donut — radii scaled for SIZE=130 (CX=CY=65) */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ filter: hov ? `drop-shadow(0 6px 14px ${ROYAL}35)` : `drop-shadow(0 3px 8px ${ROYAL}20)`, transition: 'filter .25s' }}>
          <defs>
            <radialGradient id={`rg-${sec.id}`} cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#7fffc4" stopOpacity="0.9" />
              <stop offset="50%" stopColor={ROYAL} stopOpacity="1" />
              <stop offset="100%" stopColor={DEEP} stopOpacity="1" />
            </radialGradient>
            <filter id={`shadow-${sec.id}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor={DEEP} floodOpacity="0.35" />
            </filter>
            <filter id={`iglow-${sec.id}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Track — r=44 fits inside SIZE=110 (CX=CY=55) */}
          <circle cx={CX} cy={CY} r={44} fill="none" stroke={`${ROYAL}12`} strokeWidth={12} />

          {/* Shadow arc */}
          {drawn > 0 && (
            <circle cx={CX + 1} cy={CY + 1} r={44} fill="none"
              stroke={DEEP} strokeWidth={12} strokeOpacity={0.20}
              strokeDasharray={`${totalPct * circ(44) * drawn} ${circ(44)}`}
              strokeLinecap="round"
              style={{ transform: 'rotate(-90deg)', transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* Main arc */}
          {drawn > 0 && (
            <circle cx={CX} cy={CY} r={44} fill="none"
              stroke={`url(#rg-${sec.id})`} strokeWidth={10}
              strokeDasharray={`${totalPct * circ(44) * drawn} ${circ(44)}`}
              strokeLinecap="round"
              filter={`url(#shadow-${sec.id})`}
              style={{ transform: 'rotate(-90deg)', transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* Inner bevel */}
          {drawn > 0 && (
            <circle cx={CX} cy={CY} r={38} fill="none"
              stroke="rgba(255,255,255,0.28)" strokeWidth={2.5}
              strokeDasharray={`${totalPct * circ(38) * drawn * 0.7} ${circ(38)}`}
              strokeLinecap="round"
              filter={`url(#iglow-${sec.id})`}
              style={{ transform: 'rotate(-80deg)', transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* Outer shine */}
          {drawn > 0 && (
            <circle cx={CX} cy={CY} r={49} fill="none"
              stroke="rgba(255,255,255,0.14)" strokeWidth={1.5}
              strokeDasharray={`${totalPct * circ(49) * drawn * 0.5} ${circ(49)}`}
              strokeLinecap="round"
              style={{ transform: 'rotate(-100deg)', transformOrigin: `${CX}px ${CY}px` }}
            />
          )}

          {/* Center % */}
          <text x={CX} y={CY - 5} textAnchor="middle" dominantBaseline="middle"
            fill={ROYAL} fontSize={15} fontWeight={700}
            fontFamily="'DM Mono',monospace"
            style={{ filter: `drop-shadow(0 1px 3px ${ROYAL}40)` }}>
            {Math.round(pct * drawn)}%
          </text>
          <text x={CX} y={CY + 8} textAnchor="middle"
            fill={`${ROYAL}60`} fontSize={6} fontWeight={600}
            fontFamily="'DM Sans',sans-serif" letterSpacing="0.05em">
            PENCAPAIAN
          </text>
          <text x={CX} y={CY + 17} textAnchor="middle"
            fill={`${ROYAL}40`} fontSize={6}
            fontFamily="'DM Mono',monospace">
            {done}/{total}
          </text>
        </svg>
      </div>

      {/* Status breakdown bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {statusBars.map(bar => (
          <div key={bar.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <span style={{ fontSize: 9, color: `${ROYAL}70`, fontWeight: 600 }}>{bar.label}</span>
              <span style={{ fontSize: 9, fontFamily: "'DM Mono',monospace", color: bar.color, fontWeight: 700 }}>{bar.count} <span style={{ opacity: 0.6 }}>({bar.pct}%)</span></span>
            </div>
            <div style={{ height: 4, background: 'rgba(0,0,0,0.06)', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${bar.pct * drawn}%`,
                background: bar.color, borderRadius: 99,
                boxShadow: `0 0 6px ${bar.color}60`,
                transition: 'none',
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Hover cta */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 14, opacity: hov ? 1 : 0, transition: 'opacity .2s' }}>
        <span style={{ fontSize: 10, fontWeight: 600, color: ROYAL }}>Lihat butiran</span>
        <ChevronRight style={{ width: 12, height: 12, color: ROYAL }} />
      </div>
    </div>
  );
}

/* ── Collapsible wrapper — hidden by default ────────── */
function CollapsibleApproval() {
  const [open, setOpen] = useState(false);
  const pending = getRequests().filter(r => r.status === 'pending').length;

  return (
    <div style={{ margin: '0 12px 8px' }}>
      {/* Tiny hidden trigger — only visible on hover */}
      <button onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', padding: '5px 10px', borderRadius: 8,
          background: open ? 'rgba(201,168,76,0.12)' : 'rgba(42,157,92,0.04)',
          border: `1px solid ${open ? 'rgba(201,168,76,0.35)' : 'rgba(42,157,92,0.10)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', transition: 'all .2s',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(201,168,76,0.10)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(201,168,76,0.30)'; }}
        onMouseLeave={e => { if (!open) { (e.currentTarget as HTMLElement).style.background = 'rgba(42,157,92,0.04)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(42,157,92,0.10)'; } }}
      >
        <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'rgba(201,168,76,0.60)' }}>
          🔒 Kelulusan Akses
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {pending > 0 && (
            <span style={{ fontSize: 8, fontWeight: 800, color: '#071810', background: '#C9A84C', padding: '1px 6px', borderRadius: 99 }}>
              {pending}
            </span>
          )}
          <span style={{ fontSize: 9, color: 'rgba(201,168,76,0.50)' }}>{open ? '▲' : '▼'}</span>
        </div>
      </button>
      {open && (
        <div style={{ marginTop: 6 }}>
          <ApprovalPanel />
        </div>
      )}
    </div>
  );
}

/* ── Approval Panel (superadmin only) ──────────────── */
function ApprovalPanel() {
  const [requests, setRequests] = useState<AccessRequest[]>(getRequests());
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [tempPw, setTempPw] = useState('');

  // Load from Supabase on mount
  useEffect(() => {
    sbGetRequests().then(rows => {
      if (rows.length > 0) {
        const mapped: AccessRequest[] = rows.map(r => ({
          id: r.id, name: r.name, email: r.email, section: r.section,
          reason: r.reason, requestedAt: new Date(r.created_at ?? '').getTime(),
          status: r.status as AccessRequest['status'], password: r.password,
        }));
        cacheRequests(mapped);
        setRequests(mapped);
      }
    });
  }, []);

  const refresh = () => {
    sbGetRequests().then(rows => {
      const mapped: AccessRequest[] = rows.map(r => ({
        id: r.id, name: r.name, email: r.email, section: r.section,
        reason: r.reason, requestedAt: new Date(r.created_at ?? '').getTime(),
        status: r.status as AccessRequest['status'], password: r.password,
      }));
      cacheRequests(mapped);
      setRequests(mapped);
    });
  };

  const pending = requests.filter(r => r.status === 'pending');
  const done    = requests.filter(r => r.status !== 'pending');

  const doApprove = (id: string) => {
    if (!tempPw.trim()) return;
    approveRequest(id, tempPw);
    sbApproveRequest(id, tempPw);
    // Open mailto to notify user
    const req = requests.find(r => r.id === id);
    if (req) {
      const sub  = encodeURIComponent('[KPI Dashboard] Permohonan Akses Diluluskan');
      const body = encodeURIComponent(`Salam ${req.name},\n\nPermohonan akses anda kepada KPI Analytical Dashboard telah DILULUSKAN.\n\nButiran Log Masuk:\nE-mel: ${req.email}\nKata Laluan Sementara: ${tempPw}\n\nSila log masuk dan tukar kata laluan anda.\nURL: https://kpikm.kpkm.gov.my\n\nSekian, terima kasih.\nSuperadmin — Bahagian Pentadbiran KPKM`);
      window.open(`mailto:${req.email}?subject=${sub}&body=${body}`);
    }
    setApprovingId(null); setTempPw(''); refresh();
  };

  const doReject = (id: string) => {
    rejectRequest(id);
    sbRejectRequest(id);
    const req = requests.find(r => r.id === id);
    if (req) {
      const sub  = encodeURIComponent('[KPI Dashboard] Permohonan Akses Ditolak');
      const body = encodeURIComponent(`Salam ${req.name},\n\nMaaf, permohonan akses anda kepada KPI Analytical Dashboard telah DITOLAK.\n\nUntuk pertanyaan lanjut, sila hubungi bahagian IT atau Superadmin.\n\nSekian, terima kasih.\nSuperadmin — Bahagian Pentadbiran KPKM`);
      window.open(`mailto:${req.email}?subject=${sub}&body=${body}`);
    }
    refresh();
  };

  return (
    <div style={{ margin: '0 12px 10px', borderRadius: 14, background: 'rgba(8,38,18,0.65)', backdropFilter: 'blur(20px)', border: `1px solid ${pending.length > 0 ? 'rgba(201,168,76,0.55)' : 'rgba(42,157,92,0.42)'}`, padding: '14px 14px 12px', boxShadow: pending.length > 0 ? '0 0 0 1px rgba(201,168,76,0.30), 0 0 18px rgba(201,168,76,0.20)' : TORCH }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
        <Users style={{ width: 13, height: 13, color: GOLD }} />
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: GOLD }}>
          Kelulusan Akses
        </span>
        {pending.length > 0 && (
          <span style={{ marginLeft: 'auto', fontSize: 9, fontWeight: 800, color: DARK, background: GOLD, padding: '2px 7px', borderRadius: 99 }}>
            {pending.length} baharu
          </span>
        )}
      </div>

      {pending.length === 0 && (
        <p style={{ fontSize: 10, color: 'rgba(42,157,92,0.45)', textAlign: 'center', padding: '6px 0' }}>Tiada permohonan baharu</p>
      )}

      {pending.map(r => (
        <div key={r.id} style={{ borderRadius: 9, background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.22)', padding: '9px 10px', marginBottom: 8 }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: '#e8f5ee', marginBottom: 2 }}>{r.name}</p>
          <p style={{ fontSize: 9, color: GOLD, marginBottom: 2 }}>{r.email}</p>
          <p style={{ fontSize: 9, color: 'rgba(42,157,92,0.65)', marginBottom: 4 }}>{r.section}</p>
          <p style={{ fontSize: 9, color: 'rgba(232,245,238,0.55)', lineHeight: 1.4, marginBottom: 8, fontStyle: 'italic' }}>"{r.reason}"</p>

          {approvingId === r.id ? (
            <div>
              <p style={{ fontSize: 9, color: GOLD, marginBottom: 4 }}>Kata laluan sementara untuk dikirim:</p>
              <div style={{ display: 'flex', gap: 5 }}>
                <input value={tempPw} onChange={e => setTempPw(e.target.value)} placeholder="Cth: Temp@2026!"
                  style={{ flex: 1, background: 'rgba(42,157,92,0.08)', border: '1px solid rgba(42,157,92,0.30)', borderRadius: 6, padding: '5px 8px', fontSize: 10, color: '#e8f5ee', outline: 'none' }} />
                <button onClick={() => doApprove(r.id)} disabled={!tempPw.trim()}
                  style={{ padding: '5px 10px', borderRadius: 6, background: ROYAL, border: 'none', color: DARK, fontSize: 9, fontWeight: 700, cursor: 'pointer' }}>
                  Hantar
                </button>
                <button onClick={() => { setApprovingId(null); setTempPw(''); }}
                  style={{ padding: '5px 8px', borderRadius: 6, background: 'rgba(42,157,92,0.10)', border: 'none', color: 'rgba(42,157,92,0.70)', fontSize: 9, cursor: 'pointer' }}>
                  <X style={{ width: 10, height: 10 }} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setApprovingId(r.id)}
                style={{ flex: 1, padding: '5px', borderRadius: 7, background: 'rgba(42,157,92,0.15)', border: '1px solid rgba(42,157,92,0.35)', color: ROYAL, fontSize: 9, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <UserCheck style={{ width: 11, height: 11 }} /> Lulus
              </button>
              <button onClick={() => doReject(r.id)}
                style={{ flex: 1, padding: '5px', borderRadius: 7, background: 'rgba(180,60,60,0.10)', border: '1px solid rgba(180,60,60,0.28)', color: 'rgba(255,110,110,0.80)', fontSize: 9, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <UserX style={{ width: 11, height: 11 }} /> Tolak
              </button>
            </div>
          )}
        </div>
      ))}

      {done.length > 0 && (
        <div style={{ borderTop: '1px solid rgba(42,157,92,0.10)', paddingTop: 8, marginTop: 4 }}>
          <p style={{ fontSize: 8, color: 'rgba(42,157,92,0.40)', textTransform: 'uppercase' as const, letterSpacing: '0.08em', marginBottom: 6 }}>Selesai ({done.length})</p>
          {done.slice(-3).map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: r.status === 'approved' ? ROYAL : 'rgba(180,60,60,0.70)', flexShrink: 0 }} />
              <span style={{ fontSize: 9, color: 'rgba(42,157,92,0.55)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const }}>{r.name}</span>
              <span style={{ marginLeft: 'auto', fontSize: 8, color: r.status === 'approved' ? `${ROYAL}80` : 'rgba(255,100,100,0.60)', flexShrink: 0 }}>{r.status === 'approved' ? 'Dilulus' : 'Ditolak'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   SIDE PANEL
══════════════════════════════════════════════════════ */
function SidePanel({ overall, totalTasks, totalDone, totalInProg, totalPending }:
  { overall: number; totalTasks: number; totalDone: number; totalInProg: number; totalPending: number }) {

  const [pekelilingQ, setPekelilingQ] = useState('');
  const [isAdmin, setIsAdmin]         = useState(isSuperAdmin());
  const [adminPin, setAdminPin]       = useState('');
  const [showPin, setShowPin]         = useState(false);
  const [selectedSection, setSelectedSection] = useState('s1');
  const [editId, setEditId]           = useState<string | null>(null);
  const [editTitle, setEditTitle]     = useState('');
  const [reports, setReports]         = useState<DbMeetingReport[]>([]);

  // Load reports from Supabase
  useEffect(() => {
    sbGetReports().then(data => setReports(data));
  }, []);

  // Shared styles — larger, airier
  const card: React.CSSProperties = { margin: '0 12px 10px', borderRadius: 14, background: 'rgba(8,38,18,0.65)', backdropFilter: 'blur(20px)', border: `1px solid rgba(42,157,92,0.42)`, padding: '14px 14px 12px', boxShadow: TORCH };
  const lbl = { display: 'flex' as const, alignItems: 'center' as const, gap: 7, marginBottom: 10 };
  const lbTxt: React.CSSProperties = { fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: `${ROYAL}` };
  const inp: React.CSSProperties = { width: '100%', background: 'rgba(42,157,92,0.06)', border: `1px solid rgba(42,157,92,0.20)`, borderRadius: 8, padding: '8px 10px 8px 32px', fontSize: 11, color: '#c8ddd0', outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s, box-shadow .2s' };
  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = `${ROYAL}60`; e.target.style.boxShadow = `0 0 0 2px ${ROYAL}20`; };
  const onBlur  = (e: React.FocusEvent<HTMLInputElement>) => { e.target.style.borderColor = 'rgba(42,157,92,0.20)'; e.target.style.boxShadow = 'none'; };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const user = getAuth();
    const newReport = await sbUploadReport(file, selectedSection, user?.email ?? 'Kakitangan');
    if (newReport) setReports(prev => [newReport, ...prev]);
    e.target.value = '';
  };

  const saveEdit = async (id: string) => {
    await sbUpdateReport(id, editTitle);
    setReports(prev => prev.map(r => r.id === id ? { ...r, title: editTitle } : r));
    setEditId(null);
  };

  const checkAdmin = () => {
    if (adminPin === '1234') { setIsAdmin(true); setShowPin(false); setAdminPin(''); }
    else { setAdminPin(''); }
  };

  const chip = (label: string, active = false, gold = false): React.CSSProperties => ({
    fontSize: 9, padding: '3px 9px', borderRadius: 99, cursor: 'pointer', fontWeight: 600,
    background: active ? (gold ? GOLD : ROYAL) : (gold ? `${GOLD}10` : `${ROYAL}10`),
    color: active ? DARK : (gold ? GOLD : ROYAL),
    border: `1px solid ${active ? (gold ? GOLD : ROYAL) : (gold ? `${GOLD}25` : `${ROYAL}22`)}`,
    transition: 'all .15s',
  });

  return (
    <aside style={{
      width: 280, flexShrink: 0,
      background: 'linear-gradient(180deg, rgba(4,20,10,0.75) 0%, rgba(2,12,6,0.85) 100%)',
      backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)',
      borderRight: `1px solid rgba(42,157,92,0.18)`,
      boxShadow: `4px 0 32px rgba(0,0,0,0.25)`,
      display: 'flex', flexDirection: 'column',
      overflowY: 'auto', paddingTop: 12, paddingBottom: 16,
    }}>

      {/* ── Brand header ── */}
      <div style={{ padding: '0 16px 14px', borderBottom: `1px solid rgba(42,157,92,0.10)`, marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: `${ROYAL}18`, border: `1px solid ${ROYAL}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 12px ${ROYAL}20`, flexShrink: 0 }}>
            <Shield style={{ width: 15, height: 15, color: ROYAL }} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 9, color: GOLD, letterSpacing: '0.1em', textTransform: 'uppercase' }}>KPKM • 2026</p>
          </div>
          <button onClick={() => isAdmin ? setIsAdmin(false) : setShowPin(p => !p)}
            style={{ padding: '4px 10px', borderRadius: 99, fontSize: 9, fontWeight: 700, cursor: 'pointer', border: `1px solid ${isAdmin ? GOLD : `${ROYAL}25`}`, background: isAdmin ? `${GOLD}18` : `${ROYAL}0c`, color: isAdmin ? GOLD : `${ROYAL}70`, transition: 'all .2s' }}>
            <Users style={{ width: 10, height: 10, display: 'inline', marginRight: 3, verticalAlign: 'middle' }} />
            {isAdmin ? 'Admin' : 'Staff'}
          </button>
        </div>
        {showPin && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            <input type="password" maxLength={4} placeholder="PIN Admin (1234)" value={adminPin} onChange={e => setAdminPin(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && checkAdmin()}
              style={{ flex: 1, background: `${GOLD}08`, border: `1px solid ${GOLD}30`, borderRadius: 8, padding: '6px 10px', fontSize: 11, color: GOLD, outline: 'none' }} />
            <button onClick={checkAdmin} style={{ padding: '6px 14px', borderRadius: 8, background: GOLD, border: 'none', color: DARK, fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>OK</button>
          </div>
        )}
      </div>

      {/* ── 1. CLOCK ── */}
      <div style={card}>
        <div style={lbl}>
          <Clock style={{ width: 13, height: 13, color: ROYAL }} />
          <span style={lbTxt}>Masa Semasa</span>
        </div>
        <LiveClock />
      </div>

      {/* ── 2. PAPERLESS + HRMIS ── */}
      <div style={card}>
        <div style={lbl}>
          <Leaf style={{ width: 13, height: 13, color: ROYAL }} />
          <span style={{ ...lbTxt, fontStyle: 'italic' }}>Program Tanpa Kertas</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <svg width={60} height={60} style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={30} cy={30} r={23} fill="none" stroke={`${ROYAL}15`} strokeWidth={6} />
              <circle cx={30} cy={30} r={23} fill="none" stroke={ROYAL} strokeWidth={6}
                strokeDasharray={`${(paperlessProgram.current/100)*2*Math.PI*23} ${2*Math.PI*23}`}
                strokeLinecap="round" style={{ filter: `drop-shadow(0 0 5px ${ROYAL}70)` }} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, fontWeight: 700, color: ROYAL }}>{paperlessProgram.current}%</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: TEXT, marginBottom: 6 }}>Sasaran {paperlessProgram.target}%</p>
            <div style={{ height: 4, background: `${ROYAL}12`, borderRadius: 99, marginBottom: 5 }}>
              <div style={{ height: '100%', width: `${paperlessProgram.current}%`, background: `linear-gradient(to right,${DEEP},${ROYAL})`, borderRadius: 99, boxShadow: `0 0 6px ${ROYAL}60` }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {paperlessProgram.milestones.map((m, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 14, height: 14, borderRadius: '50%', flexShrink: 0, background: m.done ? ROYAL : 'transparent', border: `1.5px solid ${m.done ? ROYAL : `${ROYAL}25`}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 7, color: DARK, boxShadow: m.done ? `0 0 6px ${ROYAL}70` : 'none' }}>{m.done ? '✓' : ''}</div>
                  <span style={{ fontSize: 10, color: m.done ? `${ROYAL}90` : `${ROYAL}40` }}>{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <a href="https://hrmis2.eghrmis.gov.my" target="_blank" rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderRadius: 10, background: `${GOLD}0c`, border: `1px solid ${GOLD}25`, textDecoration: 'none', transition: 'all .18s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${GOLD}18`; (e.currentTarget as HTMLElement).style.borderColor = `${GOLD}40`; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${GOLD}0c`; (e.currentTarget as HTMLElement).style.borderColor = `${GOLD}25`; }}
        >
          <ExternalLink style={{ width: 13, height: 13, color: GOLD, flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: GOLD }}>Buka HRMIS</p>
            <p style={{ fontSize: 9, color: `${GOLD}60` }}>Sistem Maklumat Pengurusan SDM</p>
          </div>
        </a>
      </div>

      {/* ── 3. CARIAN PEKELILING (ANM + MyPPSM combined) ── */}
      <div style={card}>
        <div style={lbl}>
          <Search style={{ width: 13, height: 13, color: ROYAL }} />
          <span style={lbTxt}>Carian Pekeliling</span>
        </div>
        {/* Search input */}
        <div style={{ position: 'relative', marginBottom: 8 }}>
          <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 12, height: 12, color: `${ROYAL}45`, pointerEvents: 'none' }} />
          <input style={inp} placeholder="Nombor / tajuk pekeliling..." value={pekelilingQ}
            onChange={e => setPekelilingQ(e.target.value)} onFocus={onFocus} onBlur={onBlur}
            onKeyDown={e => e.key === 'Enter' && pekelilingQ.trim() && window.open(`https://www.google.com/search?q=pekeliling+${encodeURIComponent(pekelilingQ)}`, '_blank')} />
        </div>
        {/* Quick tags */}
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' as const, marginBottom: 10 }}>
          {['P.U.(A)', 'Kewangan', 'Perkhidmatan', 'Perolehan', 'Cuti', 'Lantikan'].map(t => (
            <button key={t} style={chip(t)} onClick={() => window.open(`https://www.google.com/search?q=pekeliling+${encodeURIComponent(t)}+malaysia`, '_blank')}
              onMouseEnter={e => Object.assign((e.currentTarget as HTMLElement).style, { background: `${ROYAL}20`, color: ROYAL })}
              onMouseLeave={e => Object.assign((e.currentTarget as HTMLElement).style, chip(t))}
            >{t}</button>
          ))}
        </div>
        {/* Portal links */}
        <div style={{ display: 'flex', gap: 6 }}>
          <a href="https://www.anm.gov.my/perkhidmatan/pekeliling" target="_blank" rel="noopener noreferrer"
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '7px', borderRadius: 8, background: `${ROYAL}0c`, border: `1px solid ${ROYAL}25`, textDecoration: 'none', fontSize: 10, fontWeight: 600, color: ROYAL, transition: 'all .18s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${ROYAL}18`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${ROYAL}0c`; }}>
            <ExternalLink style={{ width: 10, height: 10 }} /> Portal ANM
          </a>
          <a href="https://www.myppsm.gov.my" target="_blank" rel="noopener noreferrer"
            style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '7px', borderRadius: 8, background: `${GOLD}0c`, border: `1px solid ${GOLD}25`, textDecoration: 'none', fontSize: 10, fontWeight: 600, color: GOLD, transition: 'all .18s' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${GOLD}18`; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${GOLD}0c`; }}>
            <ExternalLink style={{ width: 10, height: 10 }} /> MyPPSM
          </a>
        </div>
      </div>

      {/* ── 5. PDF UPLOAD ── */}
      <div style={card}>
        <div style={lbl}>
          <Upload style={{ width: 13, height: 13, color: ROYAL }} />
          <span style={lbTxt}>Laporan Mesyuarat</span>
          {isAdmin && <span style={{ marginLeft: 'auto', fontSize: 8, color: GOLD, background: `${GOLD}15`, border: `1px solid ${GOLD}30`, padding: '2px 7px', borderRadius: 99, fontWeight: 700 }}>ADMIN</span>}
        </div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
          <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)}
            style={{ flex: 1, background: 'rgba(42,157,92,0.08)', border: `1px solid rgba(42,157,92,0.40)`, borderRadius: 8, padding: '7px 8px', fontSize: 10, color: `${ROYAL}90`, outline: 'none' }}>
            {sections.map(s => <option key={s.id} value={s.id} style={{ background: '#071810' }}>{s.name}</option>)}
          </select>
          <label style={{ padding: '7px 12px', borderRadius: 8, background: ROYAL, color: DARK, fontSize: 10, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, boxShadow: TORCH, whiteSpace: 'nowrap' as const }}>
            <Upload style={{ width: 10, height: 10 }} /> Muat Naik
            <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleUpload} />
          </label>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {reports.map(r => (
            <div key={r.id} style={{ borderRadius: 9, background: 'rgba(42,157,92,0.06)', border: `1px solid rgba(42,157,92,0.14)`, padding: '8px 10px', transition: 'all .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = `rgba(42,157,92,0.30)`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = `rgba(42,157,92,0.14)`; }}
            >
              {editId === r.id ? (
                <div style={{ display: 'flex', gap: 5 }}>
                  <input value={editTitle} onChange={e => setEditTitle(e.target.value)} autoFocus
                    style={{ flex: 1, background: `${ROYAL}10`, border: `1px solid ${ROYAL}40`, borderRadius: 6, padding: '5px 8px', fontSize: 10, color: TEXT, outline: 'none' }}
                    onKeyDown={e => e.key === 'Enter' && saveEdit(r.id)} />
                  <button onClick={() => saveEdit(r.id)} style={{ padding: '4px 10px', borderRadius: 6, background: ROYAL, border: 'none', color: DARK, fontSize: 9, fontWeight: 700, cursor: 'pointer' }}>✓</button>
                  <button onClick={() => setEditId(null)} style={{ padding: '4px 8px', borderRadius: 6, background: `${ROYAL}10`, border: 'none', color: `${ROYAL}70`, cursor: 'pointer' }}><X style={{ width: 9, height: 9 }} /></button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <FileText style={{ width: 13, height: 13, color: ROYAL, flexShrink: 0, marginTop: 1 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 10, color: `${ROYAL}90`, lineHeight: 1.35, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</p>
                    <p style={{ fontSize: 9, color: `${ROYAL}50`, marginTop: 2 }}>{r.uploader} · {r.date ?? (r.created_at ? new Date(r.created_at).toLocaleDateString('ms-MY') : '')}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    {/* View / Download */}
                    {r.file_url && (
                      <a href={r.file_url} target="_blank" rel="noopener noreferrer" title="Buka / Muat Turun"
                        style={{ padding: '4px', borderRadius: 6, background: `${ROYAL}15`, border: `1px solid ${ROYAL}30`, color: ROYAL, display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                        <Download style={{ width: 9, height: 9 }} />
                      </a>
                    )}
                    {/* Edit title */}
                    <button onClick={() => { setEditId(r.id); setEditTitle(r.title); }}
                      style={{ padding: '4px', borderRadius: 6, background: `${ROYAL}10`, border: `1px solid ${ROYAL}20`, color: `${ROYAL}70`, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      <Pencil style={{ width: 9, height: 9 }} />
                    </button>
                    {/* Admin: delete */}
                    {isAdmin && (
                      <button onClick={() => { sbDeleteReport(r.id); setReports(prev => prev.filter(x => x.id !== r.id)); }}
                        style={{ padding: '4px', borderRadius: 6, background: 'rgba(180,60,60,0.12)', border: '1px solid rgba(180,60,60,0.25)', color: 'rgba(255,110,110,0.8)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                        <Trash2 style={{ width: 9, height: 9 }} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          {reports.length === 0 && <p style={{ fontSize: 10, color: `${ROYAL}35`, textAlign: 'center', padding: '10px 0' }}>Tiada laporan dimuat naik</p>}
        </div>
      </div>

      {/* ── 6. EVENTS ── */}
      <div style={{ ...card, flex: 1 }}>
        <div style={lbl}>
          <Calendar style={{ width: 13, height: 13, color: ROYAL }} />
          <span style={lbTxt}>Acara Bulan Ini</span>
          <span style={{ marginLeft: 'auto', fontSize: 9, color: ROYAL, background: `${ROYAL}15`, padding: '2px 8px', borderRadius: 99, fontWeight: 700 }}>{eventsThisMonth.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {eventsThisMonth.slice(0, 6).map((ev, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 10px', borderRadius: 9, background: 'rgba(42,157,92,0.06)', border: `1px solid rgba(42,157,92,0.12)`, transition: 'all .15s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(42,157,92,0.11)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(42,157,92,0.25)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(42,157,92,0.06)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(42,157,92,0.12)'; }}
            >
              <div style={{ textAlign: 'center', flexShrink: 0, minWidth: 28 }}>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 16, fontWeight: 700, color: ROYAL, display: 'block', lineHeight: 1 }}>{ev.date}</span>
                <span style={{ fontSize: 8, color: `${ROYAL}50`, letterSpacing: '0.05em' }}>JUN</span>
              </div>
              <div style={{ flex: 1, minWidth: 0, borderLeft: `2px solid rgba(42,157,92,0.20)`, paddingLeft: 8 }}>
                <p style={{ fontSize: 10, color: `${ROYAL}90`, lineHeight: 1.35, marginBottom: 4 }}>{ev.title}</p>
                <span style={{ fontSize: 9, padding: '2px 7px', borderRadius: 99, background: `${GOLD}10`, border: `1px solid ${GOLD}22`, color: `${GOLD}75` }}>{ev.type}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SUPERADMIN ONLY: Kelulusan Akses (hidden, bottom) ── */}
      {isSuperAdmin() && <CollapsibleApproval />}

    </aside>
  );
}

/* ── Glass card ─────────────────────────────────────── */
function GlassCard({
  children, style = {}, gold = false, hover = true,
}: { children: React.ReactNode; style?: React.CSSProperties; gold?: boolean; hover?: boolean }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => hover && setHov(true)}
      onMouseLeave={() => hover && setHov(false)}
      style={{
        background: GLASS, backdropFilter: BLUR, WebkitBackdropFilter: BLUR,
        border: `1px solid ${hov ? (gold ? 'rgba(201,168,76,0.70)' : 'rgba(42,157,92,0.65)') : (gold ? BGOLD : BORDER)}`,
        borderRadius: 16,
        boxShadow: hov ? TORCH_HOV : (gold ? TORCH_GOLD : TORCH),
        transform: hov && hover ? 'translateY(-2px)' : 'none',
        transition: 'all .25s',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ── Live clock ─────────────────────────────────────── */
function LiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  const days = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const months = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
  return (
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 20, fontWeight: 500, color: ROYAL, letterSpacing: '0.06em' }}>
        {now.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
      </div>
      <div style={{ fontSize: 10, color: `${ROYAL}55`, marginTop: 2 }}>
        {days[now.getDay()]}, {now.getDate()} {months[now.getMonth()]} {now.getFullYear()}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   DASHBOARD
══════════════════════════════════════════════════════ */
export default function Dashboard() {
  const navigate = useNavigate();
  const totalTasks   = sections.reduce((s, x) => s + x.tasks.length, 0);
  const totalDone    = sections.reduce((s, x) => s + x.tasks.filter(t => t.status === 'Selesai').length, 0);
  const totalInProg  = sections.reduce((s, x) => s + x.tasks.filter(t => t.status === 'Dalam Proses').length, 0);
  const totalPending = sections.reduce((s, x) => s + x.tasks.filter(t => t.status === 'Belum Mula').length, 0);
  const overall      = Math.round(sections.reduce((s, x) => s + avg(x.id), 0) / sections.length);

  const pctDone    = Math.round(totalDone / totalTasks * 100);
  const pctInProg  = Math.round(totalInProg / totalTasks * 100);
  const pctPending = Math.round(totalPending / totalTasks * 100);

  return (
    <div style={{
      minHeight: '100vh',
      fontFamily: "'DM Sans', system-ui, sans-serif",
      background: `
        radial-gradient(ellipse at 10% 15%, rgba(27,107,58,0.30) 0%, transparent 50%),
        radial-gradient(ellipse at 90% 80%, rgba(20,92,52,0.20) 0%, transparent 45%),
        radial-gradient(ellipse at 55% 5%,  rgba(27,107,58,0.25) 0%, transparent 40%),
        linear-gradient(160deg, #020d06 0%, #030f07 50%, #020c05 100%)
      `,
      overflowX: 'hidden',
    }}>

      {/* ── NAV ─────────────────────────────────────── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(2,12,6,0.90)', backdropFilter: 'blur(32px)',
        borderBottom: `1px solid ${ROYAL}28`,
        boxShadow: `0 1px 0 ${ROYAL}10, 0 4px 20px ${ROYAL}12`,
        padding: '0 24px',
      }}>
        <div style={{ maxWidth: 1640, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 44 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: `${ROYAL}15`, border: `1px solid ${ROYAL}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield style={{ width: 18, height: 18, color: ROYAL }} />
            </div>
            <div>
              <div style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: 12, color: TEXT, letterSpacing: '0.01em', lineHeight: 1.2 }}>
                KPI Analytical Dashboard
              </div>
              <div style={{ fontSize: 10, color: GOLD, letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 1 }}>
                Bahagian Pentadbiran KPKM • 2026
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ padding: '5px 14px', borderRadius: 99, fontSize: 11, fontWeight: 600, background: overall >= 80 ? `${ROYAL}15` : `${GOLD}12`, border: `1px solid ${overall >= 80 ? `${ROYAL}35` : `${GOLD}30`}`, color: overall >= 80 ? ROYAL : GOLD }}>
              ● {overall}% — {overall >= 80 ? 'Prestasi Baik' : overall >= 60 ? 'Sederhana' : 'Perlu Perhatian'}
            </div>
            <LiveClock />
            {/* User badge */}
            {(() => {
              const user = getAuth();
              if (!user) return null;
              const roleLabel = user.role === 'superadmin' ? '★ Super Admin' : user.role === 'admin' ? 'Admin' : 'Staff';
              const roleColor = user.role === 'superadmin' ? GOLD : user.role === 'admin' ? ROYAL : `${ROYAL}80`;
              return (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 4px 4px 12px', borderRadius: 99, background: 'rgba(42,157,92,0.08)', border: 'rgba(42,157,92,0.25) 1px solid' }}>
                  <div>
                    <p style={{ fontSize: 10, fontWeight: 700, color: roleColor, lineHeight: 1 }}>{roleLabel}</p>
                    <p style={{ fontSize: 9, color: `${ROYAL}60`, lineHeight: 1, marginTop: 1 }}>{user.email}</p>
                  </div>
                  <button onClick={() => { logout(); window.location.reload(); }}
                    style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(42,157,92,0.12)', border: '1px solid rgba(42,157,92,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: `${ROYAL}80`, transition: 'all .18s', flexShrink: 0 }}
                    title="Log Keluar"
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(201,168,76,0.18)'; (e.currentTarget as HTMLElement).style.color = GOLD; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(42,157,92,0.12)'; (e.currentTarget as HTMLElement).style.color = `${ROYAL}80`; }}
                  >
                    <LogOut style={{ width: 12, height: 12 }} />
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      </nav>

      {/* ══ BODY: sidebar + main ══════════════════════════ */}
      <div style={{ display: 'flex', height: 'calc(100vh - 44px)', overflow: 'hidden' }}>

        {/* ── LEFT SIDE PANEL ── */}
        <SidePanel overall={overall} totalTasks={totalTasks} totalDone={totalDone} totalInProg={totalInProg} totalPending={totalPending} />

        {/* ── MAIN — scrollable ── */}
        <main style={{
          flex: 1, minWidth: 0,
          display: 'flex', flexDirection: 'column',
          overflowY: 'auto',
          padding: '8px 16px 24px',
          gap: 10,
        }}>

          {/* Title strip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div style={{ width: 20, height: 1, background: `${GOLD}60` }} />
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 15, fontWeight: 800, color: TEXT, margin: 0 }}>
              Pencapaian Seksyen
            </h1>
            <div style={{ height: 1, flex: 1, background: `linear-gradient(to right,${GOLD}25,transparent)` }} />
            <span style={{ fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: GOLD }}>Jan – Jun 2026</span>
            <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: ROYAL, padding: '2px 10px', borderRadius: 99, background: `${ROYAL}12`, border: `1px solid ${ROYAL}25` }}>
              {overall}% keseluruhan
            </div>
          </div>

          {/* ══ 4 SECTION 3D DONUTS ══ */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, flexShrink: 0 }}>
            {sections.map(sec => (
              <Section3DDonut key={sec.id} sec={sec} onNavigate={() => navigate(`/section/${sec.id}`)} />
            ))}
          </div>

          {/* ══ DIVIDER — text between donut and chart ══ */}
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ height: 1, width: 16, background: `${GOLD}50`, flexShrink: 0 }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: TEXT, fontFamily: "'Playfair Display',serif" }}>
              Analisis Operasi
            </span>
            <div style={{ height: 1, flex: 1, background: `linear-gradient(to right,${ROYAL}20,transparent)` }} />
            <span style={{ fontSize: 9, color: `${GOLD}60`, letterSpacing: '0.1em', textTransform: 'uppercase', flexShrink: 0 }}>Jan – Jun 2026</span>
          </div>

          {/* ══ ANALYSIS CHART — fills remaining height ══ */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <GlassCard hover={false} style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
              <AnalysisChart />
            </GlassCard>
          </div>

          {/* ══ ANALYTICS SECTION (Charts 2–5) ══ */}
          <div style={{ flexShrink: 0 }}>
            <AnalyticsDashboard />
          </div>

          <footer style={{ flexShrink: 0, display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: `1px solid ${ROYAL}10` }}>
            <p style={{ fontSize: 9, color: `${ROYAL}40` }}>© 2026 Bahagian Pentadbiran KPKM</p>
            <p style={{ fontSize: 9, color: `${GOLD}50`, fontStyle: 'italic' }}>Laporan Sulit — Kegunaan Dalaman</p>
          </footer>
        </main>
      </div>
    </div>
  );
}

/* ── Section heading helper ─────────────────────────── */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <div style={{ width: 3, height: 18, borderRadius: 99, background: `linear-gradient(to bottom,${GOLD},${ROYAL})` }} />
      <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: TEXT, margin: 0 }}>
        {children}
      </h2>
      <div style={{ height: 1, flex: 1, background: `linear-gradient(to right,${ROYAL}25,transparent)` }} />
    </div>
  );
}
