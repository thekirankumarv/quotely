import { describe, expect, it } from "vitest";
import { sampleBrand, sampleData } from "@/lib/sample";
import type { Doc } from "@/lib/types";
import { shareMessage } from "./ShareModal";

const doc = { kind: "quote", number: "QT/7/2026-27", brand: sampleBrand, data: sampleData } as Doc;

describe("shareMessage", () => {
  it("names the document, sender and total", () => {
    expect(shareMessage(doc, "https://q.test/s/abc")).toBe(
      "Quotation QT/7/2026-27 from Meridian Controls for ₹1,43,794.80: https://q.test/s/abc",
    );
  });

  it("leaves out the amount when prices are hidden", () => {
    expect(shareMessage({ ...doc, data: { ...sampleData, pricing: "none" } }, "u")).toBe(
      "Quotation QT/7/2026-27 from Meridian Controls: u",
    );
  });
});
