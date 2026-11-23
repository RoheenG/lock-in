import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AppText, ListRow } from '@/components/ui';

import { usePrivacySettings } from '../usePrivacySettings';
import { ChoiceRow } from './ChoiceRow';
import { SettingsSection } from './SettingsSection';
import { SwitchRow } from './SwitchRow';

/** Privacy & safety. Every choice here is enforced by the server, not just hidden in the app. */
export function PrivacySection() {
  const { t } = useTranslation();
  const { settings, loaded, failed, update } = usePrivacySettings();
  const disabled = !loaded;
  return (
    <SettingsSection
      title={t('safety.privacy')}
      footer={
        failed ? (
          <AppText variant="caption" tone="danger">
            {t('common.tryAgain')}
          </AppText>
        ) : null
      }
    >
      <SwitchRow
        label={t('privacy.ghostMode')}
        hint={t('privacy.ghostModeHint')}
        value={settings.ghost_mode}
        disabled={disabled}
        onChange={(v) => void update({ ghost_mode: v })}
      />
      <ChoiceRow
        label={t('privacy.friendRequestsFrom')}
        options={[
          { value: 'everyone', label: t('privacy.everyoneAtSchool') },
          { value: 'nobody', label: t('privacy.nobody') },
        ]}
        value={settings.friend_requests_from}
        onChange={(v) => void update({ friend_requests_from: v })}
      />
      <SwitchRow
        label={t('privacy.showInSearch')}
        hint={t('privacy.showInSearchHint')}
        value={settings.show_in_search}
        disabled={disabled}
        onChange={(v) => void update({ show_in_search: v })}
      />
      <ChoiceRow
        label={t('privacy.showClasses')}
        options={[
          { value: 'everyone', label: t('privacy.everyone') },
          { value: 'friends', label: t('privacy.friendsOnly') },
        ]}
        value={settings.classes_visible_to}
        onChange={(v) => void update({ classes_visible_to: v })}
      />
      <SwitchRow
        label={t('privacy.showStats')}
        hint={t('privacy.showStatsHint')}
        value={settings.stats_visible_to_friends}
        disabled={disabled}
        onChange={(v) => void update({ stats_visible_to_friends: v })}
      />
      <SwitchRow
        label={t('photo.showToFriends')}
        hint={t(settings.photo_visible_to_friends ? 'photo.showToFriendsOnHint' : 'photo.showToFriendsOffHint')}
        value={settings.photo_visible_to_friends}
        disabled={disabled}
        onChange={(v) => void update({ photo_visible_to_friends: v })}
      />
      <ListRow
        icon="hand-left-outline"
        label={t('safety.blockedUsers')}
        onPress={() => router.push('/blocked-users')}
      />
    </SettingsSection>
  );
}
