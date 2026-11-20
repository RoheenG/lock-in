import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, iconSizes, radii, spacing } from '@/theme';

import { ICON_IDS, type IconId } from '../catalog';

import { IconView } from './IconView';

/** Grid of the preset public icons (4 even columns). Single choice. */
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
            style={styles.cell}
          >
            <View style={[styles.ring, selected && styles.selected]}>
              <IconView icon={id} size={iconSizes.tile} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // 4 equal columns across the full width, each icon centred in its column.
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm },
  cell: { width: '25%', alignItems: 'center' },
  ring: { padding: spacing.xs, borderRadius: radii.pill, borderWidth: 3, borderColor: colors.transparent },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
});
