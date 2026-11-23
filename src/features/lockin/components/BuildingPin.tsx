import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { mapSizes } from '@/theme';

import { pinLabel } from '../pinLabels';
import type { BuildingActivity } from '../useCampusActivity';
import { AvatarStack } from './AvatarStack';
import { PinLabel } from './PinLabel';

/** Purple map-pin with "Morisset · 5 locked in" (+ faces), or just "Morisset" when nobody's there. */
export function BuildingPin({ activity }: { activity: BuildingActivity }) {
  const { t } = useTranslation();
  const active = activity.people.length > 0;
  return (
    <PinLabel active={active}>
      {active ? <AvatarStack people={activity.people} size={mapSizes.pinAvatar} /> : null}
      <AppText variant={active ? 'label' : 'caption'} tone={active ? 'default' : 'muted'}>
        {pinLabel(t, activity)}
      </AppText>
    </PinLabel>
  );
}
