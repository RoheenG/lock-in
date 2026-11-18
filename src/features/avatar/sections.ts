import type { TFunction } from 'i18next';

import { avatarColors, colors } from '@/theme';

import {
  ACCESSORIES,
  BASES,
  FACES,
  HAIR_COLORS,
  HAIRS,
  HATS,
  OUTFIT_COLORS,
  OUTFITS,
  SKINS,
  type Avatar,
} from './config';
import type { Tile } from './components/OptionTiles';

export const TABS = ['look', 'face', 'hair', 'outfit', 'hat', 'glasses'] as const;
export type Tab = (typeof TABS)[number];

export type Section = { title: string; tiles: Tile[]; selected: string; apply: (key: string) => Avatar };

const NONE = 'none';

/** The pickers shown under each tab. Shape options preview the avatar with that part swapped in. */
export function sectionsFor(tab: Tab, a: Avatar, t: TFunction): Section[] {
  const n = (part: string, i: number, total: number) => t('avatar.optionLabel', { part, n: i + 1, total });
  /** `previewFrom` lets a preview differ from the real avatar (e.g. hair shown without the hat). */
  const shapes = <K extends keyof Avatar>(
    part: K,
    list: readonly Avatar[K][],
    title: string,
    previewFrom: Avatar = a,
  ): Section => ({
    title,
    selected: String(a[part]),
    tiles: list.map((v, i) => ({
      key: String(v),
      label: n(title, i, list.length),
      preview: { avatar: { ...previewFrom, [part]: v } },
    })),
    apply: (key) => ({ ...a, [part]: list.find((v) => String(v) === key) ?? a[part] }),
  });
  const swatches = <K extends keyof Avatar>(
    part: K,
    list: readonly Avatar[K][],
    color: (v: Avatar[K]) => string,
    title: string,
  ): Section => ({
    title,
    selected: String(a[part]),
    tiles: list.map((v, i) => ({ key: String(v), label: n(title, i, list.length), preview: { color: color(v) } })),
    apply: (key) => ({ ...a, [part]: list.find((v) => String(v) === key) ?? a[part] }),
  });
  /** Optional part: a "None" tile first. */
  const optional = <K extends 'hat' | 'accessory'>(
    part: K,
    list: readonly NonNullable<Avatar[K]>[],
    title: string,
  ): Section => ({
    title,
    selected: a[part] ?? NONE,
    tiles: [
      { key: NONE, label: t('avatar.none'), preview: { text: t('avatar.none') } },
      ...list.map((v, i) => ({ key: v, label: n(title, i, list.length), preview: { avatar: { ...a, [part]: v } } })),
    ],
    apply: (key) => ({ ...a, [part]: list.find((v) => v === key) ?? null }),
  });

  switch (tab) {
    case 'look':
      return [
        swatches('base', BASES, (v) => colors[v], t('avatar.background')),
        swatches('skin', SKINS, (v) => avatarColors.skin[v], t('avatar.skin')),
      ];
    case 'face':
      return [shapes('face', FACES, t('avatar.tabs.face'))];
    case 'hair':
      return [
        // A hat hides the hair, so preview hair choices without it.
        shapes('hair', HAIRS, t('avatar.hairStyle'), { ...a, hat: null }),
        swatches('hairColor', HAIR_COLORS, (v) => avatarColors.hair[v], t('avatar.hairColor')),
      ];
    case 'outfit':
      return [
        shapes('outfit', OUTFITS, t('avatar.outfitStyle')),
        swatches('outfitColor', OUTFIT_COLORS, (v) => avatarColors.outfit[v], t('avatar.outfitColor')),
      ];
    case 'hat':
      return [optional('hat', HATS, t('avatar.tabs.hat'))];
    case 'glasses':
      return [optional('accessory', ACCESSORIES, t('avatar.tabs.glasses'))];
  }
}
