import { useTranslation } from 'react-i18next';

import { AppText, ListRow } from '@/components/ui';

import { SettingsSection } from './SettingsSection';

/**
 * Notifications — placeholders until push notifications are built (ROADMAP). Today these all
 * show up in the app (Realtime); wire each row to a real toggle when push lands.
 */
export function NotificationsSection() {
  const { t } = useTranslation();
  const soon = t('notifications.comingSoon');
  return (
    <SettingsSection
      title={t('notifications.title')}
      footer={
        <AppText variant="caption" tone="muted">
          {t('notifications.hint')}
        </AppText>
      }
    >
      <ListRow icon="person-add-outline" label={t('notifications.friendRequests')} detail={soon} />
      <ListRow icon="mail-unread-outline" label={t('notifications.invites')} detail={soon} />
      <ListRow icon="hand-right-outline" label={t('notifications.joinRequests')} detail={soon} />
    </SettingsSection>
  );
}
