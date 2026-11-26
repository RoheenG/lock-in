import { useEffect, useState } from 'react';

import { fetchPlusFreeForAll } from './api';

/** False while Studdle+ is free for everyone (the beta) or still loading: show no store then. */
export function usePlusOnSale(): boolean {
  const [onSale, setOnSale] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetchPlusFreeForAll()
      .then((free) => !cancelled && setOnSale(!free))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  return onSale;
}
