import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { useNotificationSettings } from '@/features/notifications/useNotificationSettings';

import { SettingsSection } from './SettingsSection';
import { SwitchRow } from './SwitchRow';

/**
 * Notifications: which push notifications this account gets (all devices). Saved in
 * `notification_settings`; the server checks it before sending. In-app alerts still show.
 */
export function NotificationsSection() {
  const { t } = useTranslation();
  const { settings, failed, update } = useNotificationSettings();
  return (
    <SettingsSection
      title={t('notifications.title')}
      footer={
        <AppText variant="caption" tone={failed ? 'danger' : 'muted'}>
          {failed ? t('common.tryAgain') : t('notifications.hint')}
        </AppText>
      }
    >
      <SwitchRow
        label={t('notifications.friendRequests')}
        hint={t('notifications.friendRequestsHint')}
        value={settings.friendRequests}
        onChange={(v) => void update({ friendRequests: v })}
      />
      <SwitchRow
        label={t('notifications.invites')}
        hint={t('notifications.invitesHint')}
        value={settings.invites}
        onChange={(v) => void update({ invites: v })}
      />
      <SwitchRow
        label={t('notifications.joinRequests')}
        hint={t('notifications.joinRequestsHint')}
        value={settings.joinRequests}
        onChange={(v) => void update({ joinRequests: v })}
      />
    </SettingsSection>
  );
}
