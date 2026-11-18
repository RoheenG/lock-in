import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, fonts, radii } from '@/theme';

type Pastel = 'lavender' | 'mint' | 'peach' | 'pink' | 'sky' | 'butter';
const PASTELS: readonly Pastel[] = ['lavender', 'mint', 'peach', 'pink', 'sky', 'butter'];

function baseColor(avatar: unknown): string {
  const base = typeof avatar === 'object' && avatar !== null ? (avatar as Record<string, unknown>).base : null;
  const key = PASTELS.find((p) => p === base) ?? 'lavender';
  return colors[key];
}

/** Two letters fit from ~40px; small pins show one. */
const TWO_LETTER_MIN_SIZE = 40;

function initials(name: string | null, letters: number): string {
  return (name ?? '?')
    .trim()
    .split(/\s+/)
    .slice(0, letters)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * TEMPORARY avatar for the map until F3 (Younes-SEG) ships `AvatarView`: initials on the
 * person's avatar base colour. Never a real photo (hard rule 6). Swap the body for
 * <AvatarView avatar={avatar} size={size} /> when F3 lands; the props already match.
 */
export function MiniAvatar({ avatar, name, size }: { avatar: unknown; name: string | null; size: number }) {
  return (
    <View
      style={[styles.circle, { width: size, height: size, backgroundColor: baseColor(avatar) }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <AppText style={[styles.text, { fontSize: size * 0.4 }]}>
        {initials(name, size >= TWO_LETTER_MIN_SIZE ? 2 : 1)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  text: { fontFamily: fonts.extrabold, color: colors.text },
});
