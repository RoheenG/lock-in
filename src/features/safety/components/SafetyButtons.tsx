import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui';

import { useSafetyActions, type SafetyTarget } from '../useSafetyActions';

/** Full-width buttons for a profile screen (F7). */
export function ReportButton({ target }: { target: SafetyTarget }) {
  const { t } = useTranslation();
  const { openReport } = useSafetyActions();
  return (
    <Button label={t('safety.reportName', { name: target.name })} variant="ghost" onPress={() => openReport(target)} />
  );
}

export function BlockButton({ target, onBlocked }: { target: SafetyTarget; onBlocked?: () => void }) {
  const { t } = useTranslation();
  const { confirmBlock } = useSafetyActions();
  return (
    <Button
      label={t('safety.blockName', { name: target.name })}
      variant="danger"
      onPress={() => confirmBlock(target, onBlocked)}
    />
  );
}
