import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { usePrivacySettings } from '@/features/settings';

import { useProfilePhoto } from '../useProfilePhoto';
import { PhotoEditor } from './PhotoEditor';
import { PhotoSharingSwitch } from './PhotoSharingSwitch';
import { PicturePair } from './PicturePair';

/**
 * Icon + photo side by side, the "Show my private photo to friends" switch (once there is a
 * photo), `children` (e.g. the icon grid), then the photo buttons. Edit profile + onboarding.
 */
export function ProfilePictures({
  icon,
  children,
  onBusyChange,
}: {
  icon: unknown;
  children?: ReactNode;
  onBusyChange?: (busy: boolean) => void;
}) {
  const { t } = useTranslation();
  const photo = useProfilePhoto();
  const privacy = usePrivacySettings();
  const shared = privacy.settings.photo_visible_to_friends;
  const setShared = (value: boolean) => void privacy.update({ photo_visible_to_friends: value });

  return (
    <>
      <PicturePair icon={icon} photoUrl={photo.url} sharedWithFriends={shared} />
      {photo.hasPhoto ? <PhotoSharingSwitch value={shared} disabled={!privacy.loaded} onChange={setShared} /> : null}
      {children}
      <AppText variant="subtitle">{t('photo.editTitle')}</AppText>
      <PhotoEditor
        photo={photo}
        onBusyChange={onBusyChange}
        // A newly added photo starts shared with friends (default ON).
        onAdded={() => (shared ? undefined : setShared(true))}
      />
    </>
  );
}
