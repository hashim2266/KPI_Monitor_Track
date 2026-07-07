import { useState, useEffect, useCallback } from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes";
import Login from "./pages/Login";
import { getAuth, logout } from "./auth";

const IDLE_TIMEOUT = 30 * 60 * 1000; // 30 min

export default function App() {
  // TEMP: auth disabled for testing — re-enable before deployment
  const [authed, setAuthed] = useState(true); // was: () => !!getAuth()
  const [idleWarning, setIdleWarning] = useState(false);

  // Auto-logout on idle
  const resetTimer = useCallback(() => {
    setIdleWarning(false);
  }, []);

  useEffect(() => {
    if (!authed) return;

    let warnTimer: number;
    let logoutTimer: number;

    const reset = () => {
      clearTimeout(warnTimer);
      clearTimeout(logoutTimer);
      setIdleWarning(false);
      warnTimer  = window.setTimeout(() => setIdleWarning(true), IDLE_TIMEOUT - 60_000); // warn 1 min before
      logoutTimer = window.setTimeout(() => { logout(); setAuthed(false); }, IDLE_TIMEOUT);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, reset, { passive: true }));
    reset();

    return () => {
      clearTimeout(warnTimer);
      clearTimeout(logoutTimer);
      events.forEach(e => window.removeEventListener(e, reset));
    };
  }, [authed]);

  if (!authed) {
    return <Login onSuccess={() => setAuthed(true)} />;
  }

  return (
    <>
      <RouterProvider router={router} />

      {/* Idle warning banner */}
      {idleWarning && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          background: 'rgba(8,38,18,0.95)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(201,168,76,0.60)',
          borderRadius: 14, padding: '14px 20px',
          boxShadow: '0 0 24px rgba(201,168,76,0.30)',
          display: 'flex', alignItems: 'center', gap: 12, maxWidth: 320,
          fontFamily: "'DM Sans',sans-serif",
        }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#C9A84C', marginBottom: 4 }}>
              ⚠ Sesi Hampir Tamat
            </p>
            <p style={{ fontSize: 11, color: 'rgba(232,245,238,0.70)', marginBottom: 10 }}>
              Anda akan dilog keluar dalam 1 minit kerana tidak aktif.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={resetTimer}
                style={{ padding: '5px 14px', borderRadius: 7, background: '#2A9D5C', border: 'none', color: '#071810', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                Teruskan
              </button>
              <button onClick={() => { logout(); setAuthed(false); }}
                style={{ padding: '5px 14px', borderRadius: 7, background: 'rgba(42,157,92,0.10)', border: '1px solid rgba(42,157,92,0.25)', color: '#2A9D5C', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>
                Log Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
