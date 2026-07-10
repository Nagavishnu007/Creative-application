// ─────────────────────────────────────────────────────────────────────────────
//  AppColorTheme — 5 selectable brand palettes.
//  The "brand" scale maps directly to --color-brand-* CSS variables,
//  which drive Tailwind utilities, buttons, inputs, badges, etc.
// ─────────────────────────────────────────────────────────────────────────────

export type ThemeKey = 'green' | 'red' | 'yellow' | 'blue' | 'brown';

export interface BrandPalette {
  key: ThemeKey;
  label: string;
  /** Swatch color shown in the picker UI */
  swatch: string;
  /** Glow shadow color for the picker dot */
  glow: string;
  brand50: string;
  brand100: string;
  brand200: string;
  brand300: string;
  brand400: string;
  brand500: string;
  brand600: string;
  brand700: string;
  brand800: string;
  brand900: string;
  brand950: string;
  /** Complementary rent/info badge colors */
  rentBg: string;
  rentBorder: string;
  rentText: string;
  /** Auth page orb glow color (rgba) */
  bgOrb: string;
  /** Auth page secondary orb color */
  bgOrb2: string;
}

export const COLOR_THEMES: Record<ThemeKey, BrandPalette> = {
  green: {
    key: 'green',
    label: 'Emerald',
    swatch: '#22c55e',
    glow: 'rgba(34,197,94,0.45)',
    brand50:  '#f0fdf4',
    brand100: '#dcfce7',
    brand200: '#bbf7d0',
    brand300: '#86efac',
    brand400: '#4ade80',
    brand500: '#22c55e',
    brand600: '#16a34a',
    brand700: '#15803d',
    brand800: '#166534',
    brand900: '#14532d',
    brand950: '#052e16',
    rentBg:     '#eff6ff',
    rentBorder: '#bfdbfe',
    rentText:   '#1d4ed8',
    bgOrb:  'rgba(34,197,94,0.12)',
    bgOrb2: 'rgba(20,184,166,0.10)',
  },
  red: {
    key: 'red',
    label: 'Rose',
    swatch: '#f43f5e',
    glow: 'rgba(244,63,94,0.45)',
    brand50:  '#fff1f2',
    brand100: '#ffe4e6',
    brand200: '#fecdd3',
    brand300: '#fda4af',
    brand400: '#fb7185',
    brand500: '#f43f5e',
    brand600: '#e11d48',
    brand700: '#be123c',
    brand800: '#9f1239',
    brand900: '#881337',
    brand950: '#4c0519',
    rentBg:     '#fff0f0',
    rentBorder: '#fecaca',
    rentText:   '#b91c1c',
    bgOrb:  'rgba(244,63,94,0.14)',
    bgOrb2: 'rgba(239,68,68,0.10)',
  },
  yellow: {
    key: 'yellow',
    label: 'Amber',
    swatch: '#f59e0b',
    glow: 'rgba(245,158,11,0.45)',
    brand50:  '#fffbeb',
    brand100: '#fef3c7',
    brand200: '#fde68a',
    brand300: '#fcd34d',
    brand400: '#fbbf24',
    brand500: '#f59e0b',
    brand600: '#d97706',
    brand700: '#b45309',
    brand800: '#92400e',
    brand900: '#78350f',
    brand950: '#451a03',
    rentBg:     '#fffbeb',
    rentBorder: '#fde68a',
    rentText:   '#b45309',
    bgOrb:  'rgba(245,158,11,0.14)',
    bgOrb2: 'rgba(251,191,36,0.10)',
  },
  blue: {
    key: 'blue',
    label: 'Sapphire',
    swatch: '#3b82f6',
    glow: 'rgba(59,130,246,0.45)',
    brand50:  '#eff6ff',
    brand100: '#dbeafe',
    brand200: '#bfdbfe',
    brand300: '#93c5fd',
    brand400: '#60a5fa',
    brand500: '#3b82f6',
    brand600: '#2563eb',
    brand700: '#1d4ed8',
    brand800: '#1e40af',
    brand900: '#1e3a8a',
    brand950: '#172554',
    rentBg:     '#f0f9ff',
    rentBorder: '#bae6fd',
    rentText:   '#0369a1',
    bgOrb:  'rgba(59,130,246,0.14)',
    bgOrb2: 'rgba(99,102,241,0.10)',
  },
  brown: {
    key: 'brown',
    label: 'Bronze',
    swatch: '#a16207',
    glow: 'rgba(161,98,7,0.45)',
    brand50:  '#fefce8',
    brand100: '#fef9c3',
    brand200: '#fef08a',
    brand300: '#fde047',
    brand400: '#facc15',
    brand500: '#a16207',
    brand600: '#854d0e',
    brand700: '#713f12',
    brand800: '#5c330f',
    brand900: '#431407',
    brand950: '#230903',
    rentBg:     '#fefce8',
    rentBorder: '#fde68a',
    rentText:   '#854d0e',
    bgOrb:  'rgba(161,98,7,0.16)',
    bgOrb2: 'rgba(217,119,6,0.10)',
  },
};

/** Apply a palette's brand scale as CSS custom properties on :root */
export function applyTheme(palette: BrandPalette): void {
  const root = document.documentElement;
  root.style.setProperty('--color-brand-50',  palette.brand50);
  root.style.setProperty('--color-brand-100', palette.brand100);
  root.style.setProperty('--color-brand-200', palette.brand200);
  root.style.setProperty('--color-brand-300', palette.brand300);
  root.style.setProperty('--color-brand-400', palette.brand400);
  root.style.setProperty('--color-brand-500', palette.brand500);
  root.style.setProperty('--color-brand-600', palette.brand600);
  root.style.setProperty('--color-brand-700', palette.brand700);
  root.style.setProperty('--color-brand-800', palette.brand800);
  root.style.setProperty('--color-brand-900', palette.brand900);
  root.style.setProperty('--color-brand-950', palette.brand950);
  root.style.setProperty('--color-rent-bg',     palette.rentBg);
  root.style.setProperty('--color-rent-border', palette.rentBorder);
  root.style.setProperty('--color-rent-text',   palette.rentText);
}
