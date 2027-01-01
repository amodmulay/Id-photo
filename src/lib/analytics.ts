// Anonymous usage counts. No cookies, no visitor or session id, nothing stored on the device, and never anything
// about the photo itself. What is sent is listed in privacy.html; keep that page, api/_lib/track.ts and this in sync.

export type CountName = "visit" | "photo" | "finish" | "sheet" | "single" | "print";
export type CountProps = { size?: string; paper?: string };

/** Set only when someone turns counting off on the privacy page. */
export const OFF_KEY = "id-photo:no-count";

/** True when counting was turned off here. Blocked storage means it cannot have been. */
export function isCountingOff(getStorage: () => Pick<Storage, "getItem">): boolean {
  try { return getStorage().getItem(OFF_KEY) !== null; } catch { return false; }
}

/** Returns false if the choice could not be saved. */
export function setCountingOff(off: boolean, getStorage: () => Pick<Storage, "setItem" | "removeItem">): boolean {
  try {
    if (off) getStorage().setItem(OFF_KEY, "1"); else getStorage().removeItem(OFF_KEY);
    return true;
  } catch { return false; }
}

/** Counts each name at most once per page load, so every step is "visits that got this far". */
export function createCounter(isOff: () => boolean, send: (body: string) => void) {
  const done = new Set<CountName>();
  return (name: CountName, props: CountProps = {}): void => {
    if (done.has(name) || isOff()) return;
    done.add(name);
    send(JSON.stringify({ name, ...props }));
  };
}

export const count = createCounter(
  () => !import.meta.env.PROD || isCountingOff(() => localStorage),
  (body) => {
    // keepalive lets it finish if the page closes; a lost count is not worth a retry or an error
    void fetch("/api/track", { method: "POST", body, keepalive: true, credentials: "omit" }).catch(() => {});
  },
);
