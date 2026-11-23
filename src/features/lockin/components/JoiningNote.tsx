import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { colors, radii, spacing } from '@/theme';

import type { Building } from '../api';

/**
 * After accepting an invite: "📍 Ana is here: Morisset · Floor 2", above the building picker,
 * so nobody changes the pre-selected place by reflex. If they do, it says where the friend is.
 */
export function JoiningNote({
  name,
  building,
  floor,
  stillThere,
}: {
  name: string;
  building: Building;
  floor: string | null;
  /** The form still has the friend's building (and floor). */
  stillThere: boolean;
}) {
  const { t } = useTranslation();
  const place = floor ? `${building.name} · ${t('lockIn.floorLabel', { floor })}` : building.name;
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <AppText variant="subtitle">
        {stillThere ? t('lockIn.joiningHere', { name, place }) : t('lockIn.joiningElsewhere', { name, place })}
      </AppText>
      {stillThere ? (
        <AppText variant="caption" tone="muted">
          {t('lockIn.joiningHint')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.xxs, padding: spacing.md, borderRadius: radii.md, backgroundColor: colors.primarySoft },
});
