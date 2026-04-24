// Cloudflare Worker: WHOOP token-exchange proxy.
// The mobile app sends an auth code (or refresh token); we add the
// client_secret and forward to WHOOP. Secrets live in Worker env vars.
//
// Deploy with: cd worker && wrangler deploy
// Requires: wrangler login, then `wrangler secret put WHOOP_CLIENT_SECRET`.

export interface Env {
  WHOOP_CLIENT_ID: string;       // bound via wrangler.toml [vars]
  WHOOP_CLIENT_SECRET: string;   // bound via `wrangler secret put`
  ALLOWED_ORIGIN?: string;       // e.g. "*" for dev, your domain for prod
}

const TOKEN_ENDPOINT = 'https://api.prod.whoop.com/oauth/oauth2/token';

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const cors = corsHeaders(env.ALLOWED_ORIGIN ?? '*');

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    if (req.method !== 'POST') {
      return json({ error: 'method_not_allowed' }, 405, cors);
    }

    let body: { code?: string; refresh_token?: string; redirect_uri?: string };
    try {
      body = await req.json();
    } catch {
      return json({ error: 'invalid_json' }, 400, cors);
    }

    const params = new URLSearchParams({
      client_id: env.WHOOP_CLIENT_ID,
      client_secret: env.WHOOP_CLIENT_SECRET,
    });

    if (url.pathname.endsWith('/exchange')) {
      if (!body.code || !body.redirect_uri) {
        return json({ error: 'missing_code_or_redirect_uri' }, 400, cors);
      }
      params.set('grant_type', 'authorization_code');
      params.set('code', body.code);
      params.set('redirect_uri', body.redirect_uri);
    } else if (url.pathname.endsWith('/refresh')) {
      if (!body.refresh_token) {
        return json({ error: 'missing_refresh_token' }, 400, cors);
      }
      params.set('grant_type', 'refresh_token');
      params.set('refresh_token', body.refresh_token);
      params.set('scope', 'offline');
    } else {
      return json({ error: 'not_found' }, 404, cors);
    }

    const upstream = await fetch(TOKEN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json', ...cors },
    });
  },
};

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

function json(payload: unknown, status: number, extra: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', ...extra },
  });
}
