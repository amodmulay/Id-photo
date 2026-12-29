import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { shareOrSave } from "./download";

const blob = new Blob(["x"], { type: "image/png" });
const click = vi.fn();
const share = vi.fn();

function env({ coarse = true, canShare = true } = {}) {
  vi.stubGlobal("matchMedia", () => ({ matches: coarse }));
  vi.stubGlobal("navigator", { canShare: () => canShare, share });
}

beforeEach(() => {
  click.mockReset();
  share.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal("document", { createElement: () => ({ click, remove() {} }), body: { appendChild() {} } });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("shareOrSave", () => {
  it("shares the file on touch devices", async () => {
    env();
    expect(await shareOrSave(blob, "a.png")).toBe(true);
    expect(share.mock.calls[0][0].files[0].name).toBe("a.png");
    expect(click).not.toHaveBeenCalled();
  });

  it("does nothing when the user cancels", async () => {
    env();
    share.mockRejectedValue(new DOMException("cancelled", "AbortError"));
    expect(await shareOrSave(blob, "a.png")).toBe(false);
    expect(click).not.toHaveBeenCalled();
  });

  it("downloads when sharing fails", async () => {
    env();
    share.mockRejectedValue(new DOMException("no", "NotAllowedError"));
    await shareOrSave(blob, "a.png");
    expect(click).toHaveBeenCalledOnce();
  });

  it.each([{ canShare: false }, { coarse: false }])("downloads when sharing is not used: %o", async (o) => {
    env(o);
    await shareOrSave(blob, "a.png");
    expect(share).not.toHaveBeenCalled();
    expect(click).toHaveBeenCalledOnce();
  });
});
