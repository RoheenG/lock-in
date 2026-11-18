import { AppText } from './AppText';
import { Screen } from './Screen';

/** Temporary body for tabs whose feature hasn't landed yet. */
export function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <Screen>
      <AppText variant="title">{title}</AppText>
      <AppText tone="muted">{body}</AppText>
    </Screen>
  );
}
