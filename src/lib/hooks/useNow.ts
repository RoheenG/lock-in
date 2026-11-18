import { useEffect, useState } from 'react';

/** Current time, re-rendering every `intervalMs` (default 1 s) while `enabled`. */
export function useNow(enabled = true, intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (!enabled) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [enabled, intervalMs]);
  return now;
}
