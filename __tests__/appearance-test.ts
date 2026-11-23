// ISSUES P2: switching Appearance (Light / Dark / System) crashed the app. The reload is now
// deferred out of the tap handler and rapid switches collapse into one reload. These tests
// hammer the switch and check the palette loads for every choice.
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

const mockReloadAppAsync = jest.fn(async (_reason?: string) => {});
jest.mock('expo', () => ({ reloadAppAsync: (reason?: string) => mockReloadAppAsync(reason) }));

import { applyAppearance } from '@/features/settings/appearance';
import { shouldFollowSystemChange } from '@/features/settings/systemAppearance';
import { config } from '@/lib/config';
import { getAppearancePref, type AppearancePref } from '@/lib/preferences';

const CHOICES: AppearancePref[] = ['light', 'dark', 'system'];

describe('Settings → Appearance switch (P2 crash)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockReloadAppAsync.mockClear();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('never reloads synchronously inside the tap', () => {
    applyAppearance('light');
    expect(mockReloadAppAsync).not.toHaveBeenCalled();
    jest.advanceTimersByTime(config.appearanceReloadDelayMs);
    expect(mockReloadAppAsync).toHaveBeenCalledTimes(1);
  });

  it('survives toggling Light/Dark/System 60 times in a row: one reload, last choice saved', () => {
    expect(() => {
      for (let i = 0; i < 60; i++) applyAppearance(CHOICES[i % 3] as AppearancePref);
    }).not.toThrow();
    jest.advanceTimersByTime(config.appearanceReloadDelayMs);
    expect(mockReloadAppAsync).toHaveBeenCalledTimes(1);
    expect(getAppearancePref()).toBe('system'); // the last tap (i = 59 → CHOICES[2]) wins
  });

  it('each switch, once settled, saves exactly that choice and reloads once', () => {
    for (const choice of [...CHOICES, ...CHOICES, 'dark', 'light'] as AppearancePref[]) {
      mockReloadAppAsync.mockClear();
      applyAppearance(choice);
      jest.advanceTimersByTime(config.appearanceReloadDelayMs);
      expect(getAppearancePref()).toBe(choice);
      expect(mockReloadAppAsync).toHaveBeenCalledTimes(1);
    }
  });

  it('a failed reload asks for a manual restart instead of crashing', async () => {
    mockReloadAppAsync.mockImplementationOnce(async () => {
      throw new Error('no reload here');
    });
    const onFailed = jest.fn();
    applyAppearance('dark', onFailed);
    jest.advanceTimersByTime(config.appearanceReloadDelayMs);
    await Promise.resolve();
    await Promise.resolve();
    expect(onFailed).toHaveBeenCalledTimes(1);
  });
});

describe('theme tokens load for every Appearance choice', () => {
  it.each(CHOICES)('starting the app with "%s" gives a complete palette', (choice) => {
    jest.isolateModules(() => {
      // require() inside isolateModules so tokens.ts is evaluated again with this preference.
      const prefs = require('@/lib/preferences') as typeof import('@/lib/preferences');
      prefs.setAppearancePref(choice);
      const tokens = require('@/theme/tokens') as typeof import('@/theme/tokens');
      expect(['light', 'dark']).toContain(tokens.colorScheme);
      if (choice !== 'system') expect(tokens.colorScheme).toBe(choice);
      expect(Object.keys(tokens.colors).sort()).toEqual(Object.keys(tokens.palettes.light).sort());
      expect(Object.keys(tokens.palettes.dark).sort()).toEqual(Object.keys(tokens.palettes.light).sort());
      for (const value of Object.values(tokens.colors)) expect(typeof value).toBe('string');
    });
  });
});

describe('phone switches light/dark while the app is open (P10)', () => {
  it('follows the phone only in System mode, in the foreground, when the scheme really changed', () => {
    expect(shouldFollowSystemChange('system', 'light', 'dark', 'active')).toBe(true);
    expect(shouldFollowSystemChange('system', 'dark', 'light', 'active')).toBe(true);
    expect(shouldFollowSystemChange('system', 'dark', null, 'active')).toBe(true); // unknown = light
  });
  it('ignores it when the user picked Light or Dark', () => {
    expect(shouldFollowSystemChange('light', 'light', 'dark', 'active')).toBe(false);
    expect(shouldFollowSystemChange('dark', 'dark', 'light', 'active')).toBe(false);
  });
  it("ignores iOS's background snapshot flicker and no-op changes", () => {
    expect(shouldFollowSystemChange('system', 'light', 'dark', 'background')).toBe(false);
    expect(shouldFollowSystemChange('system', 'light', 'dark', 'inactive')).toBe(false);
    expect(shouldFollowSystemChange('system', 'dark', 'dark', 'active')).toBe(false);
  });
  it('cycling Light → Dark → System → Light … with phone changes in between never throws', () => {
    jest.useFakeTimers();
    const order: AppearancePref[] = ['light', 'dark', 'system', 'dark', 'system', 'light', 'system'];
    expect(() => {
      for (const pref of order) {
        applyAppearance(pref);
        for (const phone of ['dark', 'light', null] as const) shouldFollowSystemChange(pref, 'light', phone, 'active');
        jest.advanceTimersByTime(config.appearanceReloadDelayMs);
      }
    }).not.toThrow();
    expect(getAppearancePref()).toBe('system');
    jest.useRealTimers();
  });
});
