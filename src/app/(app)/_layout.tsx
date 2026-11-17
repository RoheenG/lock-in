import { Stack } from 'expo-router';

// Becomes the tab navigator (Map, Lock In, Friends, Me) — see ISSUES.md.
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
