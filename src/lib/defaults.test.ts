import { describe, expect, it } from "vitest";
import { defaultSettings, docDataFrom, isoDate, newDocData, scratchDocument, term } from "./defaults";
import { sampleData } from "./sample";
import type { Doc } from "./types";

const settings = defaultSettings();
const today = new Date(2026, 10, 30);
const quote = {
  kind: "quote",
  data: {
    ...sampleData,
    terms: [term("Validity", "30 days")],
    letter: { ...sampleData.letter, salutation: "Respected Sir," },
  },
} as Doc;

describe("isoDate", () => {
  it("uses the local calendar day, even just after midnight", () => {
    expect(isoDate(new Date(2026, 10, 30, 0, 30))).toBe("2026-11-30");
    expect(isoDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});

describe("newDocData", () => {
  it("gives quotations a validity date, letter and default terms", () => {
    const data = newDocData("quote", settings, today);
    expect(data.validUntil).toBe("2026-12-30");
    expect(data.dueDate).toBe("");
    expect(data.letter.enabled).toBe(true);
    expect(data.terms.map((t) => t.label)).toEqual(settings.terms.map((t) => t.label));
  });

  it("gives invoices a due date, bank details and no letter", () => {
    const data = newDocData("invoice", settings, today);
    expect(data.dueDate).toBe("2026-12-15");
    expect(data.letter.enabled).toBe(false);
    expect(data.terms).toEqual([]);
    expect(data.showBank).toBe(true);
  });
});

describe("docDataFrom", () => {
  it("turns a quotation into an invoice without quotation wording", () => {
    const data = docDataFrom("invoice", settings, quote, today);
    expect(data.client).toEqual(sampleData.client);
    expect(data.lines.map((l) => l.name)).toEqual(sampleData.lines.map((l) => l.name));
    expect(data.dueDate).toBe("2026-12-15");
    expect(data.date).toBe("2026-11-30");
    expect(data.terms).toEqual([]);
    expect(data.letter.enabled).toBe(false);
    expect(data.showBank).toBe(true);
  });

  it("keeps wording and terms when duplicating the same kind", () => {
    const data = docDataFrom("quote", settings, quote, today);
    expect(data.terms.map((t) => t.label)).toEqual(["Validity"]);
    expect(data.letter.salutation).toBe("Respected Sir,");
    expect(data.validUntil).toBe("2026-12-30");
  });

  it("gives copied lines new ids", () => {
    const data = docDataFrom("quote", settings, quote, today);
    expect(data.lines[0].id).not.toBe(sampleData.lines[0].id);
  });
});

describe("scratchDocument", () => {
  it("builds an unsaved draft with a blank letterhead and a first number", () => {
    const doc = scratchDocument("invoice", defaultSettings(), new Date(2026, 11, 1));
    expect(doc).toMatchObject({ id: "scratch", kind: "invoice", number: "INV/1/2026-27", status: "draft", rev: 1 });
    expect(doc.brand.name).toBe("");
    expect(doc.data.dueDate).toBe("2026-12-16");
    expect(doc.share_slug).toBeNull();
  });
});
