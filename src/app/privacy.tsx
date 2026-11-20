import { Screen } from '@/components/ui';
import { LegalDocument } from '@/features/legal/LegalDocument';

/** Privacy Policy (modal; reachable before sign-up, as the app stores require). */
export default function PrivacyScreen() {
  return (
    <Screen centered={false}>
      <LegalDocument doc="privacy" showTitle={false} />
    </Screen>
  );
}
