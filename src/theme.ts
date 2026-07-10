// Global theme configuration for PropEstate application.
// Modifying any color value here will automatically update both
// inline styles and Tailwind classes across the entire application.
export const theme = {
  colors: {
    // Brand (Emerald) scales
    brand50: '#f0fdf4',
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

    // Accents
    accentGold: '#D4AF37',
    accentGoldDark: '#AA7C11',

    // Modals, Backdrops and Overlays
    backdrop: 'rgba(15, 23, 42, 0.55)',

    // Base background colors
    bgMain: '#f8fafc',
    bgCard: '#ffffff',

    // Borders
    borderDefault: '#e2e8f0',
    borderLight: '#f1f5f9',

    // Typography
    textMain: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',

    // Semantics
    danger: '#f43f5e',
    dangerHover: '#e11d48',
    rentBg: '#eff6ff',
    rentBorder: '#bfdbfe',
    rentText: '#1d4ed8',
  }
} as const;

export type Theme = typeof theme;
