// Token storage. Uses expo-secure-store (Keychain on iOS, encrypted prefs on
// Android). Never write tokens to AsyncStorage or SQLite — those aren't
// encrypted at rest.

import * as SecureStore from 'expo-secure-store';

const KEY_ACCESS = 'apex.whoop.access_token';
const KEY_REFRESH = 'apex.whoop.refresh_token';
const KEY_EXPIRES = 'apex.whoop.expires_at';

export type StoredTokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // ms epoch
};

export async function saveTokens(t: StoredTokens): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEY_ACCESS, t.accessToken),
    SecureStore.setItemAsync(KEY_REFRESH, t.refreshToken),
    SecureStore.setItemAsync(KEY_EXPIRES, String(t.expiresAt)),
  ]);
}

export async function loadTokens(): Promise<StoredTokens | null> {
  const [access, refresh, expires] = await Promise.all([
    SecureStore.getItemAsync(KEY_ACCESS),
    SecureStore.getItemAsync(KEY_REFRESH),
    SecureStore.getItemAsync(KEY_EXPIRES),
  ]);
  if (!access || !refresh || !expires) return null;
  return {
    accessToken: access,
    refreshToken: refresh,
    expiresAt: parseInt(expires, 10),
  };
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(KEY_ACCESS),
    SecureStore.deleteItemAsync(KEY_REFRESH),
    SecureStore.deleteItemAsync(KEY_EXPIRES),
  ]);
}
