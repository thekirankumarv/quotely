import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/app/d/123")).toBe("/app/d/123");
  });

  it.each([null, "", "https://evil.test", "//evil.test", "/\\evil.test", "app"])("rejects %s", (value) => {
    expect(safeNext(value)).toBe("/app");
  });
});
