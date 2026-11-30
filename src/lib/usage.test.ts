import { describe, expect, it } from "vitest";
import { FREE_LIMITS, formatBytes, usageLevel } from "./usage";

describe("usageLevel", () => {
  it("is calm under 70%", () => {
    expect(usageLevel(100 * 1024 * 1024, FREE_LIMITS.database)).toEqual({ percent: 20, tone: "ok" });
  });

  it("warns from 70% and alarms from 90%", () => {
    expect(usageLevel(350 * 1024 * 1024, FREE_LIMITS.database).tone).toBe("warning");
    expect(usageLevel(460 * 1024 * 1024, FREE_LIMITS.database).tone).toBe("danger");
  });

  it("caps at 100%", () => {
    expect(usageLevel(2, 1).percent).toBe(100);
  });
});

describe("formatBytes", () => {
  it("picks a readable unit", () => {
    expect(formatBytes(512 * 1024)).toBe("512 KB");
    expect(formatBytes(12.34 * 1024 * 1024)).toBe("12.3 MB");
    expect(formatBytes(1.5 * 1024 * 1024 * 1024)).toBe("1.50 GB");
  });
});
