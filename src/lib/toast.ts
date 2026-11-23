/**
 * Tiny app-wide toast: `showToast('…')` from anywhere, `<ToastHost />` (root layout) shows it.
 * One message at a time; a new one replaces the current one.
 */
export type ToastMessage = { id: number; text: string };
type Listener = (toast: ToastMessage | null) => void;

let current: ToastMessage | null = null;
let nextId = 1;
const listeners = new Set<Listener>();

export function showToast(text: string): void {
  current = { id: nextId++, text };
  listeners.forEach((l) => l(current));
}

/** Hides the toast with this id (ignored if a newer toast replaced it). */
export function hideToast(id: number): void {
  if (current?.id !== id) return;
  current = null;
  listeners.forEach((l) => l(null));
}

export function subscribeToast(listener: Listener): () => void {
  listeners.add(listener);
  listener(current);
  return () => {
    listeners.delete(listener);
  };
}
