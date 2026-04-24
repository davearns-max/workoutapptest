// App-wide settings store. Persists palette + density to AsyncStorage.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { PaletteKey, DensityKey } from '@/tokens';

type SettingsState = {
  palette: PaletteKey;
  density: DensityKey;
  hydrated: boolean;
  setPalette: (p: PaletteKey) => void;
  setDensity: (d: DensityKey) => void;
  hydrate: () => Promise<void>;
};

const STORAGE_KEY = 'apex.settings.v1';

export const useSettings = create<SettingsState>((set, get) => ({
  palette: 'signal',
  density: 'comfortable',
  hydrated: false,

  setPalette: (palette) => {
    set({ palette });
    void persist({ ...get(), palette });
  },
  setDensity: (density) => {
    set({ density });
    void persist({ ...get(), density });
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        set({ palette: parsed.palette ?? 'signal', density: parsed.density ?? 'comfortable' });
      }
    } catch {
      // ignore — fall back to defaults
    } finally {
      set({ hydrated: true });
    }
  },
}));

async function persist(state: Pick<SettingsState, 'palette' | 'density'>) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ palette: state.palette, density: state.density }),
    );
  } catch {
    // best-effort
  }
}
