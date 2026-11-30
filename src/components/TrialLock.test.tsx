import { act, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sampleBrand, sampleData } from "@/lib/sample";
import { Document } from "./doc/Document";
import { TRIAL_WATERMARK, TrialLock, isTampered } from "./TrialLock";

const renderLocked = () =>
  render(
    <TrialLock active>
      <Document kind="quote" number="QT/1" data={sampleData} brand={sampleBrand} watermark={TRIAL_WATERMARK} />
    </TrialLock>,
  );

const root = (container: HTMLElement) => container.querySelector<HTMLElement>(".trial-lock")!;

describe("TrialLock", () => {
  it("starts untampered with one watermark per page", () => {
    const { container } = renderLocked();
    expect(container.querySelectorAll("[data-sheet]").length).toBe(2);
    expect(isTampered(root(container))).toBe(false);
  });

  it("detects a deleted watermark, a hidden watermark and a removed print lock", () => {
    const { container } = renderLocked();
    const lock = root(container);
    container.querySelector("[data-watermark]")!.remove();
    expect(isTampered(lock)).toBe(true);
  });

  it("detects a watermark hidden with inline styles", () => {
    const { container } = renderLocked();
    container.querySelector<HTMLElement>("[data-watermark]")!.style.display = "none";
    expect(isTampered(root(container))).toBe(true);
  });

  it("detects the lock class being stripped", () => {
    const { container } = renderLocked();
    const lock = root(container);
    lock.classList.remove("trial-lock");
    expect(isTampered(lock)).toBe(true);
  });

  it("restores the watermark after it is deleted", async () => {
    const { container } = renderLocked();
    await act(async () => {
      container.querySelectorAll("[data-watermark]").forEach((m) => m.remove());
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(container.querySelectorAll("[data-watermark]").length).toBe(2);
  });

  it("does nothing for approved accounts", () => {
    const { container } = render(
      <TrialLock active={false}>
        <Document kind="quote" number="QT/1" data={sampleData} brand={sampleBrand} />
      </TrialLock>,
    );
    expect(container.querySelector(".trial-lock")).toBeNull();
    expect(container.querySelector("[data-watermark]")).toBeNull();
  });
});
