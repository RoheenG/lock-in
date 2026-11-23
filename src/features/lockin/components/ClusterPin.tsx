import { AppText } from '@/components/ui';
import { mapSizes } from '@/theme';

import type { BuildingActivity } from '../useCampusActivity';
import { AvatarStack } from './AvatarStack';
import { PinLabel } from './PinLabel';

/** One pin for buildings that would overlap at this zoom ("Morisset + UCU · 3 locked in"). */
export function ClusterPin({ members, label }: { members: BuildingActivity[]; label: string }) {
  const people = members.flatMap((m) => m.people);
  const active = people.length > 0;
  return (
    <PinLabel active={active}>
      {active ? <AvatarStack people={people} size={mapSizes.pinAvatar} /> : null}
      <AppText variant={active ? 'label' : 'caption'} tone={active ? 'default' : 'muted'}>
        {label}
      </AppText>
    </PinLabel>
  );
}
