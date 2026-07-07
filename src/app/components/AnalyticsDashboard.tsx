import { useState, useEffect, useRef, useCallback } from "react";
import { sections, sectionAnalysis } from "../data/tasks";

const ROYAL  = "#2A9D5C";
const DEEP   = "#1B6B3A";
const GOLD   = "#C9A84C";
const DARK   = "#071810";
const TEXT   = "#e8f5ee";
const GLASS  = "rgba(10,40,20,0.50)";
const BLUR   = "blur(20px)";
const BORDER = "rgba(42,157,92,0.55)";
const SEC_C  = [ROYAL, GOLD, "#5DBEAA", "#A8D87A"];
const SEC_K  = ["s1","s2","s3","s4"] as const;

function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3); }

function useAnimate(dur = 1000) {
  const [p, setP] = useState(0);
  const raf = useRef(0); const t0 = useRef(0);
  useEffect(() => {
    t0.current = 0;
    const tick = (ts: number) => {
      if (!t0.current) t0.current = ts;
      const t = Math.min((ts - t0.current) / dur, 1);
      setP(easeOutCubic(t));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [dur]);
  return p;
}

const secData = SEC_K.map((k, i) => ({
  id: k,
  label:      sections[i]?.name.replace("Seksyen ","S") ?? k,
  fullName:   sections[i]?.fullName ?? k,
  kpi:        Math.round(sections[i]?.tasks.reduce((a,t)=>a+t.peratusan,0)/(sections[i]?.tasks.length||1)),
  tugasan:    sections[i]?.tasks.length ?? 0,
  complexity: sectionAnalysis[k].complexity,
  pegawai:    sectionAnalysis[k].kakitangan,
  masaPatuh:  sectionAnalysis[k].masaPatuh,
  color:      SEC_C[i],
}));

function ChartCard({ title, subtitle, note, children, style = {} }: {
  title: string; subtitle: string; note?: string;
  children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div style={{
      background: GLASS, backdropFilter: BLUR, WebkitBackdropFilter: BLUR,
      border: `1px solid ${BORDER}`, borderRadius: 18, overflow: "hidden",
      boxShadow: `0 0 0 1px rgba(42,157,92,0.25), 0 0 28px rgba(42,157,92,0.14), inset 0 1px 0 rgba(255,255,255,0.06)`,
      ...style,
    }}>
      <div style={{ padding: "16px 20px 8px" }}>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 16, fontWeight: 700, color: "#fff", margin: 0, lineHeight: 1.3 }}>
          {title}
        </p>
        <p style={{ fontSize: 11, color: "rgba(160,230,180,0.90)", margin: "3px 0 0" }}>{subtitle}</p>
        {note && <p style={{ fontSize: 10, color: "rgba(201,168,76,0.75)", margin: "4px 0 0", fontStyle: "italic" }}>💡 {note}</p>}
      </div>
      {children}
    </div>
  );
}

// ══════════════════════════════════════════════════════
// CARTA 2 — Landskap Kompleksiti (individual tasks)
// ══════════════════════════════════════════════════════

// Derive complexity from task data
function taskComplexity(sasaran: number, type: string): number {
  if (type === 'percent') return Math.round(40 + (sasaran / 100) * 30);
  return Math.min(100, Math.round((Math.log(sasaran + 1) / Math.log(401)) * 100));
}

// Classify task by category based on keywords
function taskKategori(aktiviti: string): { label: string; color: string } {
  const a = aktiviti.toLowerCase();
  if (/latihan|kursus|bengkel|seminar|taklimat|kompetensi|spl|profil latihan/.test(a))
    return { label: "Pengurusan Latihan", color: "#A8D87A" };
  if (/mesyuarat|keurusetiaan|minit|jawatankuasa|jkpak|mksp|jpka/.test(a))
    return { label: "Pengurusan Mesyuarat", color: "#9B8AE8" };
  if (/majlis|program|acara|penganjuran|perasmian|protokol|upacara|jemputan|jamuan|tagging|susunan kekananan/.test(a))
    return { label: "Penganjuran Acara Kementerian", color: "#C9A84C" };
  if (/aset|kenderaan|stor|pelupusan|perolehan|inventori|fasiliti|bangunan|penyewaan|telefon|kad akses|cctv|rela|sppa|spps|pajakan|spanco/.test(a))
    return { label: "Pengurusan Aset & Keselamatan", color: "#5DBEAA" };
  if (/rekod|dokumen|fail|arkib|ddms|surat|pos|mel|franki|pekeliling/.test(a))
    return { label: "Pengurusan Rekod", color: "#7CBDEA" };
  if (/kewangan|peruntukan|tuntutan|bayaran|anggaran|panjar|tuntut|lo|lembaga|bbajet|perbelanjaan|tbp|bencana/.test(a))
    return { label: "Pengurusan Kewangan", color: "#E8A06A" };
  if (/kakitangan|pegawai|hrmis|cuti|kehadiran|lapor diri|gcr|tanggungan|penanggungan|perakuan/.test(a))
    return { label: "Pengurusan Sumber Manusia", color: "#D4956A" };
  if (/iso|kualiti|audit|pematuhan|pensijilan|mksp|ms 9001|spk|sirim|inovasi/.test(a))
    return { label: "Kualiti & Pematuhan", color: "#B88AE8" };
  if (/perpustakaan|bahan|katalog|pengkatalogan|librari|terbitan|digital|koleksi|sirkulasi|eksa/.test(a))
    return { label: "Perkhidmatan Perpustakaan", color: "#EA7CAA" };
  return { label: "Pengurusan Am", color: "#2A9D5C" };
}

// Build flat task list with category classification
const taskDots = sections.flatMap((sec, si) =>
  sec.tasks.map(t => {
    const kat = taskKategori(t.aktiviti);
    return {
      id:         `${sec.id}-${t.id}`,
      nama:       t.aktiviti.length > 60 ? t.aktiviti.slice(0, 60) + '…' : t.aktiviti,
      namaFull:   t.aktiviti,
      kpi:        t.peratusan,
      complexity: taskComplexity(t.sasaran, t.type),
      type:       t.type === 'percent' ? 'Peratus' : 'Bilangan',
      sasaran:    t.sasaran,
      unit:       t.unit,
      status:     t.status,
      seksyen:    sec.name.replace('Seksyen ', 'S'),
      kategori:   kat.label,
      katColor:   kat.color,
      color:      SEC_C[si],
      pegawai:    sectionAnalysis[sec.id as keyof typeof sectionAnalysis].kakitangan,
    };
  })
);

// Unique categories for legend
const allKategori = [...new Set(taskDots.map(t => t.kategori))].map(k => ({
  label: k, color: taskDots.find(t => t.kategori === k)!.katColor,
}));

// Workload analysis — tugasan per pegawai per kategori
const workloadData = sections.map((sec, si) => {
  const pegawai = sectionAnalysis[sec.id as keyof typeof sectionAnalysis].kakitangan;
  const total   = sec.tasks.length;
  const ratio   = +(total / pegawai).toFixed(1);

  // Count tasks per kategori
  const byKat: Record<string, number> = {};
  sec.tasks.forEach(t => {
    const k = taskKategori(t.aktiviti).label;
    byKat[k] = (byKat[k] ?? 0) + 1;
  });
  const katList = Object.entries(byKat)
    .sort((a,b) => b[1]-a[1])
    .map(([kat, count]) => ({ kat, count, pct: Math.round((count/total)*100) }));

  // Workload level
  const level = ratio >= 4 ? { label:"Beban Tinggi", color:"#E8704A" }
              : ratio >= 2.5 ? { label:"Beban Sederhana", color:"#C9A84C" }
              : { label:"Beban Terkawal", color:"#2A9D5C" };

  return { sec, color: SEC_C[si], label: sec.name.replace('Seksyen ','S'),
           total, pegawai, ratio, katList, level };
});

function LandskapKompleksiti() {
  const p = useAnimate(1600);
  const [hovRow, setHovRow] = useState<number|null>(null);
  const [tip, setTip]       = useState<{x:number;y:number;row:typeof workloadData[0]}|null>(null);
  const [editPegawai, setEditPegawai] = useState<Record<string,number>>(() => {
    try { return JSON.parse(localStorage.getItem('kpkm_pegawai') ?? '{}'); } catch { return {}; }
  });
  const [editingId, setEditingId] = useState<string|null>(null);

  const savePegawai = (secId: string, val: number) => {
    const next = { ...editPegawai, [secId]: val };
    setEditPegawai(next);
    localStorage.setItem('kpkm_pegawai', JSON.stringify(next));
    setEditingId(null);
  };

  // Merge overrides into workloadData
  const liveData = workloadData.map(row => {
    const pg = editPegawai[row.sec.id] ?? row.pegawai;
    const ratio = +(row.total / pg).toFixed(1);
    const level = ratio >= 4 ? { label:"Beban Tinggi", color:"#E8704A" }
                : ratio >= 2.5 ? { label:"Beban Sederhana", color:"#C9A84C" }
                : { label:"Beban Terkawal", color:"#2A9D5C" };
    return { ...row, pegawai: pg, ratio, level };
  });

  const maxRatio = Math.max(...liveData.map(r => r.ratio));

  return (
    <ChartCard
      title="Analisis Beban Kerja & Kompleksiti"
      subtitle="Bilangan tugasan per pegawai — setiap program dikaitkan dengan kakitangan pelaksana"
      note="Seksyen dengan nisbah tugasan/pegawai tinggi memerlukan penambahan sumber manusia atau pengagihan semula tugasan."
    >
      <div style={{padding:"0 20px 20px",display:"flex",flexDirection:"column",gap:16}}>
        {liveData.map((row, ri) => {
          const delay = ri * 200;
          const ep = easeOutCubic(Math.max(0, Math.min(1, (p * 1600 - delay) / (1600 - delay))));
          const isHov = hovRow === ri;
          const barW = (row.ratio / maxRatio) * 100 * ep;
          const isEditingPg = editingId === row.sec.id;

          return (
            <div key={row.sec.id}
              onMouseEnter={e => { setHovRow(ri); setTip({x:e.clientX,y:e.clientY-12,row}); }}
              onMouseLeave={() => { setHovRow(null); setTip(null); }}
              style={{opacity:ep>0.05?1:0, transform:`translateX(${(1-ep)*-24}px)`, cursor:"default",
                background:isHov?"rgba(42,157,92,0.08)":"transparent",
                borderRadius:12, padding:"10px 12px", transition:"background .2s"}}>

              {/* Header row */}
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:10,height:10,borderRadius:"50%",background:row.color,boxShadow:`0 0 6px ${row.color}80`}}/>
                  <span style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:"'Poppins',sans-serif"}}>{row.label}</span>
                  <span style={{fontSize:10,color:"rgba(160,230,180,0.55)",fontFamily:"'Poppins',sans-serif"}}>{row.sec.fullName}</span>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  {/* Editable pegawai count */}
                  <span style={{fontSize:10,color:"rgba(160,230,180,0.65)",fontFamily:"'Poppins',sans-serif"}}>{row.total} tugasan ÷ </span>
                  {isEditingPg ? (
                    <input type="number" min={1} max={200} defaultValue={row.pegawai} autoFocus
                      style={{width:52,textAlign:"center",background:"rgba(42,157,92,0.12)",border:"1px solid rgba(42,157,92,0.50)",borderRadius:6,padding:"2px 6px",fontSize:11,fontWeight:700,color:"#fff",outline:"none",fontFamily:"'DM Mono',monospace"}}
                      onBlur={e => savePegawai(row.sec.id, parseInt(e.target.value)||row.pegawai)}
                      onKeyDown={e => { if(e.key==='Enter') savePegawai(row.sec.id, parseInt((e.target as HTMLInputElement).value)||row.pegawai); if(e.key==='Escape') setEditingId(null); }}
                    />
                  ) : (
                    <button onClick={e=>{e.stopPropagation();setEditingId(row.sec.id);}} title="Klik untuk kemaskini bilangan pegawai"
                      style={{background:"rgba(42,157,92,0.08)",border:"1px solid rgba(42,157,92,0.25)",borderRadius:6,padding:"2px 8px",cursor:"pointer",transition:"all .15s"}}
                      onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="rgba(42,157,92,0.20)";}}
                      onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="rgba(42,157,92,0.08)";}}>
                      <span style={{fontSize:11,fontWeight:700,color:ROYAL,fontFamily:"'DM Mono',monospace"}}>{row.pegawai}</span>
                      <span style={{fontSize:9,color:"rgba(160,230,180,0.60)",fontFamily:"'Poppins',sans-serif",marginLeft:3}}>pegawai ✏</span>
                    </button>
                  )}
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:800,color:row.level.color,textShadow:`0 0 8px ${row.level.color}60`}}>
                    {(row.ratio * ep).toFixed(1)}×
                  </span>
                  <span style={{fontSize:9,padding:"2px 8px",borderRadius:99,background:`${row.level.color}18`,border:`1px solid ${row.level.color}40`,color:row.level.color,fontFamily:"'Poppins',sans-serif",fontWeight:600}}>
                    {row.level.label}
                  </span>
                </div>
              </div>

              {/* Workload bar */}
              <div style={{height:28,background:"rgba(255,255,255,0.05)",borderRadius:8,overflow:"hidden",marginBottom:8,position:"relative"}}>
                <div style={{
                  height:"100%", width:`${barW}%`,
                  background:`linear-gradient(90deg, ${row.color}99, ${row.color})`,
                  borderRadius:8, position:"relative", overflow:"hidden",
                  boxShadow:`0 0 8px ${row.color}50`,
                  transition:"box-shadow .2s",
                }}>
                  {ep < 0.97 && <div style={{position:"absolute",top:0,right:0,width:"25%",height:"100%",background:"linear-gradient(to right,transparent,rgba(255,255,255,0.25),transparent)"}}/>}
                  <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",paddingLeft:10}}>
                    <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:700,color:"rgba(0,0,0,0.75)"}}>
                      {(row.ratio * ep).toFixed(1)} tugasan / pegawai
                    </span>
                  </div>
                </div>
              </div>

              {/* Category breakdown pills */}
              <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                {row.katList.slice(0,6).map(k => {
                  const kat = taskKategori(k.kat + " x");
                  return (
                    <span key={k.kat} style={{fontSize:9,padding:"2px 8px",borderRadius:99,
                      background:`${kat.color}15`,border:`1px solid ${kat.color}35`,color:kat.color,
                      fontFamily:"'Poppins',sans-serif"}}>
                      {k.kat} ({k.count})
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {tip && (
        <div style={{position:"fixed",left:tip.x,top:tip.y,transform:"translate(-50%,-100%)",pointerEvents:"none",zIndex:9999,
          background:"rgba(7,24,16,0.98)",border:`1px solid ${tip.row.level.color}`,borderRadius:14,padding:"12px 18px",
          boxShadow:`0 8px 32px rgba(0,0,0,0.5)`,minWidth:220}}>
          <p style={{fontSize:12,fontWeight:700,color:"#fff",marginBottom:4,fontFamily:"'Poppins',sans-serif"}}>{tip.row.sec.fullName}</p>
          <p style={{fontSize:10,color:tip.row.level.color,fontWeight:700,marginBottom:8,fontFamily:"'Poppins',sans-serif"}}>{tip.row.level.label}</p>
          {[
            ["Jumlah Tugasan", `${tip.row.total}`],
            ["Bilangan Pegawai", `${tip.row.pegawai} org (boleh edit)`],
            ["Nisbah Beban", `${tip.row.ratio} tugasan/pegawai`],
            ["Kategori Tertinggi", tip.row.katList[0]?.kat ?? "-"],
          ].map(([k,v]) => (
            <div key={k} style={{display:"flex",justifyContent:"space-between",gap:20,marginBottom:4}}>
              <span style={{fontSize:10,color:"rgba(160,230,180,0.75)",fontFamily:"'Poppins',sans-serif"}}>{k}</span>
              <span style={{fontSize:10,fontWeight:700,color:"#fff",fontFamily:"'DM Mono',monospace"}}>{v}</span>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}


// ══════════════════════════════════════════════════════
// CARTA 3 — Impak Program by Sektor (Horizontal Lollipop)
// ══════════════════════════════════════════════════════
// Sector & Bahagian from KPKM Org Chart (14 Mei 2026)
// Impact = how much each bahagian benefits from each seksyen's programs
const SEKTOR_DATA = [
  {
    sektor: "Pejabat KSU",
    desc: "Pentadbiran Am & Unit Sokongan Kementerian",
    bahagian: ["Pejabat KSU", "Unit Audit Dalam", "Unit Integriti", "Penasihat Undang-Undang"],
    vals: [
      { seksyen: "S1 — Pentadbiran",       nilai: 92, color: SEC_C[0] },
      { seksyen: "S2 — Kualiti & Majlis",   nilai: 95, color: SEC_C[1] },
      { seksyen: "S3 — Aset & Parking",     nilai: 75, color: SEC_C[2] },
      { seksyen: "S4 — Perpustakaan",       nilai: 60, color: SEC_C[3] },
      { seksyen: "S5 — Kebersihan Bangunan",nilai: 88, color: "#D4956A" },
    ],
  },
  {
    sektor: "Sektor Pengurusan",
    desc: "Bawah SUS Kanan Pengurusan",
    bahagian: ["Bhg. Sumber Manusia", "Bhg. Kewangan", "Bhg. Akaun", "Bhg. Perkhidmatan Digital", "Bhg. Pentadbiran"],
    vals: [
      { seksyen: "S1 — Pentadbiran",       nilai: 95, color: SEC_C[0] },
      { seksyen: "S2 — Kualiti & Majlis",   nilai: 80, color: SEC_C[1] },
      { seksyen: "S3 — Aset & Parking",     nilai: 90, color: SEC_C[2] },
      { seksyen: "S4 — Perpustakaan",       nilai: 72, color: SEC_C[3] },
      { seksyen: "S5 — Kebersihan Bangunan",nilai: 95, color: "#D4956A" },
    ],
  },
  {
    sektor: "Sektor Pengurusan Strategik",
    desc: "Bawah TKSU Pengurusan Strategik",
    bahagian: ["Bhg. Dasar & Perancangan Strategik", "Bhg. Pembangunan Kapasiti & Latihan", "Bhg. Antarabangsa", "Bhg. Pembangunan Perniagaan & Pelaburan", "Bhg. Pengurusan Pertanian", "Majlis KPKM"],
    vals: [
      { seksyen: "S1 — Pentadbiran",       nilai: 68, color: SEC_C[0] },
      { seksyen: "S2 — Kualiti & Majlis",   nilai: 95, color: SEC_C[1] },
      { seksyen: "S3 — Aset & Parking",     nilai: 70, color: SEC_C[2] },
      { seksyen: "S4 — Perpustakaan",       nilai: 85, color: SEC_C[3] },
      { seksyen: "S5 — Kebersihan Bangunan",nilai: 60, color: "#D4956A" },
    ],
  },
  {
    sektor: "Sektor Pembangunan",
    desc: "Bawah TKSU Pembangunan",
    bahagian: ["Bhg. Sekuriti Makanan", "Bhg. Industri Padi", "Bhg. Industri Makanan & Aset Tani", "Bhg. Pembangunan", "Bhg. Pertanian", "Kawasan Letak Kenderaan (Parking)"],
    vals: [
      { seksyen: "S1 — Pentadbiran",       nilai: 55, color: SEC_C[0] },
      { seksyen: "S2 — Kualiti & Majlis",   nilai: 72, color: SEC_C[1] },
      { seksyen: "S3 — Aset & Parking",     nilai: 88, color: SEC_C[2] },
      { seksyen: "S4 — Perpustakaan",       nilai: 90, color: SEC_C[3] },
      { seksyen: "S5 — Kebersihan Bangunan",nilai: 82, color: "#D4956A" },
    ],
  },
];

function ImpakProgramSektor() {
  const p = useAnimate(1000);
  const [hovSek, setHovSek] = useState<number|null>(null);

  return (
    <ChartCard
      title="Impak Program Mengikut Sektor & Bahagian"
      subtitle="Setiap program yang dilaksanakan — sektor dan bahagian mana yang menerima impak"
      note="Bar menunjukkan tahap impak yang diterima oleh setiap sektor daripada program seksyen berkenaan"
    >
      {/* Legend */}
      <div style={{display:"flex",gap:16,padding:"0 20px 8px",flexWrap:"wrap"}}>
        {secData.map((d)=>(
          <div key={d.id} style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:12,height:12,borderRadius:3,background:d.color,boxShadow:`0 0 6px ${d.color}60`}}/>
            <span style={{fontSize:11,fontWeight:600,color:d.color,fontFamily:"'Poppins',sans-serif"}}>{d.label}</span>
          </div>
        ))}
      </div>

      <div style={{padding:"0 20px 20px",display:"flex",flexDirection:"column",gap:12}}>
        {SEKTOR_DATA.map((sek,si)=>{
          const isHov = hovSek === si;
          const delay = si * 120;
          const ep = easeOutCubic(Math.max(0,Math.min(1,(p*1000-delay)/(1000-delay))));
          return (
            <div key={sek.sektor}
              onMouseEnter={()=>setHovSek(si)} onMouseLeave={()=>setHovSek(null)}
              style={{background:isHov?"rgba(42,157,92,0.10)":"rgba(42,157,92,0.04)",border:`1px solid ${isHov?"rgba(42,157,92,0.38)":"rgba(42,157,92,0.14)"}`,borderRadius:14,padding:"12px 16px",transition:"all .2s"}}>

              {/* Sektor header */}
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:8}}>
                <div>
                  <span style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:"'Poppins',sans-serif",display:"block"}}>{sek.sektor}</span>
                  <span style={{fontSize:9,color:"rgba(160,230,180,0.60)",fontFamily:"'Poppins',sans-serif"}}>{sek.desc}</span>
                </div>
              </div>

              {/* Bahagian list */}
              <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:10}}>
                {sek.bahagian.map(b=>(
                  <span key={b} style={{fontSize:9,padding:"2px 8px",borderRadius:99,background:"rgba(42,157,92,0.10)",border:"1px solid rgba(42,157,92,0.22)",color:"rgba(180,240,200,0.85)",fontFamily:"'Poppins',sans-serif"}}>
                    {b}
                  </span>
                ))}
              </div>

              {/* Impact bars per seksyen */}
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                {sek.vals.map((v)=>{
                  const barP = ep * v.nilai;
                  return (
                    <div key={v.seksyen} style={{display:"flex",alignItems:"center",gap:10}}>
                      <span style={{fontSize:10,color:"rgba(200,230,210,0.85)",width:170,flexShrink:0,fontFamily:"'Poppins',sans-serif"}}>{v.seksyen}</span>
                      <div style={{flex:1,height:8,background:"rgba(255,255,255,0.06)",borderRadius:99,overflow:"hidden"}}>
                        <div style={{height:"100%",width:`${barP}%`,background:v.color,borderRadius:99,boxShadow:`0 0 8px ${v.color}70`}}/>
                      </div>
                      <span style={{fontFamily:"'DM Mono',monospace",fontSize:11,fontWeight:700,color:v.color,width:36,textAlign:"right"}}>{Math.round(barP)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}

// ══════════════════════════════════════════════════════
// CARTA 4 — Impak Organisasi (Treemap)
// ══════════════════════════════════════════════════════
const TREE_DATA = [
  { label:"Operasi",               value:42, desc:`${sections[0]?.tasks.length??70} tugasan S1`, color:ROYAL    },
  { label:"Pengurusan Aset",        value:24, desc:`${sections[2]?.tasks.length??50} tugasan S3`, color:"#5DBEAA" },
  { label:"Kualiti & Protokol",     value:16, desc:`${sections[1]?.tasks.length??17} tugasan S2`, color:GOLD     },
  { label:"Perkhidmatan Ilmu",      value:12, desc:`${sections[3]?.tasks.length??14} tugasan S4`, color:"#A8D87A" },
  { label:"Tadbir Urus",            value:6,  desc:"ISO 9001 & Pematuhan",                         color:"#D4956A" },
];

function buildTreemap(data:typeof TREE_DATA,W:number,H:number){
  const total=data.reduce((s,d)=>s+d.value,0);
  const rects:{x:number;y:number;w:number;h:number;d:typeof TREE_DATA[0]}[]=[];
  let remaining=[...data.map(d=>({...d,area:(d.value/total)*W*H}))];
  let x=0;let y=0;let rw=W;let rh=H;
  while(remaining.length>0){
    const item=remaining.shift()!;
    if(rw>=rh){const w=item.area/rh;rects.push({x,y,w,h:rh,d:item});x+=w;rw-=w;}
    else{const h=item.area/rw;rects.push({x,y,w:rw,h,d:item});y+=h;rh-=h;}
  }
  return rects;
}

function ImpakOrganisasi(){
  const [mounted,setMounted]=useState(false);
  const [hov,setHov]=useState<string|null>(null);
  useEffect(()=>{const t=setTimeout(()=>setMounted(true),300);return()=>clearTimeout(t);},[]);
  const W=700;const H=220;
  const rects=buildTreemap(TREE_DATA,W,H);
  return (
    <ChartCard title="Taburan Impak Organisasi" subtitle="Agihan nilai mengikut kategori strategik — saiz petak menggambarkan skop tugasan">
      <div style={{padding:"0 20px 16px"}}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:"block",borderRadius:10,overflow:"hidden"}} onMouseLeave={()=>setHov(null)}>
          {rects.map((rect,i)=>{
            const isHov=hov===rect.d.label;
            const others=hov!==null&&!isHov;
            return(
              <g key={rect.d.label} onMouseEnter={()=>setHov(rect.d.label)} onMouseLeave={()=>setHov(null)} style={{cursor:"pointer"}}>
                <rect x={rect.x+1} y={rect.y+1} width={rect.w-2} height={rect.h-2} rx={6}
                  fill={rect.d.color} opacity={mounted?(others?0.50:isHov?1:0.82):0}
                  style={{transform:mounted?(isHov?"scale(1.02)":"scale(1)"):"scale(0.95)",transformOrigin:`${rect.x+rect.w/2}px ${rect.y+rect.h/2}px`,transition:"opacity .22s,transform .22s"}}/>
                {isHov&&<rect x={rect.x+1} y={rect.y+1} width={rect.w-2} height={rect.h-2} rx={6} fill="none" stroke="#fff" strokeWidth={2} opacity={0.7}/>}
                {rect.w>90&&rect.h>44&&<>
                  <text x={rect.x+rect.w/2} y={rect.y+rect.h/2-10} textAnchor="middle" fill="#fff" fontSize={Math.min(15,rect.w/5)} fontWeight={700} fontFamily="'Poppins',sans-serif">{rect.d.label}</text>
                  <text x={rect.x+rect.w/2} y={rect.y+rect.h/2+8} textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize={Math.min(12,rect.w/8)} fontFamily="'DM Mono',monospace">{rect.d.value}%</text>
                  {rect.h>80&&<text x={rect.x+rect.w/2} y={rect.y+rect.h/2+24} textAnchor="middle" fill="rgba(255,255,255,0.65)" fontSize={9} fontFamily="'Poppins',sans-serif">{rect.d.desc}</text>}
                </>}
              </g>
            );
          })}
        </svg>
      </div>
    </ChartCard>
  );
}

// ══════════════════════════════════════════════════════
// CARTA 5 — Matriks Impak vs Kos
// ══════════════════════════════════════════════════════
const BUBBLE_DATA = [
  { label:"Pengurusan Fasiliti",   kos:78, impak:90, tugasan:18, color:SEC_C[2] },
  { label:"Pengurusan Rekod DDMS", kos:32, impak:78, tugasan:12, color:SEC_C[0] },
  { label:"Program Tanpa Kertas",  kos:22, impak:88, tugasan:4,  color:ROYAL    },
  { label:"Majlis & Protokol",     kos:58, impak:75, tugasan:7,  color:SEC_C[1] },
  { label:"Audit ISO 9001:2015",   kos:42, impak:92, tugasan:5,  color:GOLD     },
  { label:"Perpustakaan Digital",  kos:28, impak:72, tugasan:10, color:SEC_C[3] },
  { label:"Aset & Kenderaan",      kos:68, impak:65, tugasan:15, color:SEC_C[2] },
  { label:"Pengurusan Kakitangan", kos:18, impak:82, tugasan:14, color:SEC_C[0] },
  { label:"Katalog Bahan",         kos:15, impak:68, tugasan:4,  color:SEC_C[3] },
];

function MatriksImpakKos(){
  const [shown,setShown]=useState<boolean[]>(BUBBLE_DATA.map(()=>false));
  const [hov,setHov]=useState<number|null>(null);
  const [tip,setTip]=useState<{x:number;y:number;d:typeof BUBBLE_DATA[0]}|null>(null);
  const rafs=useRef<number[]>([]);
  useEffect(()=>{
    BUBBLE_DATA.forEach((_,i)=>{
      const t=setTimeout(()=>{rafs.current.push(requestAnimationFrame(()=>setShown(prev=>{const n=[...prev];n[i]=true;return n;})));},300+i*100);
      return()=>clearTimeout(t);
    });
    return()=>rafs.current.forEach(r=>cancelAnimationFrame(r));
  },[]);
  const W=700;const H=260;
  const PAD={top:24,right:24,bottom:44,left:56};
  const CW=W-PAD.left-PAD.right;const CH=H-PAD.top-PAD.bottom;
  const xS=(v:number)=>(v/100)*CW;
  const yS=(v:number)=>CH-(v/100)*CH;
  const rS=(v:number)=>8+(v/18)*14;
  return(
    <ChartCard
      title="Matriks Impak vs Kos Inisiatif"
      subtitle="X = Kos Pelaksanaan · Y = Tahap Impak · Saiz = Bilangan Tugasan"
      note="Inisiatif mana dalam zon terbaik (kos rendah, impak tinggi)? Adakah inisiatif kos tinggi memberi impak mencukupi?"
    >
      <div style={{padding:"0 20px 16px",position:"relative"}}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:"block",overflow:"visible"}} onMouseLeave={()=>{setHov(null);setTip(null);}}>
          <defs><filter id="ic-glow"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <g transform={`translate(${PAD.left},${PAD.top})`}>
            {/* Quadrant background */}
            <rect x={0} y={0} width={CW/2} height={CH/2} fill="rgba(255,255,255,0.015)" rx={4}/>
            <rect x={0} y={CH/2} width={CW/2} height={CH/2} fill="rgba(255,255,255,0.008)" rx={4}/>
            <rect x={CW/2} y={0} width={CW/2} height={CH/2} fill="rgba(255,255,255,0.010)" rx={4}/>
            {/* Dividers */}
            <line x1={CW/2} y1={0} x2={CW/2} y2={CH} stroke="rgba(255,255,255,0.08)" strokeWidth={1} strokeDasharray="6,4"/>
            <line x1={0} y1={CH/2} x2={CW} y2={CH/2} stroke="rgba(255,255,255,0.08)" strokeWidth={1} strokeDasharray="6,4"/>
            {/* Quadrant labels */}
            <text x={8} y={14} fill="rgba(42,210,100,0.55)" fontSize={9} fontFamily="'Poppins',sans-serif" fontWeight={700}>⭐ KOS RENDAH · IMPAK TINGGI</text>
            <text x={CW/2+8} y={14} fill="rgba(255,255,255,0.18)" fontSize={9} fontFamily="'Poppins',sans-serif">KOS TINGGI · IMPAK TINGGI</text>
            <text x={8} y={CH-6} fill="rgba(255,255,255,0.14)" fontSize={9} fontFamily="'Poppins',sans-serif">KOS RENDAH · IMPAK RENDAH</text>
            <text x={CW/2+8} y={CH-6} fill="rgba(255,255,255,0.14)" fontSize={9} fontFamily="'Poppins',sans-serif">KOS TINGGI · IMPAK RENDAH</text>
            {/* Grid */}
            {[0,25,50,75,100].map(t=>(
              <g key={t}>
                <text x={-8} y={yS(t)} textAnchor="end" dominantBaseline="middle" fill="rgba(120,220,160,0.80)" fontSize={10} fontFamily="'DM Mono',monospace">{t}</text>
                <text x={xS(t)} y={CH+18} textAnchor="middle" fill="rgba(120,220,160,0.70)" fontSize={10} fontFamily="'DM Mono',monospace">{t}</text>
              </g>
            ))}
            <text x={CW/2} y={CH+34} textAnchor="middle" fill="rgba(160,230,180,0.80)" fontSize={11} fontFamily="'Poppins',sans-serif">Kos Pelaksanaan (%)</text>
            <text x={-44} y={CH/2} textAnchor="middle" fill="rgba(160,230,180,0.80)" fontSize={11} fontFamily="'Poppins',sans-serif" style={{transform:"rotate(-90deg)",transformOrigin:`-44px ${CH/2}px`}}>Tahap Impak</text>
            {/* Bubbles */}
            {BUBBLE_DATA.map((d,i)=>{
              const cx=xS(d.kos);const cy=yS(d.impak);const r=rS(d.tugasan);
              const vis=shown[i];const isHov=hov===i;
              return(
                <g key={i}
                  onMouseEnter={e=>{setHov(i);const s=(e.target as Element).closest("svg")!.getBoundingClientRect();setTip({x:s.left+(PAD.left+cx)*(s.width/W),y:s.top+(PAD.top+cy)*(s.height/H)-10,d});}}
                  onMouseLeave={()=>{setHov(null);setTip(null);}}
                  style={{cursor:"pointer"}}>
                  {isHov&&<circle cx={cx} cy={cy} r={r+10} fill={d.color} opacity={0.18} filter="url(#ic-glow)"/>}
                  <circle cx={cx} cy={cy} r={vis?r:0} fill={d.color}
                    opacity={vis?(isHov?1:0.85):0}
                    stroke={isHov?"#fff":"rgba(255,255,255,0.30)"} strokeWidth={isHov?2.5:1}
                    filter={isHov?"url(#ic-glow)":"none"}
                    style={{transform:vis?(isHov?"scale(1.12)":"scale(1)"):"scale(0.7) translateY(20px)",transformOrigin:`${cx}px ${cy}px`,transition:"all 0.9s cubic-bezier(0.4,0,0.2,1)"}}/>
                  {vis&&r>12&&<text x={cx} y={cy+1} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize={8} fontWeight={700} fontFamily="'DM Mono',monospace">{d.tugasan}</text>}
                  {vis&&isHov&&<text x={cx} y={cy+r+14} textAnchor="middle" fill={d.color} fontSize={9} fontWeight={700} fontFamily="'Poppins',sans-serif">{d.label}</text>}
                </g>
              );
            })}
          </g>
        </svg>
        {tip&&(
          <div style={{position:"fixed",left:tip.x,top:tip.y,transform:"translate(-50%,-100%)",pointerEvents:"none",zIndex:9999,background:"rgba(7,24,16,0.97)",border:`1px solid ${tip.d.color}`,borderRadius:12,padding:"10px 16px",boxShadow:`0 8px 32px rgba(0,0,0,0.5)`,minWidth:180}}>
            <p style={{fontSize:12,fontWeight:700,color:tip.d.color,marginBottom:8,fontFamily:"'Poppins',sans-serif"}}>{tip.d.label}</p>
            {[["Kos Pelaksanaan",`${tip.d.kos}%`],["Tahap Impak",`${tip.d.impak}%`],["Bil. Tugasan",`${tip.d.tugasan}`]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",gap:16,marginBottom:4}}>
                <span style={{fontSize:10,color:"rgba(160,230,180,0.80)",fontFamily:"'Poppins',sans-serif"}}>{k}</span>
                <span style={{fontSize:11,fontWeight:700,color:"#fff",fontFamily:"'DM Mono',monospace"}}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ChartCard>
  );
}

// ══════════════════════════════════════════════════════
// MAIN — full-width single column layout
// ══════════════════════════════════════════════════════
export function AnalyticsDashboard() {
  const [visible, setVisible] = useState(false);
  const [torch, setTorch]     = useState({ x: 0, y: 0 });
  const torchTimer = useRef<number>(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { const t = setTimeout(() => setVisible(true), 100); return () => clearTimeout(t); }, []);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    clearTimeout(torchTimer.current);
    torchTimer.current = window.setTimeout(() => setTorch({ x, y }), 200);
  }, []);

  return (
    <div ref={ref} onMouseMove={onMouseMove}
      style={{
        position: "relative", overflow: "hidden",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 1.2s ease, transform 1.2s ease",
        display: "flex", flexDirection: "column", gap: 14,
      }}>
      {/* Torchlight */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0,
        background: `radial-gradient(circle 500px at ${torch.x}px ${torch.y}px, rgba(42,157,92,0.40) 0%, rgba(42,157,92,0.20) 40%, rgba(42,157,92,0.08) 65%, transparent 80%), radial-gradient(circle 220px at ${torch.x}px ${torch.y}px, rgba(180,255,210,0.18) 0%, transparent 60%)`,
        transition: "background 0.25s ease",
      }} />

      {/* Full-width charts */}
      <div style={{ position: "relative", zIndex: 1 }}><LandskapKompleksiti /></div>
      <div style={{ position: "relative", zIndex: 1 }}><ImpakProgramSektor /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, position: "relative", zIndex: 1 }}>
        <ImpakOrganisasi />
        <MatriksImpakKos />
      </div>
    </div>
  );
}
