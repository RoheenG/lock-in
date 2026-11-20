import { memo } from 'react';
import { Image, StyleSheet } from 'react-native';

import { IconView } from '@/features/icon';
import { colors, radii } from '@/theme';

import { usePhotoUrl } from '../usePhotoUrl';

/**
 * How a person looks in the app: their real photo when the server gave us one (only for
 * yourself and your friends), otherwise their public icon. Never decide this client-side:
 * pass exactly the `photo_path` the RPC returned.
 */
export const PersonPicture = memo(function PersonPicture({
  icon,
  photoPath,
  size,
  label,
}: {
  icon: unknown;
  photoPath?: string | null;
  size: number;
  label?: string;
}) {
  const url = usePhotoUrl(photoPath);
  if (!url) return <IconView icon={icon} size={size} label={label} />;
  return (
    <Image
      source={{ uri: url }}
      style={[styles.photo, { width: size, height: size }]}
      accessible={!!label}
      accessibilityLabel={label}
      accessibilityElementsHidden={!label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
    />
  );
});

const styles = StyleSheet.create({
  photo: {
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surfaceMuted,
  },
});
