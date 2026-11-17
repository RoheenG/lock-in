# Third-party licenses (assets and design)

Record every third-party **asset** (art, fonts, icons, map styles, sounds) here before using it,
with the exact license line and a link. Code dependencies are covered by their own packages'
licenses (mostly MIT); list them here only if they ship design assets.

## Avatars — DiceBear "Avataaars" style

- Packages: `@dicebear/avataaars` (9.4.x) + `@dicebear/core` (9.x)
- Design: **Avataaars** by **Pablo Stanley** — https://avataaars.com/
- Exact license line, quoted from the `LICENSE` file of `@dicebear/avataaars@9.4.2`:

  > License: Free for personal and commercial use (https://avataaars.com/)

- README credit line in the same package: "Avataaars by Pablo Stanley, licensed under Free for
  personal and commercial use. / Remix of the original."
- DiceBear code (non-design files): MIT License, Copyright (c) 2024 Florian Körner.
- DiceBear license overview: https://www.dicebear.com/licenses
- Attribution: not legally required by that license, but we credit "Avatars: Avataaars by
  Pablo Stanley via DiceBear" in Settings → About (TODO when Settings exists).
- Re-check this entry if the package version changes.

## Font — Nunito

- Package: `@expo-google-fonts/nunito` (package code MIT)
- Font: Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito)
- License: **SIL Open Font License, Version 1.1** (quoted from `LICENSE_FONT`: "This Font
  Software is licensed under the SIL Open Font License, Version 1.1.") — commercial use allowed.

## App icon / splash

- Currently the Expo template placeholders. Replace with our own art before launch.

## Map

- Map tiles: Apple Maps (iOS) / Google Maps (Android) via `react-native-maps`, under each
  provider's terms. Our pastel map style JSON will be our own work (TODO when the map lands).
