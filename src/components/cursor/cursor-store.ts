/** Tiny store for a cursor label set from places the DOM can't see (e.g. WebGL hover). */
type Listener = (label: string | null) => void;

let override: string | null = null;
const listeners = new Set<Listener>();

export const setCursorOverride = (label: string | null) => {
  if (label === override) return;
  override = label;
  listeners.forEach((l) => l(label));
};

export const getCursorOverride = () => override;

export const subscribeCursor = (l: Listener) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
