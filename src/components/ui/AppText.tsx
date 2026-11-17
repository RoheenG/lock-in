import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts, fontSizes } from '@/theme';

type Variant = 'hero' | 'title' | 'subtitle' | 'body' | 'label' | 'caption';
type Tone = 'default' | 'muted' | 'danger' | 'success' | 'onPrimary';

export type AppTextProps = TextProps & { variant?: Variant; tone?: Tone };

/** The only Text component screens should use. Pass translated strings only. */
export function AppText({ variant = 'body', tone = 'default', style, ...rest }: AppTextProps) {
  return <Text style={[styles.base, variants[variant], tones[tone], style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: { fontFamily: fonts.regular, fontSize: fontSizes.md },
});

const variants = StyleSheet.create({
  hero: { fontFamily: fonts.extrabold, fontSize: fontSizes.hero, lineHeight: fontSizes.hero * 1.1 },
  title: { fontFamily: fonts.extrabold, fontSize: fontSizes.xl, lineHeight: fontSizes.xl * 1.2 },
  subtitle: { fontFamily: fonts.semibold, fontSize: fontSizes.md, lineHeight: fontSizes.md * 1.4 },
  body: { fontSize: fontSizes.md, lineHeight: fontSizes.md * 1.4 },
  label: { fontFamily: fonts.bold, fontSize: fontSizes.sm },
  caption: { fontSize: fontSizes.xs, lineHeight: fontSizes.xs * 1.4 },
});

const tones = StyleSheet.create({
  default: { color: colors.text },
  muted: { color: colors.textMuted },
  danger: { color: colors.danger },
  success: { color: colors.success },
  onPrimary: { color: colors.textOnPrimary },
});
