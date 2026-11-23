import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui';
import { setAppLanguage } from '@/i18n';
import { getAppearancePref, type AppearancePref, type LanguagePref } from '@/lib/preferences';

import { applyAppearance } from '../appearance';
import { ChoiceRow } from './ChoiceRow';
import { SettingsSection } from './SettingsSection';

/** App: Language (English / Français) and Appearance (Light / Dark / System). Per device. */
export function AppSection() {
  const { t, i18n } = useTranslation();
  const [appearance, setAppearance] = useState<AppearancePref>(getAppearancePref);
  const [needsRestart, setNeedsRestart] = useState(false);
  const language: LanguagePref = i18n.language === 'fr' ? 'fr' : 'en';

  return (
    <SettingsSection
      title={t('app.title')}
      footer={
        <AppText variant="caption" tone="muted">
          {needsRestart ? t('app.restartToApply') : t('app.appearanceHint')}
        </AppText>
      }
    >
      <ChoiceRow
        label={t('app.language')}
        options={[
          { value: 'en', label: t('app.english') },
          { value: 'fr', label: t('app.french') },
        ]}
        value={language}
        onChange={setAppLanguage}
      />
      <ChoiceRow
        label={t('app.appearance')}
        options={[
          { value: 'light', label: t('app.light') },
          { value: 'dark', label: t('app.dark') },
          { value: 'system', label: t('app.system') },
        ]}
        value={appearance}
        onChange={(v) => {
          if (v === appearance) return;
          setAppearance(v);
          applyAppearance(v, () => setNeedsRestart(true));
        }}
      />
    </SettingsSection>
  );
}
