import { useEffect, useMemo, useState } from 'react';
import { Image } from 'react-native';

import { photoUrl } from './api';

/** The distinct, non-empty photo paths, sorted (stable key for the effect). */
export function uniquePhotoPaths(paths: (string | null | undefined)[]): string[] {
  return [...new Set(paths.filter((p): p is string => !!p))].sort();
}

/**
 * Downloads (signs + caches) the given photo paths ahead of time. Returns how many are ready,
 * so callers can react when they are (e.g. the map lets Android re-snapshot its pins).
 * Paths come straight from the server, so they're only ever my own or my friends' photos.
 */
export function usePrefetchedPhotos(paths: (string | null | undefined)[]): number {
  const unique = useMemo(() => uniquePhotoPaths(paths), [paths]);
  const key = unique.join('|');
  const [ready, setReady] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setReady(0);
    void Promise.all(
      unique.map(
        (path) =>
          photoUrl(path)
            .then((url) => Image.prefetch(url))
            .catch(() => false), // a refused/missing photo just falls back to the icon
      ),
    ).then(() => !cancelled && setReady(unique.length));
    return () => {
      cancelled = true;
    };
    // `key` stands for `unique` (same paths → same key), so the effect reruns only when the set changes.
  }, [key]);

  return ready;
}
