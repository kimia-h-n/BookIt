import { handle } from "../src/mock/mockServer";

const REFRESH_KEY = 'refresh_token';
let accessToken = null;    
let refreshPromise = null; 
let onAuthFail = () => { };

export class ApiError extends Error {
  constructor(status, message, data) { super(message); this.status = status; this.data = data; }
}

export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);
export const setAuthFailHandler = (fn) => { onAuthFail = fn; };

export function setSession({ accessToken: at, refreshToken: rt }) {
  accessToken = at;
  if (rt) localStorage.setItem(REFRESH_KEY, rt);
}
export function clearSession() {
  accessToken = null;
  localStorage.removeItem(REFRESH_KEY);
}
//todo: replace this with fetch when connecting to a real backend
async function transport(method, path, body, token) {
  return handle({ method, path, body, token });
}

function refreshTokens() {
  refreshPromise ||= transport('POST', '/auth/refresh', { refreshToken: getRefreshToken() })
    .then((res) => {
      if (res.status !== 200) throw new ApiError(res.status, 'Session expired');
      setSession(res.data);
    })
    .finally(() => { refreshPromise = null; });
  return refreshPromise;
}

async function send(method, path, body, { auth = true, retried = false } = {}) {
  let res;
  try {
    res = await transport(method, path, body, auth ? accessToken : null);
  } catch {
    throw new ApiError(0, 'Network error. Please check your connection.');
  }

  // Access token expired: refresh silently, then retry the original request once
  if (res.status === 401 && auth && !retried && getRefreshToken()) {
    try { await refreshTokens(); }
    catch { onAuthFail(); throw new ApiError(401, 'Your session has expired. Please sign in again.'); }
    return send(method, path, body, { auth, retried: true });
  }
  if (res.status === 401 && auth && retried) onAuthFail();

  if (res.status >= 400) throw new ApiError(res.status, res.data?.message || 'Something went wrong', res.data);
  return res.data;
}

export const http = {
  get: (p, o) => send('GET', p, undefined, o),
  post: (p, b, o) => send('POST', p, b, o),
  delete: (p, o) => send('DELETE', p, undefined, o),
};
