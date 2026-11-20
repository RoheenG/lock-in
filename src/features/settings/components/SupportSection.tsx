import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText, ListRow } from '@/components/ui';
import { env } from '@/lib/config';

import { openBugReport } from '../support';
import { SettingsSection } from './SettingsSection';

/** Support: Help & FAQ, Report a bug (email), Rate the app (placeholder until the store listing). */
export function SupportSection() {
  const { t } = useTranslation();
  const [noMail, setNoMail] = useState(false);
  return (
    <SettingsSection
      title={t('support.title')}
      footer={
        noMail ? (
          <AppText variant="caption" tone="muted" selectable>
            {t('support.noMailApp', { email: env.supportEmail })}
          </AppText>
        ) : null
      }
    >
      <ListRow icon="help-circle-outline" label={t('support.help')} onPress={() => router.push('/help')} />
      <ListRow
        icon="bug-outline"
        label={t('support.reportBug')}
        onPress={() =>
          void openBugReport(t('support.bugSubject'), t('support.bugIntro')).then((opened) => setNoMail(!opened))
        }
      />
      <ListRow icon="star-outline" label={t('support.rate')} detail={t('notifications.comingSoon')} />
    </SettingsSection>
  );
}
