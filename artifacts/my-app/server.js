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
  const { code } = req.query;
  if (!code) return res.redirect('/');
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
  res.redirect('/');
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
