// WHOOP API configuration. Endpoints from developer.whoop.com.

export const WHOOP = {
  authEndpoint: 'https://api.prod.whoop.com/oauth/oauth2/auth',
  tokenEndpoint: 'https://api.prod.whoop.com/oauth/oauth2/token',
  apiBase: 'https://api.prod.whoop.com/developer/v1',

  // Requested scopes. `offline` is required to get a refresh token — without it
  // the user has to re-auth every hour. This was the user's #1 frustration with
  // their existing Replit app.
  scopes: [
    'offline',
    'read:recovery',
    'read:cycles',
    'read:sleep',
    'read:workout',
    'read:profile',
    'read:body_measurement',
  ],
};

// Read from environment. Required at runtime; the app will refuse to launch
// the WHOOP flow if this is missing and surface a clear error in the UI.
export const WHOOP_CLIENT_ID = process.env.EXPO_PUBLIC_WHOOP_CLIENT_ID ?? '';

// URL of our token-exchange backend. The backend holds the client_secret
// (which can never live in a mobile binary) and forwards code → tokens.
export const WHOOP_TOKEN_PROXY = process.env.EXPO_PUBLIC_WHOOP_TOKEN_PROXY ?? '';
