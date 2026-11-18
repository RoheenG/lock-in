import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { avatarSizes, colors, radii, spacing } from '@/theme';

import type { Avatar } from '../config';

import { AvatarView } from './AvatarView';

export type Tile = {
  key: string;
  label: string;
  /** Avatar preview with this option applied, or a plain colour swatch. */
  preview: { avatar: Avatar } | { color: string } | { text: string };
};

/** A wrap-around grid of choices (avatar previews or colour swatches). Single choice. */
export function OptionTiles({
  title,
  tiles,
  selected,
  onSelect,
}: {
  title: string;
  tiles: Tile[];
  selected: string;
  onSelect: (key: string) => void;
}) {
  return (
    <View style={styles.wrapper} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <AppText variant="label">{title}</AppText>
      <View style={styles.grid}>
        {tiles.map((tile) => {
          const isSelected = tile.key === selected;
          return (
            <Pressable
              key={tile.key}
              accessibilityRole="radio"
              accessibilityLabel={tile.label}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(tile.key)}
              style={[styles.tile, isSelected && styles.selected]}
            >
              {'avatar' in tile.preview ? (
                <AvatarView avatar={tile.preview.avatar} size={avatarSizes.tile} />
              ) : 'color' in tile.preview ? (
                <View style={[styles.swatch, { backgroundColor: tile.preview.color }]} />
              ) : (
                <View style={styles.textTile}>
                  <AppText variant="caption" tone="muted">
                    {tile.preview.text}
                  </AppText>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    padding: spacing.xs,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.transparent,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  swatch: {
    width: avatarSizes.swatch,
    height: avatarSizes.swatch,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.border,
  },
  textTile: {
    width: avatarSizes.tile,
    height: avatarSizes.tile,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
