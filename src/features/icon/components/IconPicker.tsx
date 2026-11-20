import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, iconSizes, radii, spacing } from '@/theme';

import { ICON_IDS, type IconId } from '../catalog';

import { IconView } from './IconView';

/** Grid of the preset public icons. Single choice. */
export function IconPicker({ value, onChange }: { value: IconId | null; onChange: (icon: IconId) => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={t('icon.pickerLabel')}>
      {ICON_IDS.map((id) => {
        const selected = id === value;
        return (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityLabel={t(`icon.names.${id}`)}
            accessibilityState={{ selected }}
            onPress={() => onChange(id)}
            style={[styles.tile, selected && styles.selected]}
          >
            <IconView icon={id} size={iconSizes.tile} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  tile: { padding: spacing.xs, borderRadius: radii.pill, borderWidth: 3, borderColor: colors.transparent },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
});
