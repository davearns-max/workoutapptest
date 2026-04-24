// Design tokens — ported from prototype tokens.js
// Bold, editorial, WHOOP-adjacent. Dark-first. High-contrast.

export type Palette = {
  name: string;
  bg0: string; bg1: string; bg2: string; bg3: string;
  border: string; borderHi: string;
  accent: string; accentDim: string;
  warn: string; alert: string; info: string; purple: string;
  t0: string; t1: string; t2: string;
};

export type PaletteKey =
  | 'signal' | 'ember' | 'mono'
  | 'clinic' | 'solar' | 'glacier' | 'plasma';

export const PALETTES: Record<PaletteKey, Palette> = {
  signal: {
    name: 'Signal',
    bg0: '#05070B', bg1: '#0A0D14', bg2: '#11151F', bg3: '#1A1F2D',
    border: '#1C2030', borderHi: '#2A3147',
    accent: '#C6F84E', accentDim: 'rgba(198,248,78,0.12)',
    warn: '#FFB03A', alert: '#FF4D5E', info: '#4DE0FF', purple: '#B089FF',
    t0: '#F4F6FA', t1: '#8897AD', t2: '#4A5468',
  },
  ember: {
    name: 'Ember',
    bg0: '#08060A', bg1: '#0E0A10', bg2: '#17121B', bg3: '#211923',
    border: '#241C2A', borderHi: '#382A3F',
    accent: '#FF5A3C', accentDim: 'rgba(255,90,60,0.14)',
    warn: '#FFB03A', alert: '#FF3355', info: '#7ED1FF', purple: '#B089FF',
    t0: '#F6F2F0', t1: '#9E8B92', t2: '#5A4C55',
  },
  mono: {
    name: 'Mono',
    bg0: '#0A0A0A', bg1: '#0F0F0F', bg2: '#161616', bg3: '#1F1F1F',
    border: '#242424', borderHi: '#383838',
    accent: '#FFFFFF', accentDim: 'rgba(255,255,255,0.10)',
    warn: '#FFB03A', alert: '#FF4D5E', info: '#7ED1FF', purple: '#B089FF',
    t0: '#FAFAFA', t1: '#888888', t2: '#4A4A4A',
  },
  clinic: {
    name: 'Clinic',
    bg0: '#04070A', bg1: '#080C11', bg2: '#0F141B', bg3: '#171E28',
    border: '#1A222E', borderHi: '#2A3442',
    accent: '#00E5D1', accentDim: 'rgba(0,229,209,0.12)',
    warn: '#FFCB4A', alert: '#FF5068', info: '#6FB8FF', purple: '#9F86FF',
    t0: '#EEF3F7', t1: '#7E91A5', t2: '#44505F',
  },
  solar: {
    name: 'Solar',
    bg0: '#0B0807', bg1: '#11100D', bg2: '#1A1613', bg3: '#231E1A',
    border: '#251F1C', borderHi: '#3B3028',
    accent: '#FFC531', accentDim: 'rgba(255,197,49,0.14)',
    warn: '#FF9A3A', alert: '#FF4D5E', info: '#6CD0E5', purple: '#C79BFF',
    t0: '#FAF4EC', t1: '#9B8D7C', t2: '#544A40',
  },
  glacier: {
    name: 'Glacier',
    bg0: '#F4F6FA', bg1: '#FFFFFF', bg2: '#EEF2F8', bg3: '#E4EAF3',
    border: '#D6DEEA', borderHi: '#BDC8D9',
    accent: '#0A1F3D', accentDim: 'rgba(10,31,61,0.08)',
    warn: '#D98D00', alert: '#D8354B', info: '#1E6FD9', purple: '#7A5CD8',
    t0: '#0A1F3D', t1: '#5A6B85', t2: '#97A4B8',
  },
  plasma: {
    name: 'Plasma',
    bg0: '#07051A', bg1: '#0C0822', bg2: '#130C30', bg3: '#1B1240',
    border: '#2A1D5E', borderHi: '#4230A0',
    accent: '#FF2AA6', accentDim: 'rgba(255,42,166,0.16)',
    warn: '#FFB03A', alert: '#FF4060', info: '#5DD7FF', purple: '#B989FF',
    t0: '#F4EEFF', t1: '#9285C4', t2: '#574D85',
  },
};

export const TYPE = {
  sans: 'InterTight_500Medium',
  display: 'InterTight_700Bold',
  mono: 'JetBrainsMono_500Medium',
};

export const DENSITY = {
  compact:     { pad: 12, gap: 8,  card: 14, num: 44 },
  comfortable: { pad: 16, gap: 12, card: 18, num: 54 },
  roomy:       { pad: 22, gap: 16, card: 22, num: 66 },
};

export type DensityKey = keyof typeof DENSITY;

export const MUSCLE_COLORS: Record<string, string> = {
  Chest: '#FF4D5E', 'Upper Back': '#4DE0FF', Lats: '#4DE0FF',
  Shoulders: '#B089FF', Biceps: '#C6F84E', Triceps: '#C6F84E',
  Forearms: '#C6F84E', Quads: '#FFB03A', Hamstrings: '#FFB03A',
  Glutes: '#FFB03A', Core: '#FF8A4D', 'Lower Back': '#FF8A4D',
};
