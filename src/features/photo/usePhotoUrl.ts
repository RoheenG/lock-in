import { useEffect, useState } from 'react';

import { photoUrl } from './api';

/** Signed URL for a photo path (null while loading, if there is none, or if Storage refuses). */
export function usePhotoUrl(path: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!path) return setUrl(null);
    let cancelled = false;
    photoUrl(path)
      .then((u) => !cancelled && setUrl(u))
      .catch(() => !cancelled && setUrl(null));
    return () => {
      cancelled = true;
    };
  }, [path]);
  return url;
}
