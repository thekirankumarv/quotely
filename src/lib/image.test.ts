import { describe, expect, it } from "vitest";
import { fitWithin } from "./image";

describe("fitWithin", () => {
  it("shrinks the longer side to the limit and keeps the aspect ratio", () => {
    expect(fitWithin(1920, 1080, 480)).toEqual({ width: 480, height: 270 });
    expect(fitWithin(600, 1200, 480)).toEqual({ width: 240, height: 480 });
  });

  it("never upscales small images", () => {
    expect(fitWithin(120, 60, 480)).toEqual({ width: 120, height: 60 });
  });

  it("keeps at least one pixel", () => {
    expect(fitWithin(4000, 1, 480)).toEqual({ width: 480, height: 1 });
  });
});
