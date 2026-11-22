import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup } from '@/components/ui';
import { formatMinutes } from '@/features/stats/format';
import { config } from '@/lib/config';
import { colors, radii, sizes, spacing } from '@/theme';

import type { SessionLength } from '../api';

const UNTIL_STOP = 'stop';
const CUSTOM = 'custom';
const PRESETS: readonly number[] = config.sessionLengthOptionsMinutes;

type Mode = typeof UNTIL_STOP | typeof CUSTOM | `${number}`;

function modeFor(value: SessionLength): Mode {
  if (value === null) return UNTIL_STOP;
  return PRESETS.includes(value) ? `${value}` : CUSTOM;
}

/** "How long": Until I stop (4 h cap) · 1–4 h · Custom (15-minute steps). */
export function LengthPicker({ value, onChange }: { value: SessionLength; onChange: (v: SessionLength) => void }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<Mode>(modeFor(value));
  const [custom, setCustom] = useState(value !== null && !PRESETS.includes(value) ? value : 45);

  const choose = (m: Mode) => {
    setMode(m);
    onChange(m === UNTIL_STOP ? null : m === CUSTOM ? custom : Number(m));
  };
  const step = (delta: number) => {
    const next = Math.min(
      config.maxSessionMinutes,
      Math.max(config.customLengthMinMinutes, custom + delta * config.customLengthStepMinutes),
    );
    setCustom(next);
    onChange(next);
  };

  return (
    <View style={styles.wrapper}>
      <ChipGroup<Mode>
        label={t('lockIn.length')}
        options={[
          { value: UNTIL_STOP, label: t('lockIn.untilStop') },
          ...PRESETS.map((m) => ({ value: `${m}` as Mode, label: t('lockIn.hours', { count: m / 60 }) })),
          { value: CUSTOM, label: t('lockIn.custom') },
        ]}
        value={mode}
        onChange={choose}
      />
      {mode === CUSTOM ? (
        <View style={styles.stepper}>
          <StepButton
            label={t('lockIn.lessTime')}
            sign="−"
            disabled={custom <= config.customLengthMinMinutes}
            onPress={() => step(-1)}
          />
          <AppText variant="subtitle" style={styles.value} accessibilityLiveRegion="polite">
            {formatMinutes(t, custom)}
          </AppText>
          <StepButton
            label={t('lockIn.moreTime')}
            sign="+"
            disabled={custom >= config.maxSessionMinutes}
            onPress={() => step(1)}
          />
        </View>
      ) : null}
      <AppText variant="caption" tone="muted">
        {mode === UNTIL_STOP ? t('lockIn.untilStopHint') : t('lockIn.fixedLengthHint')}
      </AppText>
    </View>
  );
}

function StepButton({
  label,
  sign,
  disabled,
  onPress,
}: {
  label: string;
  sign: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.stepButton, disabled && styles.disabled]}
    >
      <AppText variant="title" style={styles.sign}>
        {sign}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  value: { minWidth: sizes.stepperValue, textAlign: 'center' },
  stepButton: {
    width: sizes.stepButton,
    height: sizes.stepButton,
    borderRadius: radii.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sign: { color: colors.primaryText },
  disabled: { opacity: 0.4 },
});
