import { Screen } from '@/components/ui';
import { LegalDocument } from '@/features/legal/LegalDocument';

/** Terms of Use (modal; reachable before sign-up). Text: en.json → legalDocs.terms. */
export default function TermsScreen() {
  return (
    <Screen centered={false}>
      <LegalDocument doc="terms" showTitle={false} />
    </Screen>
  );
}
