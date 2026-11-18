import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components/ui';

// F7 (Younes-SEG) replaces this with the Friends screen.
export default function FriendsTab() {
  const { t } = useTranslation();
  return <ComingSoon title={t('tabs.friends')} body={t('shell.comingSoon')} />;
}
