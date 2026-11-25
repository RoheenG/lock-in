# Third-party licenses (assets and design)

Record every third-party **asset** (art, fonts, icons, map styles, sounds) here before using it,
with the exact license line and a link. Code dependencies are covered by their own packages'
licenses (mostly MIT); list them here only if they ship design assets.

## Public icons (24 preset icons)

- Files: `src/features/icon/art.tsx` (+ colours in `src/theme/iconArt.ts`).
- **Original artwork made for Studdle** (drawn in code with `react-native-svg` shapes, 2026-11-20; 8 more added in H7).
  No third-party art, fonts or icon sets were used or traced. The project owns it, so
  **commercial use is allowed**, no attribution needed (credited as "original artwork" in About).
- Future icon packs: record each pack's source + exact license line here before adding it.

## Removed: DiceBear "Avataaars" avatars

- Used until 2026-11-20 (`@dicebear/avataaars` 9.4.x, "Free for personal and commercial use",
  by Pablo Stanley). Removed with the avatar builder (H5); no longer shipped.

## Font — Nunito

- Package: `@expo-google-fonts/nunito` (package code MIT)
- Font: Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito)
- License: **SIL Open Font License, Version 1.1** (quoted from `LICENSE_FONT`: "This Font
  Software is licensed under the SIL Open Font License, Version 1.1.") — commercial use allowed.

## App icon / splash (Studdle logo)

- Files: `assets/brand/logo-light.png` + `logo-dark.png` (sources, provided by RoheenG, 2026-11-23);
  every icon/splash image is generated from them by `scripts/make-brand-assets.py`.
- **Our own brand artwork** (the Studdle pin with a face and an open book). Owned by the project.

## Map

- Map tiles: Apple Maps (iOS) / Google Maps (Android) via `react-native-maps`, under each
  provider's terms. Our pastel map style JSON will be our own work (TODO when the map lands).

## Word filter list (LDNOOBW)

- **What:** most words in `public.banned_terms` (migration `20261125182819_name_filter_word_list.sql`) come
  from the English and French lists of [List of Dirty, Naughty, Obscene, and Otherwise Bad Words](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words).
- **License:** [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/), © Shutterstock, Inc.
- **Changes we made:** normalized (lowercase, no accents, l33t undone), phrases and symbols dropped,
  real names / everyday words removed, a few misspellings added.
