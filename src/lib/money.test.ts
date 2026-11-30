import { describe, expect, it } from "vitest";
import { amountInWords, computeTotals, formatMoney, lineAmount, taxLines } from "./money";
import type { Line } from "./types";

const line = (qty: number, rate: number): Line => ({
  id: String(Math.random()),
  name: "Item",
  spec: "",
  make: "",
  hsn: "",
  qty,
  unit: "No.",
  rate,
});

describe("amountInWords", () => {
  it.each([
    [0, "Zero Rupees Only"],
    [7, "Seven Rupees Only"],
    [19, "Nineteen Rupees Only"],
    [100, "One Hundred Rupees Only"],
    [121860, "One Lakh Twenty One Thousand Eight Hundred Sixty Rupees Only"],
    [1000000, "Ten Lakh Rupees Only"],
    [12345678, "One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight Rupees Only"],
    [1500.5, "One Thousand Five Hundred Rupees and Fifty Paise Only"],
    [2_00_00_00_000, "Two Hundred Crore Rupees Only"],
  ])("%d → %s", (value, words) => {
    expect(amountInWords(value)).toBe(words);
  });
});

describe("formatMoney", () => {
  it("uses Indian digit grouping", () => {
    expect(formatMoney(121860)).toBe("1,21,860.00");
    expect(formatMoney(12345678.9)).toBe("1,23,45,678.90");
  });
});

describe("taxLines", () => {
  it("splits intra-state GST into CGST and SGST", () => {
    expect(taxLines(1000, 18, "intra")).toEqual([
      { label: "CGST 9%", amount: 90 },
      { label: "SGST 9%", amount: 90 },
    ]);
  });

  it("charges IGST for inter-state supply", () => {
    expect(taxLines(1000, 18, "inter")).toEqual([{ label: "IGST 18%", amount: 180 }]);
  });

  it("adds nothing when tax is a note or off", () => {
    expect(taxLines(1000, 18, "note")).toEqual([]);
    expect(taxLines(1000, 18, "none")).toEqual([]);
    expect(taxLines(1000, 0, "intra")).toEqual([]);
  });
});

describe("computeTotals", () => {
  const base = { lumpsum: 0, taxRate: 18, taxMode: "intra" as const };

  it("sums itemized lines and adds tax", () => {
    const totals = computeTotals({ ...base, pricing: "itemized", lines: [line(2, 150.25), line(1, 99.5)] });
    expect(totals.subtotal).toBe(400);
    expect(totals.total).toBe(472);
  });

  it("uses the lump sum and ignores line rates", () => {
    const totals = computeTotals({
      ...base,
      pricing: "lumpsum",
      lumpsum: 121860,
      taxMode: "note",
      lines: [line(1, 5)],
    });
    expect(totals).toEqual({ subtotal: 121860, taxes: [], total: 121860 });
  });

  it("has no amounts when pricing is off", () => {
    expect(computeTotals({ ...base, pricing: "none", lines: [line(3, 10)] }).total).toBe(0);
  });

  it("rounds each line to paise", () => {
    expect(lineAmount(3, 0.335)).toBe(1.01);
    expect(lineAmount(Number.NaN, 10)).toBe(0);
  });
});
