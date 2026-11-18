import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, ChipGroup } from '@/components/ui';
import { avatarSizes, spacing } from '@/theme';

import type { Avatar } from '../config';
import { sectionsFor, TABS, type Tab } from '../sections';

import { AvatarView } from './AvatarView';
import { OptionTiles } from './OptionTiles';

/** Live preview + one tab per part. Controlled: the parent owns the avatar and saves it. */
export function AvatarBuilder({ value, onChange }: { value: Avatar; onChange: (next: Avatar) => void }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('look');
  const sections = useMemo(() => sectionsFor(tab, value, t), [tab, value, t]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.preview}>
        <AvatarView avatar={value} size={avatarSizes.preview} label={t('avatar.previewLabel')} />
      </View>
      <ChipGroup
        label={t('avatar.partsLabel')}
        options={TABS.map((key) => ({ value: key, label: t(`avatar.tabs.${key}`) }))}
        value={tab}
        onChange={setTab}
      />
      {sections.map((s) => (
        <OptionTiles
          key={s.title}
          title={s.title}
          tiles={s.tiles}
          selected={s.selected}
          onSelect={(k) => onChange(s.apply(k))}
        />
      ))}
      {tab === 'hair' && value.hat ? (
        <AppText variant="caption" tone="muted">
          {t('avatar.hairUnderHat')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.lg },
  preview: { alignItems: 'center' },
});
