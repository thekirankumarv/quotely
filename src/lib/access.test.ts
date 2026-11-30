import { describe, expect, it } from "vitest";
import { emailDomain, isDisposableEmail, permissions } from "./access";

describe("isDisposableEmail", () => {
  it("blocks known throwaway providers, including subdomains and odd casing", () => {
    expect(isDisposableEmail("someone@mailinator.com")).toBe(true);
    expect(isDisposableEmail("Someone@YOPMAIL.COM")).toBe(true);
    expect(isDisposableEmail("x@inbox.guerrillamail.com")).toBe(true);
    expect(isDisposableEmail("  x@temp-mail.org ")).toBe(true);
  });

  it("allows real providers and lookalikes", () => {
    expect(isDisposableEmail("owner@gmail.com")).toBe(false);
    expect(isDisposableEmail("sales@hitechindustries.in")).toBe(false);
    expect(isDisposableEmail("x@notmailinator.com")).toBe(false);
    expect(isDisposableEmail("no-at-sign")).toBe(false);
  });
});

describe("emailDomain", () => {
  it("lowercases and trims", () => {
    expect(emailDomain(" A@Example.COM ")).toBe("example.com");
  });
});

describe("permissions", () => {
  it("lets approved accounts do everything", () => {
    expect(permissions("approved")).toEqual({ useApp: true, export: true, share: true });
  });

  it("lets trial accounts build but not export or share", () => {
    expect(permissions("trial")).toEqual({ useApp: true, export: false, share: false });
  });

  it("keeps pending and blocked accounts out", () => {
    expect(permissions("pending").useApp).toBe(false);
    expect(permissions("blocked")).toEqual({ useApp: false, export: false, share: false });
  });
});
