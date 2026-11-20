import { colors } from './tokens';

/**
 * Colours for the preset public icons (src/features/icon/art.tsx). Our own artwork —
 * see LICENSES.md "Public icons". Backgrounds reuse the pastel accents.
 */
export const iconArt = {
  ink: colors.text,
  white: '#FFFFFF',
  blush: '#FF9EB5',
  orange: '#F7A76C',
  orangeLight: '#FFD9BD',
  brown: '#C69C72',
  brownLight: '#EBD3B5',
  pinkInner: '#FFB8CB',
  green: '#8FD694',
  greenDark: '#5FB873',
  yellow: '#FFD95A',
  beak: '#FF9F43',
  navy: '#4A4E69',
  purple: '#9D8DF1',
  purpleDark: '#7B6AD9',
  cream: '#FFF6E5',
  coffee: '#A47551',
  terracotta: '#E58A6E',
  red: '#F26B6B',
  seed: '#FFF0B3',
  cloud: '#FFFFFF',
  moon: '#FFE680',
} as const;

/** Sizes for icon tiles and pictures. */
export const iconSizes = {
  tile: 64,
  preview: 160,
  badge: 40,
} as const;
