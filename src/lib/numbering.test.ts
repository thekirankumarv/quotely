import { describe, expect, it } from "vitest";
import { financialYear, formatDocNumber } from "./numbering";

describe("financialYear", () => {
  it("starts the Indian financial year in April", () => {
    expect(financialYear(new Date(2025, 2, 31))).toBe("2024-25");
    expect(financialYear(new Date(2025, 3, 1))).toBe("2025-26");
    expect(financialYear(new Date(2099, 11, 31))).toBe("2099-00");
  });
});

describe("formatDocNumber", () => {
  const date = new Date(2025, 1, 1);

  it("fills every token", () => {
    expect(formatDocNumber("ACME/{SEQ}/{REV}/{FY}", 1042, 1, date)).toBe("ACME/1042/1/2024-25");
    expect(formatDocNumber("INV-{YYYY}{MM}-{SEQ}", 7, 0, date)).toBe("INV-202502-7");
  });

  it("leaves plain text alone", () => {
    expect(formatDocNumber("FIXED", 1, 0, date)).toBe("FIXED");
  });
});
