"use client";

import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cx } from "../ui";

export function Panel({
  title,
  summary,
  defaultOpen = true,
  aside,
  children,
}: {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-(--radius-panel) border border-line bg-panel">
      <div className="flex items-center gap-3 px-5">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2 py-4 text-left"
        >
          <ChevronDown size={16} className={cx("shrink-0 text-ink-3 transition-transform", !open && "-rotate-90")} />
          <span className="text-[15px] font-semibold">{title}</span>
          {!open && summary && <span className="truncate text-sm text-ink-3">{summary}</span>}
        </button>
        {aside}
      </div>
      {open && <div className="border-t border-line-soft px-5 pt-4 pb-5">{children}</div>}
    </section>
  );
}
