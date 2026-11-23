/**
 * Colours for the preset public icons (src/features/icon/art.tsx). Our own artwork —
 * see LICENSES.md "Public icons". Backgrounds reuse the pastel accents.
 */
export const iconArt = {
  /** Fixed dark plum: icon faces look the same in light and dark mode. */
  ink: '#2E2640',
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
  owl: '#B9A3E3',
  owlLight: '#E6DBF7',
  grey: '#B9B9CB',
  greyLight: '#E4E4EE',
  pig: '#FFC2D1',
  pigDark: '#F59BB3',
  tan: '#EBC49B',
  blue: '#8EC5FF',
  blueLight: '#D6EBFF',
  greenLight: '#C8EDC9',
  frosting: '#FFB8D9',
  wrapper: '#9ED8EE',
  wrapperDark: '#6FBFDD',
} as const;

/** Sizes for icon tiles and pictures. */
export const iconSizes = {
  tile: 64,
  preview: 160,
  badge: 40,
  /** Icon + photo shown side by side (Edit profile, onboarding). */
  pair: 104,
} as const;
