import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { colors, radii } from '@/theme';

import { parseAvatar } from '../config';
import { avatarSvg } from '../render';

/**
 * A person's cartoon avatar in a pastel circle. Takes the raw `profiles.avatar` JSON
 * (anything; bad values fall back to defaults). Never a real photo (hard rule 6).
 * Decorative by default; pass `label` (e.g. the person's name) when it stands alone.
 */
export const AvatarView = memo(function AvatarView({
  avatar,
  size,
  label,
}: {
  avatar: unknown;
  size: number;
  label?: string;
}) {
  const parsed = useMemo(() => parseAvatar(avatar), [avatar]);
  const xml = useMemo(() => avatarSvg(parsed), [parsed]);
  return (
    <View
      style={[styles.circle, { width: size, height: size, backgroundColor: colors[parsed.base] }]}
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
    >
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
});

const styles = StyleSheet.create({
  circle: { borderRadius: radii.pill, overflow: 'hidden', borderWidth: 2, borderColor: colors.surface },
});
