import { describe, expect, it } from "vitest";
import { markSplashSeen, shouldShowSplash, SPLASH_KEY } from "./splash";

/** A minimal in-memory stand-in for localStorage. */
function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, String(v)); },
  };
}

const blocked = () => { throw new DOMException("denied", "SecurityError"); };

describe("splash", () => {
  it("shows on first launch", () => {
    expect(shouldShowSplash(() => fakeStorage())).toBe(true);
  });

  it("stays hidden once marked as seen", () => {
    const store = fakeStorage();
    markSplashSeen(() => store);
    expect(store.getItem(SPLASH_KEY)).toBe("1");
    expect(shouldShowSplash(() => store)).toBe(false);
  });

  it("neither throws nor shows when storage is blocked", () => {
    expect(() => markSplashSeen(blocked)).not.toThrow();
    expect(shouldShowSplash(blocked)).toBe(false);
  });

  it("neither throws nor shows when reading fails but writing is allowed", () => {
    const store = { getItem: blocked, setItem: () => {} };
    expect(() => markSplashSeen(() => store)).not.toThrow();
    expect(shouldShowSplash(() => store)).toBe(false);
  });
});
