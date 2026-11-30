import { describe, expect, it } from "vitest";
import { docTitle, formatDate } from "./format";

describe("formatDate", () => {
  it("formats calendar dates without timezone drift", () => {
    expect(formatDate("2026-04-01")).toBe("01 Apr 2026");
    expect(formatDate("")).toBe("");
  });

  it("formats timestamps in local time", () => {
    const lateEvening = new Date(2026, 10, 30, 23, 15).toISOString();
    expect(formatDate(lateEvening)).toBe("30 Nov 2026");
  });
});

describe("docTitle", () => {
  it("names each document kind", () => {
    expect(docTitle("quote")).toBe("Quotation");
    expect(docTitle("invoice")).toBe("Tax Invoice");
  });
});
