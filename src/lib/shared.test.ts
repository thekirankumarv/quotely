import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./supabase/server", () => ({ adminClient: vi.fn() }));

const { isValidSlug, acceptSharedQuote } = await import("./shared");

describe("isValidSlug", () => {
  it("accepts generated slugs", () => {
    expect(isValidSlug("V1StGXR8_Z")).toBe(true);
  });

  it.each(["", "short", "has space here", "../../etc", "x".repeat(40)])("rejects %s", (slug) => {
    expect(isValidSlug(slug)).toBe(false);
  });
});

describe("acceptSharedQuote", () => {
  it("refuses blank names and bad slugs before touching the database", async () => {
    expect(await acceptSharedQuote("V1StGXR8_Z", " a ")).toBe(false);
    expect(await acceptSharedQuote("bad slug", "Arvind Rao")).toBe(false);
  });
});
