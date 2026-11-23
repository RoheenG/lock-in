import { useTranslation } from 'react-i18next';

import { SwitchRow } from '@/features/settings';

/** "Show my private photo to friends" — enforced by the server (can_see_photo). */
export function PhotoSharingSwitch({
  value,
  disabled,
  onChange,
}: {
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <SwitchRow
      label={t('photo.showToFriends')}
      hint={t(value ? 'photo.showToFriendsOnHint' : 'photo.showToFriendsOffHint')}
      value={value}
      disabled={disabled}
      onChange={onChange}
    />
  );
}
