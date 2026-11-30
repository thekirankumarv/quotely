"use client";

import { Lock } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CONTACT_EMAIL } from "./LegalPage";

export const TRIAL_WATERMARK = "TRIAL — NOT VALID";

export const ACCESS_REQUEST_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Quotely full access")}`;

function PrintLockNotice() {
  return (
    <div className="print-lock-notice hidden" data-print-lock>
      <div className="grid min-h-[80vh] place-items-center text-center">
        <div>
          <Lock size={28} className="mx-auto" />
          <p className="mt-4 text-xl font-semibold">Printing is available with full access</p>
          <p className="mt-2 text-sm">
            This is a Quotely trial account. Contact {CONTACT_EMAIL} to unlock PDFs and sharing.
          </p>
        </div>
      </div>
    </div>
  );
}

export function isTampered(root: HTMLElement) {
  if (!root.classList.contains("trial-lock")) return true;
  if (!root.querySelector("[data-print-lock]")) return true;
  const sheets = root.querySelectorAll("[data-sheet]").length;
  const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-sheet] > [data-watermark]"));
  if (marks.length < sheets) return true;
  return marks.some((mark) => {
    const style = getComputedStyle(mark);
    return style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.5;
  });
}

export function TrialLock({ active, children }: { active: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const root = ref.current;
    if (!active || !root) return;
    const observer = new MutationObserver(() => {
      if (isTampered(root)) setGeneration((g) => g + 1);
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden"],
    });
    return () => observer.disconnect();
  }, [active, generation]);

  if (!active) return <>{children}</>;

  return (
    <div ref={ref} key={generation} className="trial-lock">
      <PrintLockNotice />
      {children}
    </div>
  );
}
