import { avatarColors } from '@/theme';

/**
 * Our avatar format, stored as JSON on `profiles.avatar`. These keys are OURS and stable:
 * `render.ts` maps them to the current art kit (DiceBear Avataaars), so we can change kits
 * later without touching saved avatars. Bump `v` only for a breaking change.
 */
export const BASES = ['lavender', 'mint', 'peach', 'pink', 'sky', 'butter'] as const;
export const SKINS = [
  'tone1',
  'tone2',
  'tone3',
  'tone4',
  'tone5',
] as const satisfies readonly (keyof typeof avatarColors.skin)[];
export const FACES = ['smile', 'grin', 'wink', 'chill', 'focused', 'sleepy', 'starry', 'surprised'] as const;
export const HAIRS = [
  'short',
  'wavy',
  'curlyShort',
  'buzz',
  'sides',
  'fade',
  'fro',
  'locs',
  'bob',
  'bun',
  'curly',
  'straight',
  'long',
  'big',
  'frizzle',
  'bangs',
  'none',
] as const;
export const HAIR_COLORS = Object.keys(avatarColors.hair) as (keyof typeof avatarColors.hair)[];
export const OUTFITS = ['hoodie', 'tee', 'vNeck', 'scoop', 'sweater', 'blazer', 'overalls', 'graphic'] as const;
export const OUTFIT_COLORS = Object.keys(avatarColors.outfit) as (keyof typeof avatarColors.outfit)[];
export const HATS = ['beanie', 'bobble', 'earflaps', 'pompom', 'cap', 'hijab', 'turban'] as const;
export const ACCESSORIES = ['round', 'glasses', 'specs', 'wayfarers', 'sunglasses', 'shades'] as const;

export type Avatar = {
  v: 1;
  base: (typeof BASES)[number];
  skin: (typeof SKINS)[number];
  face: (typeof FACES)[number];
  hair: (typeof HAIRS)[number];
  hairColor: (typeof HAIR_COLORS)[number];
  outfit: (typeof OUTFITS)[number];
  outfitColor: (typeof OUTFIT_COLORS)[number];
  hat: (typeof HATS)[number] | null;
  accessory: (typeof ACCESSORIES)[number] | null;
};

export const DEFAULT_AVATAR: Avatar = {
  v: 1,
  base: 'lavender',
  skin: 'tone3',
  face: 'smile',
  hair: 'short',
  hairColor: 'darkBrown',
  outfit: 'hoodie',
  outfitColor: 'sky',
  hat: null,
  accessory: null,
};

function pick<T extends string>(list: readonly T[], value: unknown, fallback: T): T {
  return list.find((item) => item === value) ?? fallback;
}

function pickOrNull<T extends string>(list: readonly T[], value: unknown): T | null {
  return list.find((item) => item === value) ?? null;
}

/**
 * Reads whatever is on a profile (`{}` for new users, or an older/garbled value) into a
 * valid Avatar. Unknown parts fall back to the defaults, so rendering never crashes.
 */
export function parseAvatar(raw: unknown): Avatar {
  const o = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = DEFAULT_AVATAR;
  return {
    v: 1,
    base: pick(BASES, o.base, d.base),
    skin: pick(SKINS, o.skin, d.skin),
    face: pick(FACES, o.face, d.face),
    hair: pick(HAIRS, o.hair, d.hair),
    hairColor: pick(HAIR_COLORS, o.hairColor, d.hairColor),
    outfit: pick(OUTFITS, o.outfit, d.outfit),
    outfitColor: pick(OUTFIT_COLORS, o.outfitColor, d.outfitColor),
    hat: pickOrNull(HATS, o.hat),
    accessory: pickOrNull(ACCESSORIES, o.accessory),
  };
}

/** True once the user has saved an avatar (new profiles have `{}`). */
export function hasSavedAvatar(raw: unknown): boolean {
  return typeof raw === 'object' && raw !== null && (raw as Record<string, unknown>).v === 1;
}
