import { describe, expect, it } from '@jest/globals';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import app from '../app.json';
import { palettes } from '../src/theme/tokens';

/*
 * Brand assets (scripts/make-brand-assets.py): every icon/splash file app.json points at exists,
 * and the native splash backgrounds match the app's light/dark backgrounds, so the jump from
 * splash to first screen is seamless in both themes.
 */
const root = join(__dirname, '..');
type SplashConfig = { image: string; backgroundColor: string; dark: { image: string; backgroundColor: string } };
const splashEntry = app.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-splash-screen');
const splash = (splashEntry as [string, SplashConfig])[1];

describe('brand: app icon + splash', () => {
  it('every referenced image exists', () => {
    const files = [
      app.expo.icon,
      app.expo.ios.icon.light,
      app.expo.ios.icon.dark,
      app.expo.android.adaptiveIcon.foregroundImage,
      app.expo.android.adaptiveIcon.monochromeImage,
      app.expo.web.favicon,
      splash.image,
      splash.dark.image,
    ];
    for (const f of files) expect(existsSync(join(root, f))).toBe(true);
  });

  it('splash backgrounds match the app background in light and dark mode', () => {
    expect(splash.backgroundColor.toUpperCase()).toBe(palettes.light.background.toUpperCase());
    expect(splash.dark.backgroundColor.toUpperCase()).toBe(palettes.dark.background.toUpperCase());
  });
});
