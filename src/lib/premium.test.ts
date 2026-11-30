import { describe, expect, it } from "vitest";
import { cleanPremiumRequest } from "./premium";

describe("cleanPremiumRequest", () => {
  it("trims and caps what the user typed", () => {
    expect(cleanPremiumRequest({ name: "  Neha  ", phone: " +91 98450 12345 ", message: "x".repeat(1500) })).toEqual({
      name: "Neha",
      phone: "+91 98450 12345",
      message: "x".repeat(1000),
    });
  });

  it("allows an empty phone but rejects junk", () => {
    expect(cleanPremiumRequest({ name: "", phone: "", message: "" }).phone).toBe("");
    expect(() => cleanPremiumRequest({ name: "", phone: "call me", message: "" })).toThrow(/phone/);
  });
});
