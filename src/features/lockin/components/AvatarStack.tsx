import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { PersonPicture } from '@/features/photo';
import { colors, fonts, radii } from '@/theme';

import type { CampusActivityRow } from '../api';

const MAX_SHOWN = 3;

/**
 * Overlapping people with a "+N" bubble (map pins). Each person shows their real photo when the
 * server returned `photo_path` (only for me and my friends, hard rule 6), otherwise their icon.
 * CampusMap prefetches the photos so Android's pin snapshots aren't taken before they load.
 */
export function AvatarStack({ people, size }: { people: CampusActivityRow[]; size: number }) {
  const shown = people.slice(0, MAX_SHOWN);
  const extra = people.length - shown.length;
  const overlap = { marginLeft: -size * 0.35 };
  return (
    <View style={styles.row}>
      {shown.map((p, i) => (
        <View key={p.session_id ?? i} style={i > 0 ? overlap : null}>
          <PersonPicture icon={p.icon} photoPath={p.photo_path} size={size} />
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
