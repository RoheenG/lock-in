import * as avataaars from '@dicebear/avataaars';
import type { Options as AvataaarsOptions } from '@dicebear/avataaars';
import { createAvatar } from '@dicebear/core';

import { avatarColors } from '@/theme';

import type { Avatar } from './config';

/*
 * The ONLY file that knows about the art kit. Maps our stable Avatar keys to DiceBear
 * Avataaars options (v9 — see CLAUDE.md: keep @dicebear/core and avataaars both on 9).
 * Everything is set explicitly (probabilities 0/100), so the same JSON always draws the
 * same avatar: nothing is random.
 */

type Top = NonNullable<AvataaarsOptions['top']>[number];

const FACE = {
  smile: { eyes: 'happy', eyebrows: 'defaultNatural', mouth: 'smile' },
  grin: { eyes: 'default', eyebrows: 'raisedExcitedNatural', mouth: 'twinkle' },
  wink: { eyes: 'wink', eyebrows: 'defaultNatural', mouth: 'smile' },
  chill: { eyes: 'default', eyebrows: 'flatNatural', mouth: 'default' },
  focused: { eyes: 'squint', eyebrows: 'flatNatural', mouth: 'serious' },
  sleepy: { eyes: 'closed', eyebrows: 'defaultNatural', mouth: 'default' },
  starry: { eyes: 'hearts', eyebrows: 'raisedExcitedNatural', mouth: 'smile' },
  surprised: { eyes: 'surprised', eyebrows: 'raisedExcitedNatural', mouth: 'disbelief' },
} as const satisfies Record<Avatar['face'], { eyes: string; eyebrows: string; mouth: string }>;

const HAIR = {
  short: 'shortFlat',
  wavy: 'shortWaved',
  curlyShort: 'shortCurly',
  buzz: 'theCaesar',
  sides: 'sides',
  fade: 'shavedSides',
  fro: 'fro',
  locs: 'dreads01',
  bob: 'bob',
  bun: 'bun',
  curly: 'curly',
  straight: 'straight01',
  long: 'longButNotTooLong',
  big: 'bigHair',
  frizzle: 'frizzle',
  bangs: 'miaWallace',
  none: null,
} as const satisfies Record<Avatar['hair'], Top | null>;

const HAT = {
  beanie: 'winterHat1',
  bobble: 'winterHat02',
  earflaps: 'winterHat03',
  pompom: 'winterHat04',
  cap: 'hat',
  hijab: 'hijab',
  turban: 'turban',
} as const satisfies Record<NonNullable<Avatar['hat']>, Top>;

const OUTFIT = {
  hoodie: 'hoodie',
  tee: 'shirtCrewNeck',
  vNeck: 'shirtVNeck',
  scoop: 'shirtScoopNeck',
  sweater: 'collarAndSweater',
  blazer: 'blazerAndShirt',
  overalls: 'overall',
  graphic: 'graphicShirt',
} as const;

const ACCESSORY = {
  round: 'round',
  glasses: 'prescription01',
  specs: 'prescription02',
  wayfarers: 'wayfarers',
  sunglasses: 'sunglasses',
  shades: 'kurt',
} as const;

/** DiceBear wants hex without '#'. */
const hex = (color: string) => color.replace('#', '').toLowerCase();

function toSvg(a: Avatar): string {
  const face = FACE[a.face];
  const top = a.hat ? HAT[a.hat] : HAIR[a.hair];
  const outfitColor = hex(avatarColors.outfit[a.outfitColor]);
  return createAvatar(avataaars, {
    seed: 'lock-in',
    style: ['default'],
    skinColor: [hex(avatarColors.skin[a.skin])],
    eyes: [face.eyes],
    eyebrows: [face.eyebrows],
    mouth: [face.mouth],
    top: top ? [top] : [],
    topProbability: top ? 100 : 0,
    hairColor: [hex(avatarColors.hair[a.hairColor])],
    hatColor: [outfitColor],
    clothing: [OUTFIT[a.outfit]],
    clothesColor: [outfitColor],
    clothingGraphic: ['bear'],
    accessories: a.accessory ? [ACCESSORY[a.accessory]] : [],
    accessoriesProbability: a.accessory ? 100 : 0,
    accessoriesColor: [hex(avatarColors.outfit.charcoal)],
    facialHairProbability: 0,
  }).toString();
}

// Same avatar JSON → same SVG string. The map draws many small copies; cache them.
const cache = new Map<string, string>();
const CACHE_MAX = 300;

export function avatarSvg(a: Avatar): string {
  const key = JSON.stringify(a);
  const hit = cache.get(key);
  if (hit) return hit;
  const svg = toSvg(a);
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, svg);
  return svg;
}
