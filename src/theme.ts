import { useMemo } from 'react';
import { PALETTES, DENSITY, type Palette, type PaletteKey, type DensityKey } from '@/tokens';
import { useSettings } from '@/store/settings';

export type Theme = {
  pal: Palette;
  d: typeof DENSITY[DensityKey];
  paletteKey: PaletteKey;
  densityKey: DensityKey;
};

export function useTheme(): Theme {
  const palette = useSettings((s) => s.palette);
  const density = useSettings((s) => s.density);
  return useMemo<Theme>(
    () => ({
      pal: PALETTES[palette],
      d: DENSITY[density],
      paletteKey: palette,
      densityKey: density,
    }),
    [palette, density],
  );
}
