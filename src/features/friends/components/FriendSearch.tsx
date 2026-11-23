import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, TextField } from '@/components/ui';
import { spacing } from '@/theme';

import { searchPeople, type SearchResult } from '../api';

import { FriendshipButton } from './FriendshipButton';
import { PersonRow } from './PersonRow';

const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;

/** Find people at my school by name. `onChanged` lets the tab refresh its lists. */
export function FriendSearch({ onChanged }: { onChanged: () => void }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0); // bump to re-run the search after an action

  useEffect(() => {
    const q = query.trim();
    if (q.length < MIN_CHARS) return setResults(null);
    let cancelled = false;
    const timer = setTimeout(() => {
      searchPeople(q)
        .then((r) => {
          if (cancelled) return;
          setResults(r);
          setFailed(false);
        })
        .catch(() => !cancelled && setFailed(true));
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, version]);

  const changed = () => {
    setVersion((v) => v + 1);
    onChanged();
  };

  return (
    <View style={styles.wrapper}>
      <TextField
        label={t('friends.searchLabel')}
        placeholder={t('friends.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        autoCapitalize="words"
        returnKeyType="search"
      />
      {failed ? <AppText tone="danger">{t('common.tryAgain')}</AppText> : null}
      {results?.length === 0 ? <AppText tone="muted">{t('friends.noResults')}</AppText> : null}
      {results?.map((p) => (
        <PersonRow
          key={p.userId}
          userId={p.userId}
          name={p.displayName}
          program={p.program}
          year={p.year}
          icon={p.icon}
          photoPath={p.photoPath}
          {...(p.friendship === 'request_received'
            ? {
                footer: (
                  <FriendshipButton userId={p.userId} name={p.displayName} state={p.friendship} onChanged={changed} />
                ),
              }
            : {
                right: (
                  <FriendshipButton userId={p.userId} name={p.displayName} state={p.friendship} onChanged={changed} />
                ),
              })}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
});
