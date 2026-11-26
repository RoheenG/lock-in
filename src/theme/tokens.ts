import { Appearance } from 'react-native';

import { getAppearancePref } from '@/lib/preferences';

/**
 * Lock In design tokens — the ONLY place colours, spacing, radii and fonts are defined.
 * Components must import from '@/theme', never hardcode values.
 */

const lightColors = {
  // Base
  background: '#FFF7F2', // warm cream
  surface: '#FFFFFF',
  surfaceMuted: '#F7F1FA',
  border: '#EDE6F2',

  // Text (dark plum, readable on every pastel below)
  text: '#2E2640',
  textMuted: '#6E6680',
  textOnPrimary: '#FFFFFF',

  // Brand
  primary: '#6F57D6', // strong lavender — buttons (white text passes contrast)
  primarySoft: '#E4DCFF', // lavender tint — chips, highlights
  primaryText: '#6F57D6', // accent TEXT / icons (links, selected chips, tints)

  // Pastel accents (icon backgrounds, building pins, badges)
  lavender: '#CFC3FA',
  mint: '#BDEBD3',
  peach: '#FFD3B8',
  pink: '#FFC4D6',
  sky: '#BFE0FF',
  butter: '#FFF0B3',

  // Feedback
  danger: '#C8435A',
  dangerSoft: '#FFE1E5',
  success: '#2E8B62',
  successSoft: '#DDF5E8',

  // Misc
  overlay: 'rgba(46, 38, 64, 0.35)',
  transparent: 'transparent',
} as const;

type Palette = { [K in keyof typeof lightColors]: string };

/**
 * Light / Dark / System (Settings → App → Appearance). Picked ONCE at startup, because styles are
 * created when modules load; changing it reloads the app (features/settings/appearance.ts).
 */
export const colorScheme: 'light' | 'dark' = (() => {
  const pref = getAppearancePref();
  if (pref !== 'system') return pref;
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
})();

/** Dark pastel theme: deep plum surfaces, the same pastel family in deeper tones. */
const darkColors: Palette = {
  // Base
  background: '#1C1828',
  surface: '#272237',
  surfaceMuted: '#302A44',
  border: '#3B3452',

  // Text
  text: '#F3EEFF',
  textMuted: '#B4AACB',
  textOnPrimary: '#FFFFFF',

  // Brand (white text on primary: 5.0:1)
  primary: '#7259DD',
  primarySoft: '#3A3163',
  primaryText: '#C4B6FF', // light lavender: ≥ 6:1 on every dark surface

  // Pastel accents, deepened so light text reads on them
  lavender: '#5A4C94',
  mint: '#2E6A55',
  peach: '#7E5440',
  pink: '#7D3F5A',
  sky: '#365C85',
  butter: '#6E6131',

  // Feedback
  danger: '#FF7D93',
  dangerSoft: '#4A2432',
  success: '#62D3A2',
  successSoft: '#1E4437',

  // Misc
  overlay: 'rgba(0, 0, 0, 0.55)',
  transparent: 'transparent',
};

export const colors: Palette = colorScheme === 'dark' ? darkColors : lightColors;

/** Both palettes (e.g. to keep the native splash colours in app.json in sync: __tests__/brand-test). */
export const palettes: { light: Palette; dark: Palette } = { light: lightColors, dark: darkColors };

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 32,
  pill: 999,
} as const;

/** Rounded, friendly font: Nunito (SIL Open Font License — see LICENSES.md). */
export const fonts = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 26,
  xxl: 34,
  hero: 44,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
} as const;

/** Spring used for the bouncy Lock In button and other playful presses. */
export const motion = {
  pressScale: 0.94,
  bounce: { friction: 4, tension: 160 },
  /** Fade-in time of a row highlight (e.g. "pick a course" on Lock In); fades out over 2×. */
  highlightMs: 350,
} as const;

/** Fixed component sizes. */
export const sizes = {
  lockInButton: 200,
  /** Height of the sticky Lock In bar at the bottom of the Lock In tab. */
  lockInBar: 64,
  profileAvatar: 72,
  /** Round −/+ buttons (44 pt = minimum touch target). */
  stepButton: 44,
  stepperValue: 96,
} as const;

/** Chart geometry (see the dataviz rules: thin marks, 4px rounded data-ends). */
export const chart = {
  height: 120,
  barMaxWidth: 28,
  barRadius: 4,
  baseline: 1,
  /** Horizontal bar lists (SP1 deeper stats): bar thickness and label column width. */
  hBarHeight: 8,
  hBarLabelWidth: 104,
  hBarValueWidth: 56,
} as const;

/** Map geometry. */
export const mapSizes = {
  pinAvatar: 30,
  sheetAvatar: 44,
  /** Initial zoom around campus (degrees) — used until fitToCoordinates runs. */
  campusDelta: 0.008,
  /** Space kept around the pins when fitting the campus (header on top, tab bar below). Tight, so
   *  most buildings show on their own at the start. */
  fitPadding: { top: 110, right: 36, bottom: 36, left: 36 },
  /** The little purple map-pin under each label. */
  pinMarker: 24,
  /** Estimated pin label boxes (px) for overlap detection. */
  pinTextCharWidth: 7.5,
  pinEmptyCharWidth: 6.5,
  pinActiveBaseWidth: 88,
  pinActiveHeight: 42,
  pinEmptyBaseWidth: 18,
  pinEmptyHeight: 22,
  pinGap: 4,
  /** How long markers keep redrawing after their content changes (Android snapshot). */
  markerRedrawMs: 800,
} as const;
