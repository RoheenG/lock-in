import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors, fonts, radii } from '@/theme';

import type { CampusActivityRow } from '../api';
import { MiniAvatar } from './MiniAvatar';

const MAX_SHOWN = 3;

/** Overlapping avatars with a "+N" bubble. */
export function AvatarStack({ people, size }: { people: CampusActivityRow[]; size: number }) {
  const shown = people.slice(0, MAX_SHOWN);
  const extra = people.length - shown.length;
  const overlap = { marginLeft: -size * 0.35 };
  return (
    <View style={styles.row}>
      {shown.map((p, i) => (
        <View key={p.session_id ?? i} style={i > 0 ? overlap : null}>
          <MiniAvatar avatar={p.avatar} name={p.display_name} size={size} />
        </View>
      ))}
      {extra > 0 ? (
        <View style={[styles.more, overlap, { width: size, height: size }]}>
          <AppText style={[styles.moreText, { fontSize: size * 0.36 }]}>{`+${extra}`}</AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  more: {
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: { fontFamily: fonts.extrabold, color: colors.textOnPrimary },
});
