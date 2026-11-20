import { useTranslation } from 'react-i18next';

import { buildInfo } from '@/lib/build';

import { AppText } from './AppText';

/** Small "Build abc1234 · 2026-11-20" line, so testers can tell which code they're running. */
export function BuildStamp() {
  const { t } = useTranslation();
  const { commit, date } = buildInfo();
  return (
    <AppText variant="caption" tone="muted" selectable>
      {t('welcome.build', { commit, date })}
    </AppText>
  );
}
