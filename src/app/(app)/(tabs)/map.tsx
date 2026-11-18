import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/ui';

// F8 replaces this with the campus map.
export default function MapTab() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.map')} body={t('shell.comingSoon')} />;
}
