/** localStorage key that remembers the splash has been dismissed. */
export const SPLASH_KEY = "id-photo:splash-seen";

/** Show on first launch. If storage is blocked, it cannot be remembered, so stay quiet. */
export function shouldShowSplash(getStorage: () => Pick<Storage, "getItem">): boolean {
  try {
    return getStorage().getItem(SPLASH_KEY) === null;
  } catch {
    return false;
  }
}

/** Remember the dismissal. Failures are ignored: the splash simply shows again next time. */
export function markSplashSeen(getStorage: () => Pick<Storage, "setItem">): void {
  try {
    getStorage().setItem(SPLASH_KEY, "1");
  } catch {
    // storage blocked or full
  }
}
