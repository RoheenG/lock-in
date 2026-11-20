import { HelpFaq } from '@/features/settings/components/HelpFaq';
import { Screen } from '@/components/ui';

/** Settings → Help & FAQ. */
export default function HelpScreen() {
  return (
    <Screen centered={false}>
      <HelpFaq />
    </Screen>
  );
}
