import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/ui';

// F5 replaces this with the Lock In screen.
export default function LockInTab() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.lockIn')} body={t('shell.comingSoon')} />;
}
