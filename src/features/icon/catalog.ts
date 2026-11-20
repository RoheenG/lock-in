import { colors } from '@/theme';

/**
 * The preset public icons. Same ids + order as the `profile_icons` table (migrations
 * 20261120155506 + 20261120163307); the server only accepts these. Adding one = a migration row + art here.
 */
export const ICON_IDS = [
  'cat',
  'bear',
  'bunny',
  'frog',
  'panda',
  'chick',
  'penguin',
  'fox',
  'book',
  'coffee',
  'plant',
  'star',
  'moon',
  'cloud',
  'strawberry',
  'mushroom',
  'owl',
  'koala',
  'pig',
  'hamster',
  'whale',
  'dino',
  'cactus',
  'cupcake',
] as const;

export type IconId = (typeof ICON_IDS)[number];

/** Shown while a profile has no icon yet (never stored). */
export const FALLBACK_ICON: IconId = 'star';

export function isIconId(value: unknown): value is IconId {
  return typeof value === 'string' && (ICON_IDS as readonly string[]).includes(value);
}

export function toIconId(value: unknown): IconId {
  return isIconId(value) ? value : FALLBACK_ICON;
}

const BACKGROUNDS = [colors.peach, colors.butter, colors.pink, colors.mint, colors.sky, colors.lavender] as const;

/** Pastel circle behind each icon (stable per icon). */
export function iconBackground(id: IconId): string {
  return BACKGROUNDS[ICON_IDS.indexOf(id) % BACKGROUNDS.length] ?? colors.lavender;
}
