import express from 'express';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import crypto from 'crypto';

const app = express();
const PORT = 3001;

const WHOOP_CLIENT_ID = process.env.VITE_WHOOP_CLIENT_ID;
const WHOOP_CLIENT_SECRET = process.env.VITE_WHOOP_CLIENT_SECRET;
const REDIRECT_URI = 'https://f92f5e75-48e4-49f9-8750-2fda08c171f1-00-2nhcglji3kgr.kirk.replit.dev/callback';
const TOKEN_FILE = '.whoop_token.json';

let accessToken = null;
let refreshToken = null;
let tokenExpiresAt = 0;

function loadToken() {
  try {
    if (existsSync(TOKEN_FILE)) {
      const d = JSON.parse(readFileSync(TOKEN_FILE, 'utf8'));
      accessToken = d.access_token || null;
      refreshToken = d.refresh_token || null;
      tokenExpiresAt = d.expires_at || 0;
      console.log('WHOOP token loaded from disk, expires:', new Date(tokenExpiresAt).toISOString());
    }
  } catch (e) { console.error('Failed to load token:', e.message); }
}

function saveToken(data) {
  accessToken = data.access_token;
  if (data.refresh_token) refreshToken = data.refresh_token;
  const expiresIn = data.expires_in || 3600;
  tokenExpiresAt = Date.now() + (expiresIn - 120) * 1000; // refresh 2min early
  writeFileSync(TOKEN_FILE, JSON.stringify({
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at: tokenExpiresAt,
  }));
  console.log('WHOOP token saved. Has refresh_token:', !!refreshToken, '| Expires:', new Date(tokenExpiresAt).toISOString());
}

async function refreshAccessToken() {
  if (!refreshToken) return false;
  console.log('Refreshing WHOOP token...');
  try {
    const response = await fetch('https://api.prod.whoop.com/oauth/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: WHOOP_CLIENT_ID,
        client_secret: WHOOP_CLIENT_SECRET,
      }),
    });
    const data = await response.json();
    if (data.access_token) { saveToken(data); console.log('Token refreshed successfully'); return true; }
    console.error('Token refresh failed:', data);
  } catch (e) { console.error('Token refresh error:', e.message); }
  return false;
}

async function ensureToken() {
  if (!accessToken) return false;
  if (Date.now() < tokenExpiresAt) return true;
  return refreshAccessToken();
}

async function whoopFetch(path) {
  const ok = await ensureToken();
  if (!ok) return { _status: 401 };
  const url = `https://api.prod.whoop.com${path}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
  });
  const text = await response.text();
  console.log(`WHOOP ${path} → ${response.status}`);
  if (response.status === 401) {
    // Try one refresh then retry
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const retry = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
      });
      const retryText = await retry.text();
      if (retry.status === 401) { accessToken = null; return { _status: 401 }; }
      try { return JSON.parse(retryText); } catch { return { _error: retryText, _status: retry.status }; }
    }
    accessToken = null; return { _status: 401 };
  }
  try { return JSON.parse(text); } catch { return { _error: text, _status: response.status }; }
}

loadToken();

const pendingStates = new Set();

app.get('/auth/whoop', (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  pendingStates.add(state);
  setTimeout(() => pendingStates.delete(state), 10 * 60 * 1000);
  const params = new URLSearchParams({
    client_id: WHOOP_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'read:recovery read:cycles read:sleep read:body_measurement read:workout read:profile',
    state,
  });
  res.redirect(`https://api.prod.whoop.com/oauth/oauth2/auth?${params}`);
});

app.get('/callback', async (req, res) => {
  const { code, state, error, error_description } = req.query;
  if (state && !pendingStates.has(state)) {
    console.warn('OAuth state mismatch:', state);
    return res.send(`<!DOCTYPE html><html><head><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0a0a0a;font-family:sans-serif;color:#ff4444;padding:20px;box-sizing:border-box}</style></head><body><div style="max-width:400px;text-align:center"><div style="font-size:36px;margin-bottom:16px">&#10007;</div><div style="font-size:16px;font-weight:700;margin-bottom:12px">WHOOP Auth Error</div><div style="font-size:13px;color:#aaa">State mismatch — please try connecting again.</div></div></body></html>`);
  }
  if (state) pendingStates.delete(state);
  console.log('Callback received:', { code: code ? 'present' : 'missing', error, error_description });
  if (!code) {
    return res.send(`<!DOCTYPE html><html><head><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0a0a0a;font-family:sans-serif;color:#ff4444;padding:20px;box-sizing:border-box}</style></head><body><div style="max-width:400px;text-align:center"><div style="font-size:36px;margin-bottom:16px">&#10007;</div><div style="font-size:16px;font-weight:700;margin-bottom:12px">WHOOP Auth Error</div><div style="font-size:13px;color:#aaa;margin-bottom:8px">Error: ${error || 'no code returned'}</div><div style="font-size:12px;color:#888;word-break:break-word">${error_description || JSON.stringify(req.query)}</div></div></body></html>`);
  }
  try {
    const response = await fetch('https://api.prod.whoop.com/oauth/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        client_id: WHOOP_CLIENT_ID,
        client_secret: WHOOP_CLIENT_SECRET,
      }),
    });
    const data = await response.json();
    if (data.access_token) {
      saveToken(data);
    } else {
      console.error('Token exchange failed:', data);
    }
  } catch (err) {
    console.error('Token exchange error:', err);
  }
  res.send(`<!DOCTYPE html><html><head><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0a0a0a;font-family:sans-serif;color:#00ff87}</style></head><body><div style="text-align:center"><div style="font-size:48px;margin-bottom:16px">&#10003;</div><div style="font-size:18px;font-weight:700">WHOOP Connected!</div><div style="font-size:13px;color:#888;margin-top:8px">This window will close automatically...</div></div><script>try{window.opener&&window.opener.postMessage('whoop_connected','*');}catch(e){}setTimeout(()=>window.close(),1500);</script></body></html>`);
});

app.get('/whoop/recovery', async (req, res) => {
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });
  const data = await whoopFetch('/developer/v2/recovery?limit=1');
  if (data._status === 401) return res.status(401).json({ error: 'Token expired' });
  if (data._error) return res.status(500).json({ error: data._error });
  res.json(data);
});

app.get('/whoop/sleep', async (req, res) => {
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });
  const data = await whoopFetch('/developer/v2/activity/sleep?limit=1');
  if (data._status === 401) return res.status(401).json({ error: 'Token expired' });
  if (data._error) return res.status(500).json({ error: data._error });
  res.json(data);
});

app.get('/whoop/cycle', async (req, res) => {
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });
  const data = await whoopFetch('/developer/v1/cycle?limit=1');
  if (data._status === 401) return res.status(401).json({ error: 'Token expired' });
  if (data._error) return res.status(500).json({ error: data._error });
  res.json(data);
});

app.get('/whoop/body', async (req, res) => {
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });
  const data = await whoopFetch('/developer/v1/user/measurement/body');
  if (data._status === 401) return res.status(401).json({ error: 'Token expired' });
  if (data._error) return res.status(500).json({ error: data._error });
  res.json(data);
});

app.listen(PORT, () => console.log(`WHOOP OAuth server running on http://localhost:${PORT}`));
