import { describe, expect, it } from "vitest";
import { createCounter, isCountingOff, setCountingOff } from "./analytics";

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
}
const blocked = () => { throw new DOMException("denied", "SecurityError"); };

describe("createCounter", () => {
  it("sends each count once, with nothing but its name and choices", () => {
    const sent: string[] = [];
    const count = createCounter(() => false, (b) => sent.push(b));
    count("visit"); count("sheet", { size: "us", paper: "a4" }); count("sheet", { size: "uk", paper: "a4" });
    expect(sent).toEqual(['{"name":"visit"}', '{"name":"sheet","size":"us","paper":"a4"}']);
  });

  it("sends nothing while turned off", () => {
    const sent: string[] = [];
    createCounter(() => true, (b) => sent.push(b))("visit");
    expect(sent).toEqual([]);
  });
});

describe("turning counting off", () => {
  it("is remembered and can be undone", () => {
    const s = fakeStorage();
    expect(isCountingOff(() => s)).toBe(false);
    expect(setCountingOff(true, () => s)).toBe(true);
    expect(isCountingOff(() => s)).toBe(true);
    setCountingOff(false, () => s);
    expect(isCountingOff(() => s)).toBe(false);
  });

  it("does not throw when storage is blocked, and says it was not saved", () => {
    expect(isCountingOff(blocked)).toBe(false);
    expect(setCountingOff(true, blocked)).toBe(false);
  });
});
