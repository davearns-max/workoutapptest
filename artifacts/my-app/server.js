import express from 'express';
import fetch from 'node-fetch';

const app = express();
const PORT = 3001;

const WHOOP_CLIENT_ID = process.env.VITE_WHOOP_CLIENT_ID;
const WHOOP_CLIENT_SECRET = process.env.VITE_WHOOP_CLIENT_SECRET;
const REDIRECT_URI = 'https://f92f5e75-48e4-49f9-8750-2fda08c171f1-00-2nhcglji3kgr.kirk.replit.dev/callback';

let accessToken = null;

app.get('/auth/whoop', (req, res) => {
  const params = new URLSearchParams({
    client_id: WHOOP_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'read:recovery read:sleep read:body_measurement read:workout read:profile',
  });
  res.redirect(`https://api.prod.whoop.com/oauth/oauth2/auth?${params}`);
});

app.get('/callback', async (req, res) => {
  const { code, error, error_description } = req.query;
  console.log('Callback received:', { code: code ? 'present' : 'missing', error, error_description, allParams: req.query });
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
      accessToken = data.access_token;
      console.log('WHOOP token stored successfully');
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
  try {
    const response = await fetch('https://api.prod.whoop.com/developer/v1/recovery?limit=1', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.status === 401) { accessToken = null; return res.status(401).json({ error: 'Token expired' }); }
    res.json(await response.json());
  } catch (err) {
    console.error('Recovery fetch failed:', err);
    res.status(500).json({ error: 'Failed to fetch recovery data' });
  }
});

app.get('/whoop/sleep', async (req, res) => {
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const response = await fetch('https://api.prod.whoop.com/developer/v1/sleep?limit=1', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.status === 401) { accessToken = null; return res.status(401).json({ error: 'Token expired' }); }
    res.json(await response.json());
  } catch (err) {
    console.error('Sleep fetch failed:', err);
    res.status(500).json({ error: 'Failed to fetch sleep data' });
  }
});

app.get('/whoop/cycle', async (req, res) => {
  if (!accessToken) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const response = await fetch('https://api.prod.whoop.com/developer/v1/cycle?limit=1', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.status === 401) { accessToken = null; return res.status(401).json({ error: 'Token expired' }); }
    res.json(await response.json());
  } catch (err) {
    console.error('Cycle fetch failed:', err);
    res.status(500).json({ error: 'Failed to fetch cycle data' });
  }
});

app.listen(PORT, () => console.log(`WHOOP OAuth server running on http://localhost:${PORT}`));
