import { useState, useRef, useEffect } from 'react';
import { Shield, Eye, EyeOff, Lock, Mail, AlertCircle, Ban, CheckCircle2, Clock3, Send, User } from 'lucide-react';
import { login, getAuth, isDomainAllowed, submitAccessRequest, type LoginResult } from '../auth';
import { sbSubmitRequest } from '../supabase';

const ROYAL = '#2A9D5C';
const GOLD  = '#C9A84C';
const DARK  = '#071810';

interface Props { onSuccess: () => void }

type View = 'login' | 'request' | 'submitted';

export default function Login({ onSuccess }: Props) {
  const [view, setView]         = useState<View>('login');
  // Login state
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked]     = useState(false);
  const [lockSec, setLockSec]   = useState(0);
  // Request state
  const [reqName, setReqName]     = useState('');
  const [reqEmail, setReqEmail]   = useState('');
  const [reqSection, setReqSection] = useState('Seksyen 1 — Pengurusan & Kewangan');
  const [reqReason, setReqReason] = useState('');
  const timerRef = useRef<number>(0);

  useEffect(() => { if (getAuth()) onSuccess(); }, []);

  useEffect(() => {
    if (!locked) return;
    setLockSec(30);
    timerRef.current = window.setInterval(() => {
      setLockSec(s => { if (s <= 1) { clearInterval(timerRef.current); setLocked(false); setAttempts(0); return 0; } return s - 1; });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [locked]);

  if (!isDomainAllowed()) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#020d06', fontFamily: "'DM Sans',sans-serif" }}>
        <div style={{ textAlign: 'center', maxWidth: 400, padding: '0 24px' }}>
          <Ban style={{ width: 48, height: 48, color: 'rgba(201,168,76,0.70)', margin: '0 auto 16px' }} />
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: '#e8f5ee', marginBottom: 10 }}>Akses Ditolak</h2>
          <p style={{ fontSize: 13, color: 'rgba(42,157,92,0.70)', lineHeight: 1.6 }}>
            Sistem ini hanya boleh diakses melalui domain rasmi<br />
            <strong style={{ color: GOLD }}>kpkm.gov.my</strong>
          </p>
        </div>
      </div>
    );
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (locked || !email || !password) { setError('Sila isi semua medan.'); return; }
    setLoading(true); setError('');
    setTimeout(() => {
      const { result, user } = login(email, password);
      setLoading(false);
      if (result === 'ok' && user) { onSuccess(); return; }
      if (result === 'pending') { setError('Akaun anda masih menunggu kelulusan Superadmin. Semak e-mel anda.'); return; }
      if (result === 'rejected') { setError('Permohonan akses anda telah ditolak. Hubungi malaihashim@kpkm.gov.my.'); return; }
      const next = attempts + 1;
      setAttempts(next);
      if (next >= 5) { setLocked(true); setError('Terlalu banyak percubaan. Akaun dikunci 30 saat.'); }
      else setError(`E-mel atau kata laluan salah. (${5 - next} percubaan berbaki)`);
      setPassword('');
    }, 600);
  };

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName || !reqEmail || !reqReason) return;
    submitAccessRequest({ name: reqName, email: reqEmail, section: reqSection, reason: reqReason });
    // Also save to Supabase
    sbSubmitRequest({ name: reqName, email: reqEmail, section: reqSection, reason: reqReason });
    // Open mailto to superadmin
    const subject = encodeURIComponent(`[KPI Dashboard] Permohonan Akses — ${reqName}`);
    const body = encodeURIComponent(`Salam Encik Malaihashim,\n\nPermohonan akses baharu diterima:\n\nNama: ${reqName}\nE-mel: ${reqEmail}\nSeksyen: ${reqSection}\nSebab: ${reqReason}\n\nSila log masuk sebagai Superadmin untuk meluluskan permohonan ini.\n\nTerima kasih.`);
    window.open(`mailto:malaihashim@kpkm.gov.my?subject=${subject}&body=${body}`);
    setView('submitted');
  };

  const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(42,157,92,0.06)', border: '1px solid rgba(42,157,92,0.28)',
    borderRadius: 10, padding: '11px 12px 11px 40px', fontSize: 13, color: '#e8f5ee',
    outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s, box-shadow .2s', fontFamily: "'DM Sans',sans-serif",
  };
  const onF = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { (e.target as HTMLElement).style.cssText += ';border-color:rgba(42,157,92,0.65);box-shadow:0 0 0 2px rgba(42,157,92,0.18)'; };
  const onB = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { (e.target as HTMLElement).style.cssText += ';border-color:rgba(42,157,92,0.28);box-shadow:none'; };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'DM Sans',sans-serif",
      background: `radial-gradient(ellipse at 20% 20%,rgba(27,107,58,0.28) 0%,transparent 50%),radial-gradient(ellipse at 80% 80%,rgba(42,157,92,0.13) 0%,transparent 50%),linear-gradient(160deg,#020d06,#030f07,#020c05)`,
    }}>
      {/* Background orbs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {[{top:'10%',left:'5%',size:300,op:0.06},{top:'60%',left:'75%',size:400,op:0.04}].map((o,i) => (
          <div key={i} style={{ position:'absolute', top:o.top, left:o.left, width:o.size, height:o.size, borderRadius:'50%', background:ROYAL, opacity:o.op, filter:'blur(60px)' }} />
        ))}
      </div>

      <div style={{ width:'100%', maxWidth: view === 'request' ? 480 : 420, margin:'0 20px', background:'rgba(8,38,18,0.78)', backdropFilter:'blur(32px)', border:'1px solid rgba(42,157,92,0.42)', borderRadius:24, padding:'40px 36px 36px', boxShadow:'0 0 40px rgba(42,157,92,0.15), 0 32px 80px rgba(0,0,0,0.50)', position:'relative' }}>
        <div style={{ position:'absolute', top:0, left:'20%', right:'20%', height:2, background:`linear-gradient(to right,transparent,${GOLD},transparent)`, borderRadius:'0 0 4px 4px' }} />

        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ width:52, height:52, borderRadius:14, background:`${ROYAL}18`, border:'1px solid rgba(42,157,92,0.45)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 14px', boxShadow:'0 0 20px rgba(42,157,92,0.28)' }}>
            <Shield style={{ width:24, height:24, color:ROYAL }} />
          </div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:800, color:'#e8f5ee', margin:'0 0 5px', letterSpacing:'-0.01em' }}>KPI Analytical Dashboard</h1>
          <p style={{ fontSize:10, color:GOLD, letterSpacing:'0.12em', textTransform:'uppercase', margin:0 }}>Bahagian Pentadbiran KPKM • 2026</p>
        </div>

        {/* ── LOGIN VIEW ── */}
        {view === 'login' && (
          <form onSubmit={handleLogin} autoComplete="off">
            <div style={{ position:'relative', marginBottom:12 }}>
              <Mail style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', width:16, height:16, color:'rgba(42,157,92,0.55)', pointerEvents:'none' }} />
              <input style={inp} type="text" placeholder="E-mel (cth: nama@kpkm.gov.my)" value={email} disabled={locked||loading}
                onChange={e=>{setEmail(e.target.value);setError('');}} onFocus={onF} onBlur={onB} autoComplete="new-password" />
            </div>
            <div style={{ position:'relative', marginBottom:18 }}>
              <Lock style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', width:16, height:16, color:'rgba(42,157,92,0.55)', pointerEvents:'none' }} />
              <input style={{ ...inp, paddingRight:42 }} type={showPw?'text':'password'} placeholder="Kata laluan" value={password} disabled={locked||loading}
                onChange={e=>{setPassword(e.target.value);setError('');}} onFocus={onF} onBlur={onB} autoComplete="new-password" />
              <button type="button" onClick={()=>setShowPw(p=>!p)} style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'rgba(42,157,92,0.50)', padding:0, display:'flex' }}>
                {showPw ? <EyeOff style={{width:16,height:16}} /> : <Eye style={{width:16,height:16}} />}
              </button>
            </div>
            {error && (
              <div style={{ display:'flex', alignItems:'flex-start', gap:8, marginBottom:14, padding:'9px 12px', borderRadius:8, background:'rgba(180,60,60,0.12)', border:'1px solid rgba(180,60,60,0.30)' }}>
                <AlertCircle style={{ width:14, height:14, color:'#ff8080', flexShrink:0, marginTop:1 }} />
                <p style={{ fontSize:11, color:'#ff9090', margin:0, lineHeight:1.5 }}>{error}</p>
              </div>
            )}
            {locked && <div style={{ textAlign:'center', marginBottom:14, fontSize:11, color:'rgba(201,168,76,0.80)' }}>Boleh cuba semula dalam <strong>{lockSec}s</strong></div>}
            <button type="submit" disabled={locked||loading||!email||!password}
              style={{ width:'100%', padding:'12px', borderRadius:10, background:locked||loading?'rgba(42,157,92,0.28)':ROYAL, border:'none', color:locked||loading?'rgba(255,255,255,0.38)':DARK, fontSize:13, fontWeight:700, cursor:locked||loading?'not-allowed':'pointer', transition:'all .2s', boxShadow:locked||loading?'none':'0 0 20px rgba(42,157,92,0.40)', letterSpacing:'0.03em' }}>
              {loading?'Mengesahkan...':locked?`Dikunci (${lockSec}s)`:'Log Masuk'}
            </button>
            <button type="button" onClick={()=>{setView('request');setError('');}}
              style={{ width:'100%', marginTop:10, padding:'10px', borderRadius:10, background:'transparent', border:'1px solid rgba(42,157,92,0.25)', color:'rgba(42,157,92,0.70)', fontSize:12, fontWeight:600, cursor:'pointer', transition:'all .2s' }}
              onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background='rgba(42,157,92,0.08)';}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background='transparent';}}>
              Mohon Akses Baharu →
            </button>
            <p style={{ fontSize:10, color:'rgba(42,157,92,0.38)', textAlign:'center', marginTop:20, lineHeight:1.6 }}>
              Sistem untuk kegunaan dalaman sahaja.<br />Akses tidak sah adalah kesalahan jenayah.
            </p>
          </form>
        )}

        {/* ── REQUEST ACCESS VIEW ── */}
        {view === 'request' && (
          <form onSubmit={handleRequest}>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:16, fontWeight:700, color:'#e8f5ee', marginBottom:18, textAlign:'center' }}>
              Mohon Akses Sistem
            </h2>
            <p style={{ fontSize:11, color:'rgba(42,157,92,0.65)', textAlign:'center', marginBottom:20, lineHeight:1.6 }}>
              Permohonan anda akan dihantar kepada Superadmin<br />untuk kelulusan sebelum anda boleh log masuk.
            </p>

            {[
              { icon: <User style={{width:14,height:14,color:'rgba(42,157,92,0.55)',position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>, placeholder:'Nama penuh', value:reqName, set:setReqName, type:'text' },
              { icon: <Mail style={{width:14,height:14,color:'rgba(42,157,92,0.55)',position:'absolute',left:12,top:'50%',transform:'translateY(-50%)'}}/>, placeholder:'E-mel rasmi (@kpkm.gov.my)', value:reqEmail, set:setReqEmail, type:'email' },
            ].map(f => (
              <div key={f.placeholder} style={{ position:'relative', marginBottom:10 }}>
                {f.icon}
                <input style={inp} type={f.type} placeholder={f.placeholder} value={f.value}
                  onChange={e=>{f.set(e.target.value);}} onFocus={onF} onBlur={onB} required />
              </div>
            ))}

            <select value={reqSection} onChange={e=>setReqSection(e.target.value)} onFocus={onF} onBlur={onB}
              style={{ ...inp, padding:'11px 12px', appearance:'none', cursor:'pointer', marginBottom:10 }}>
              {['Seksyen 1 — Pengurusan & Kewangan','Seksyen 2 — Kualiti, Majlis & Protokol','Seksyen 3 — Pengurusan Aset Awam','Seksyen 4 — Librari'].map(s=>(
                <option key={s} value={s} style={{ background:'#071810' }}>{s}</option>
              ))}
            </select>

            <textarea value={reqReason} onChange={e=>setReqReason(e.target.value)} onFocus={onF as never} onBlur={onB as never}
              placeholder="Sebab memerlukan akses..." rows={3} required
              style={{ ...inp, padding:'11px 12px', resize:'vertical', marginBottom:16, minHeight:72 }} />

            <button type="submit" disabled={!reqName||!reqEmail||!reqReason}
              style={{ width:'100%', padding:'12px', borderRadius:10, background:(!reqName||!reqEmail||!reqReason)?'rgba(42,157,92,0.28)':ROYAL, border:'none', color:(!reqName||!reqEmail||!reqReason)?'rgba(255,255,255,0.38)':DARK, fontSize:13, fontWeight:700, cursor:(!reqName||!reqEmail||!reqReason)?'not-allowed':'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
              <Send style={{width:14,height:14}} /> Hantar Permohonan
            </button>
            <button type="button" onClick={()=>setView('login')}
              style={{ width:'100%', marginTop:8, padding:'9px', borderRadius:10, background:'transparent', border:'1px solid rgba(42,157,92,0.20)', color:'rgba(42,157,92,0.55)', fontSize:11, cursor:'pointer' }}>
              ← Kembali Log Masuk
            </button>
          </form>
        )}

        {/* ── SUBMITTED VIEW ── */}
        {view === 'submitted' && (
          <div style={{ textAlign:'center' }}>
            <div style={{ width:52, height:52, borderRadius:'50%', background:'rgba(42,157,92,0.15)', border:'1px solid rgba(42,157,92,0.40)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <CheckCircle2 style={{ width:26, height:26, color:ROYAL }} />
            </div>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:18, fontWeight:700, color:'#e8f5ee', marginBottom:10 }}>Permohonan Dihantar!</h2>
            <p style={{ fontSize:12, color:'rgba(42,157,92,0.70)', lineHeight:1.7, marginBottom:16 }}>
              Permohonan anda telah dihantar kepada<br />
              <strong style={{color:GOLD}}>malaihashim@kpkm.gov.my</strong><br />
              untuk semakan dan kelulusan.
            </p>
            <div style={{ background:'rgba(201,168,76,0.08)', border:'1px solid rgba(201,168,76,0.25)', borderRadius:10, padding:'12px 14px', marginBottom:20, textAlign:'left' }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                <Clock3 style={{ width:13, height:13, color:GOLD }} />
                <span style={{ fontSize:11, fontWeight:700, color:GOLD }}>Langkah Seterusnya</span>
              </div>
              <ol style={{ margin:0, padding:'0 0 0 16px', fontSize:11, color:'rgba(232,245,238,0.65)', lineHeight:1.8 }}>
                <li>Superadmin akan semak permohonan anda</li>
                <li>Kata laluan sementara akan dihantar via e-mel</li>
                <li>Log masuk dan tukar kata laluan</li>
              </ol>
            </div>
            <button onClick={()=>setView('login')}
              style={{ width:'100%', padding:'11px', borderRadius:10, background:ROYAL, border:'none', color:DARK, fontSize:13, fontWeight:700, cursor:'pointer', boxShadow:'0 0 16px rgba(42,157,92,0.35)' }}>
              Kembali Log Masuk
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
