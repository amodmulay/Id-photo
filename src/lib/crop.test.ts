import { describe, expect, it } from "vitest";
import { coverRect } from "./crop";

const AR = 35 / 45;

describe("coverRect", () => {
  it("crops the sides of a landscape stream", () => {
    expect(coverRect(1920, 1080, AR)).toEqual({ sx: 540, sy: 0, sw: 840, sh: 1080 });
  });

  it("crops the top and bottom of a portrait stream", () => {
    expect(coverRect(1080, 1920, AR)).toEqual({ sx: 0, sy: 266, sw: 1080, sh: 1389 });
  });

  it("crops the top and bottom of a portrait stream for a square frame", () => {
    expect(coverRect(1080, 1920, 1)).toEqual({ sx: 0, sy: 420, sw: 1080, sh: 1080 });
  });
});
