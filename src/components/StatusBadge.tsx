import type { DocStatus } from "@/lib/types";
import { cx } from "./ui";

const STYLES: Record<DocStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-line-soft text-ink-2" },
  sent: { label: "Sent", className: "bg-blueprint-wash text-blueprint" },
  accepted: { label: "Accepted", className: "bg-success-wash text-success" },
  paid: { label: "Paid", className: "bg-success-wash text-success" },
};

export function StatusBadge({ status }: { status: DocStatus }) {
  const s = STYLES[status];
  return (
    <span className={cx("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium", s.className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}
