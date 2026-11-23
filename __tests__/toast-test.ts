import { describe, expect, it } from '@jest/globals';

import { hideToast, showToast, subscribeToast, type ToastMessage } from '@/lib/toast';

describe('toast store', () => {
  it('shows a message, replaces it with a newer one, and only hides the current one', () => {
    const seen: (ToastMessage | null)[] = [];
    const unsubscribe = subscribeToast((m) => seen.push(m));
    showToast('Password updated');
    const first = seen.at(-1);
    showToast('Password saved');
    const second = seen.at(-1);
    expect(second?.text).toBe('Password saved');

    hideToast(first!.id); // stale: ignored
    expect(seen.at(-1)).toBe(second);
    hideToast(second!.id);
    expect(seen.at(-1)).toBeNull();

    unsubscribe();
    showToast('after unsubscribe');
    expect(seen.at(-1)).toBeNull();
  });
});
