// WHOOP OAuth flow. Drives expo-auth-session, sends the auth code to our
// backend for exchange, stores resulting tokens in SecureStore.

import { useEffect } from 'react';
import {
  exchangeCodeAsync,
  makeRedirectUri,
  ResponseType,
  useAuthRequest,
  type AuthRequestConfig,
} from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { WHOOP, WHOOP_CLIENT_ID, WHOOP_TOKEN_PROXY } from './config';
import { saveTokens, clearTokens, loadTokens, type StoredTokens } from './tokens';

WebBrowser.maybeCompleteAuthSession();

export const WHOOP_REDIRECT = makeRedirectUri({
  scheme: 'apex',
  path: 'oauth/whoop',
});

const discovery = {
  authorizationEndpoint: WHOOP.authEndpoint,
  tokenEndpoint: WHOOP.tokenEndpoint,
};

export type AuthResult =
  | { ok: true; tokens: StoredTokens }
  | { ok: false; error: string };

/**
 * React hook that powers the "Connect WHOOP" button. Returns:
 *   request   — null until ready
 *   promptAsync — call when the user taps the button
 *   result    — last result (success/error/null)
 */
export function useWhoopAuth(onSuccess?: (t: StoredTokens) => void) {
  const config: AuthRequestConfig = {
    clientId: WHOOP_CLIENT_ID,
    scopes: WHOOP.scopes,
    redirectUri: WHOOP_REDIRECT,
    responseType: ResponseType.Code,
    usePKCE: false, // WHOOP doesn't support PKCE; we use a backend instead.
  };

  const [request, response, promptAsync] = useAuthRequest(config, discovery);

  useEffect(() => {
    if (response?.type !== 'success') return;
    const code = response.params.code;
    if (!code) return;
    void exchangeCode(code).then((res) => {
      if (res.ok && onSuccess) onSuccess(res.tokens);
    });
  }, [response, onSuccess]);

  return { request, response, promptAsync };
}

/**
 * Send the auth code to our backend, which adds the client_secret and
 * forwards to WHOOP. Returns the resulting access + refresh tokens.
 */
export async function exchangeCode(code: string): Promise<AuthResult> {
  if (!WHOOP_TOKEN_PROXY) {
    return { ok: false, error: 'WHOOP token proxy URL not configured. See README.' };
  }
  try {
    const res = await fetch(`${WHOOP_TOKEN_PROXY}/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, redirect_uri: WHOOP_REDIRECT }),
    });
    if (!res.ok) {
      const body = await res.text();
      return { ok: false, error: `Token exchange failed: ${res.status} ${body}` };
    }
    const json = await res.json();
    const tokens = normalizeTokenResponse(json);
    await saveTokens(tokens);
    return { ok: true, tokens };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Refresh the access token using the stored refresh token. Called automatically
 * before any API call when the access token is within 60s of expiry.
 */
export async function refreshTokens(): Promise<AuthResult> {
  if (!WHOOP_TOKEN_PROXY) {
    return { ok: false, error: 'WHOOP token proxy URL not configured.' };
  }
  const existing = await loadTokens();
  if (!existing) return { ok: false, error: 'No stored tokens to refresh.' };
  try {
    const res = await fetch(`${WHOOP_TOKEN_PROXY}/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: existing.refreshToken }),
    });
    if (!res.ok) {
      const body = await res.text();
      return { ok: false, error: `Refresh failed: ${res.status} ${body}` };
    }
    const json = await res.json();
    const tokens = normalizeTokenResponse(json);
    await saveTokens(tokens);
    return { ok: true, tokens };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

export async function disconnect(): Promise<void> {
  await clearTokens();
}

function normalizeTokenResponse(json: {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}): StoredTokens {
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token,
    expiresAt: Date.now() + json.expires_in * 1000,
  };
}

// Only used for testing the exchange flow programmatically.
export const __test__ = { exchangeCodeAsync };
