import { describe, expect, it } from "vitest";
import { lineFromItem, searchCatalog } from "./catalog";
import type { CatalogItem } from "./types";

const item = (name: string, make = "", spec = ""): CatalogItem => ({
  id: name,
  workspace_id: "w",
  name,
  spec,
  make,
  unit: "No.",
  rate: 1200,
  hsn: "8537",
  created_at: "",
});

const catalog = [
  item("Auxiliary contactor", "Siemens"),
  item("Main contactor 110A", "Siemens"),
  item("Contactor 16A 110V", "ABB"),
  item("VFD drive ACS180", "ABB", "11 kW"),
];

describe("searchCatalog", () => {
  it("ranks names starting with the query first", () => {
    expect(searchCatalog(catalog, "contactor").map((i) => i.name)).toEqual([
      "Contactor 16A 110V",
      "Auxiliary contactor",
      "Main contactor 110A",
    ]);
  });

  it("requires every word to match across name, make and spec", () => {
    expect(searchCatalog(catalog, "contactor siemens").map((i) => i.name)).toEqual([
      "Auxiliary contactor",
      "Main contactor 110A",
    ]);
    expect(searchCatalog(catalog, "11 kw").map((i) => i.name)).toEqual(["VFD drive ACS180"]);
    expect(searchCatalog(catalog, "busbar")).toEqual([]);
  });

  it("returns the first items for an empty query, up to the limit", () => {
    expect(searchCatalog(catalog, "", 2)).toHaveLength(2);
  });
});

describe("lineFromItem", () => {
  it("copies catalog fields into a fresh line", () => {
    const line = lineFromItem({ ...item("Panel"), rate: "86500.00" as unknown as number }, 2);
    expect(line).toMatchObject({ name: "Panel", qty: 2, rate: 86500, unit: "No.", hsn: "8537" });
    expect(line.id).not.toBe("Panel");
  });
});
