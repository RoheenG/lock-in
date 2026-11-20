/**
 * Lock In design tokens — the ONLY place colours, spacing, radii and fonts are defined.
 * Components must import from '@/theme', never hardcode values.
 */

export const colors = {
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
    shadowColor: '#6F57D6',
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
  profileAvatar: 72,
} as const;

/** Chart geometry (see the dataviz rules: thin marks, 4px rounded data-ends). */
export const chart = {
  height: 120,
  barMaxWidth: 28,
  barRadius: 4,
  baseline: 1,
} as const;

/** Map geometry. */
export const mapSizes = {
  pinAvatar: 30,
  sheetAvatar: 44,
  /** Initial zoom around campus (degrees) — used until fitToCoordinates runs. */
  campusDelta: 0.012,
  /** Space kept around the pins when fitting the campus (header on top, tab bar below). */
  fitPadding: { top: 140, right: 70, bottom: 70, left: 70 },
  /** Estimated pin label boxes (px) for overlap detection; generous so labels never touch. */
  pinTextCharWidth: 7.5,
  pinActiveBaseWidth: 96,
  pinActiveHeight: 46,
  pinEmptyBaseWidth: 18,
  pinEmptyHeight: 24,
  pinGap: 6,
  /** How long markers keep redrawing after their content changes (Android snapshot). */
  markerRedrawMs: 800,
} as const;
