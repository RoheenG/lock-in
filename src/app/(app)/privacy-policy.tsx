import { Screen } from '@/components/ui';
import { LegalDocument } from '@/features/legal/LegalDocument';

/** Settings → Legal → Privacy Policy. Same text as the public /privacy screen. */
export default function PrivacyPolicyScreen() {
  return (
    <Screen centered={false}>
      <LegalDocument doc="privacy" />
    </Screen>
  );
}
