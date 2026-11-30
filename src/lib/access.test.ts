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
    expect(isDisposableEmail("sales@acmepanels.in")).toBe(false);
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
  it("lets premium accounts save their work", () => {
    expect(permissions("approved")).toEqual({ useApp: true, save: true });
  });

  it("lets free accounts make documents without saving anything", () => {
    expect(permissions("free")).toEqual({ useApp: true, save: false });
  });

  it("keeps blocked accounts out", () => {
    expect(permissions("blocked")).toEqual({ useApp: false, save: false });
  });
});
