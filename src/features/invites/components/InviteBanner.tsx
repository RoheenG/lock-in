import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { PersonPicture } from '@/features/photo';
import { colors, mapSizes, radii, shadows, spacing } from '@/theme';

import type { Invite } from '../api';
import { useInvites } from '../useInvites';

const SHOW_MS = 6000;

/**
 * In-app alert (no push in v1): when a NEW incoming invite / join request arrives while the
 * app is open, slide a banner in at the top. Tap → Invites. Mounted once in the (app) layout.
 */
export function InviteBanner() {
  const { t } = useTranslation();
  const { incomingPending, loaded } = useInvites();
  const seen = useRef<Set<string> | null>(null);
  const [shown, setShown] = useState<Invite | null>(null);

  useEffect(() => {
    if (!loaded) return;
    // First load: remember what's already there, don't alert for it.
    if (seen.current === null) {
      seen.current = new Set(incomingPending.map((i) => i.inviteId));
      return;
    }
    const fresh = incomingPending.find((i) => !seen.current?.has(i.inviteId));
    incomingPending.forEach((i) => seen.current?.add(i.inviteId));
    if (fresh) setShown(fresh);
  }, [incomingPending, loaded]);

  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [shown]);

  if (!shown) return null;
  const name = shown.otherDisplayName || t('safety.someone');
  return (
    <SafeAreaView edges={['top']} style={styles.overlay} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLiveRegion="polite"
        onPress={() => {
          setShown(null);
          router.push('/invites');
        }}
        style={styles.banner}
      >
        <PersonPicture icon={shown.otherIcon} photoPath={shown.otherPhotoPath} size={mapSizes.pinAvatar} />
        <AppText variant="subtitle" style={styles.text} numberOfLines={2}>
          {t(`invites.title.incoming.${shown.kind}`, { name })}
        </AppText>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    margin: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  text: { flex: 1 },
});
