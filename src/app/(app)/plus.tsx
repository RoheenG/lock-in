import { Screen } from '@/components/ui';
import { PlusPage } from '@/features/plus';

/** Studdle+ (SP7): what it gives, buy / restore / manage. */
export default function PlusScreen() {
  return (
    <Screen centered={false}>
      <PlusPage />
    </Screen>
  );
}
