// ── Auth store ────────────────────────────────────────
export type UserRole   = 'superadmin' | 'admin' | 'staff';
export type UserStatus = 'pending' | 'approved' | 'rejected';

export interface AuthUser {
  username: string;
  email: string;
  role: UserRole;
  loginTime: number;
}

export interface AccessRequest {
  id: string;
  name: string;
  email: string;
  section: string;
  reason: string;
  requestedAt: number;
  status: UserStatus;
  password?: string; // set by superadmin on approval
}

const SESSION_KEY  = 'kpkm_auth';
const REQUESTS_KEY = 'kpkm_access_requests';
const TIMEOUT_MS   = 30 * 60 * 1000; // 30 min

const ALLOWED_DOMAIN = 'kpkm.gov.my';

// ── Built-in accounts (superadmin always pre-approved) ─
const BUILT_IN: Record<string, { password: string; role: UserRole; email: string }> = {
  'malaihashim@kpkm.gov.my': {
    password: 'Kpkm2026Admin',
    role:     'superadmin',
    email:    'malaihashim@kpkm.gov.my',
  },
  // Short alias — easier to type
  'malaihashim': {
    password: 'Kpkm2026Admin',
    role:     'superadmin',
    email:    'malaihashim@kpkm.gov.my',
  },
};

// ── Domain guard ──────────────────────────────────────
export function isDomainAllowed(): boolean {
  const h = window.location.hostname;
  return h === ALLOWED_DOMAIN
    || h.endsWith(`.${ALLOWED_DOMAIN}`)
    || h === 'localhost'
    || h === '127.0.0.1'
    || h.includes('makeproxy')
    || h.includes('figma.site');
}

// ── Access requests — localStorage cache + Supabase sync ──
// (Supabase calls are async; components import from supabase.ts directly)
export function getRequests(): AccessRequest[] {
  try { return JSON.parse(localStorage.getItem(REQUESTS_KEY) ?? '[]'); } catch { return []; }
}
export function cacheRequests(reqs: AccessRequest[]) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(reqs));
}

export function submitAccessRequest(req: Omit<AccessRequest, 'id' | 'requestedAt' | 'status'>): AccessRequest {
  const newReq: AccessRequest = { ...req, id: crypto.randomUUID(), requestedAt: Date.now(), status: 'pending' };
  cacheRequests([...getRequests(), newReq]);
  return newReq;
}

export function approveRequest(id: string, password: string): void {
  cacheRequests(getRequests().map(r => r.id === id ? { ...r, status: 'approved' as UserStatus, password } : r));
}

export function rejectRequest(id: string): void {
  cacheRequests(getRequests().map(r => r.id === id ? { ...r, status: 'rejected' as UserStatus } : r));
}

export function getPendingCount(): number {
  return getRequests().filter(r => r.status === 'pending').length;
}

// ── Login ─────────────────────────────────────────────
export type LoginResult = 'ok' | 'wrong' | 'pending' | 'rejected' | 'domain';

export function login(usernameOrEmail: string, password: string): { result: LoginResult; user?: AuthUser } {
  if (!isDomainAllowed()) return { result: 'domain' };

  const key = usernameOrEmail.toLowerCase().trim();

  // 1. Built-in accounts ALWAYS take priority — bypass access_requests entirely
  const builtin = BUILT_IN[key];
  if (builtin) {
    // Email found in built-in — check password regardless of any access_request
    if (builtin.password === password) {
      const user: AuthUser = { username: key, email: builtin.email, role: builtin.role, loginTime: Date.now() };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return { result: 'ok', user };
    }
    return { result: 'wrong' }; // right email, wrong password
  }

  // 2. Check approved access requests (non-built-in users only)
  const req = getRequests().find(r => r.email.toLowerCase() === key);
  if (req) {
    if (req.status === 'pending')  return { result: 'pending' };
    if (req.status === 'rejected') return { result: 'rejected' };
    if (req.status === 'approved' && req.password === password) {
      const role: UserRole = req.email === 'malaihashim@kpkm.gov.my' ? 'superadmin' : 'staff';
      const user: AuthUser = { username: req.email, email: req.email, role, loginTime: Date.now() };
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      return { result: 'ok', user };
    }
  }

  return { result: 'wrong' };
}

// ── Session helpers ───────────────────────────────────
export function logout(): void { localStorage.removeItem(SESSION_KEY); }

export function getAuth(): AuthUser | null {
  if (!isDomainAllowed()) return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const auth: AuthUser = JSON.parse(raw);
    if (Date.now() - auth.loginTime > TIMEOUT_MS) { logout(); return null; }
    auth.loginTime = Date.now();
    localStorage.setItem(SESSION_KEY, JSON.stringify(auth));
    return auth;
  } catch { return null; }
}

export function isSuperAdmin(): boolean { return getAuth()?.role === 'superadmin'; }
export function isAdmin(): boolean      { return ['superadmin','admin'].includes(getAuth()?.role ?? ''); }

// Clear any test/stale access requests (for superadmin use)
export function clearTestRequests(): void {
  localStorage.removeItem('kpkm_access_requests');
}
