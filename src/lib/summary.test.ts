import { describe, expect, it } from "vitest";
import { sampleData } from "./sample";
import { matchesQuery, summarize } from "./summary";
import type { Doc, DocKind, DocStatus } from "./types";

const doc = (kind: DocKind, status: DocStatus, lumpsum: number, number = "QT/1"): Doc =>
  ({
    id: number,
    kind,
    status,
    number,
    data: { ...sampleData, pricing: "lumpsum", taxMode: "none", lumpsum },
  }) as Doc;

describe("summarize", () => {
  it("counts quotes awaiting a reply and unpaid invoices", () => {
    const s = summarize([
      doc("quote", "sent", 1000),
      doc("quote", "sent", 500),
      doc("quote", "draft", 9999),
      doc("quote", "accepted", 9999),
      doc("invoice", "sent", 2000),
      doc("invoice", "paid", 9999),
      doc("invoice", "draft", 9999),
    ]);
    expect(s).toEqual({ openQuotes: 2, openQuoteValue: 1500, unpaidInvoices: 1, unpaidValue: 2000 });
  });
});

describe("matchesQuery", () => {
  const d = doc("quote", "draft", 0, "ACME/1042/1/2024-25");

  it("matches number, client, contact and subject case-insensitively", () => {
    expect(matchesQuery(d, "1042")).toBe(true);
    expect(matchesQuery(d, "apex")).toBe(true);
    expect(matchesQuery(d, "arvind")).toBe(true);
    expect(matchesQuery(d, "distribution panel")).toBe(true);
    expect(matchesQuery(d, "  ")).toBe(true);
    expect(matchesQuery(d, "boiler")).toBe(false);
  });
});
