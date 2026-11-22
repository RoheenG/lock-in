import { Linking, Platform } from 'react-native';

import { appVersion, buildInfo } from '@/lib/build';
import { env } from '@/lib/config';

/** Opens the mail app with a bug report to the support address, pre-filled with build details. */
export async function openBugReport(subject: string, intro: string): Promise<boolean> {
  const { commit, date } = buildInfo();
  const body = `${intro}\n\n\n—\nStuddle ${appVersion()} · build ${commit} · ${date} · ${Platform.OS} ${String(Platform.Version)}`;
  const url = `mailto:${env.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
