import { StyleSheet, View } from 'react-native';

import { ChipGroup, type ChipOption } from '@/components/ui';
import { spacing } from '@/theme';

/** A settings row with a single choice shown as chips under the label. */
export function ChoiceRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.row}>
      <ChipGroup label={label} options={options} value={value} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({ row: { paddingVertical: spacing.md } });
