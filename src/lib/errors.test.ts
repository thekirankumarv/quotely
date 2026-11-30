import { describe, expect, it } from "vitest";
import { DISPOSABLE_MESSAGE } from "./access";
import { friendlyError } from "./errors";

describe("friendlyError", () => {
  it("explains trial limits raised by the database", () => {
    expect(friendlyError(new Error("trial_document_limit"))).toMatch(/3 documents/);
    expect(friendlyError(new Error("trial_company_limit"))).toMatch(/one company/);
    expect(friendlyError(new Error("share_not_allowed"))).toMatch(/approved/);
  });

  it("explains rejected sign-ups", () => {
    expect(friendlyError(new Error("Database error saving new user"))).toBe(DISPOSABLE_MESSAGE);
  });

  it("hides policy jargon", () => {
    expect(friendlyError(new Error('new row violates row-level security policy for table "workspaces"'))).toBe(
      "You don’t have access to do that.",
    );
  });

  it("passes through other messages and falls back when empty", () => {
    expect(friendlyError(new Error("Network down"))).toBe("Network down");
    expect(friendlyError(null)).toBe("Something went wrong. Try again.");
  });
});
