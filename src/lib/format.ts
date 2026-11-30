import type { DocKind } from "./types";

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export function formatDate(value: string) {
  if (!value) return "";
  if (value.length > 10) return dateFormat.format(new Date(value));
  const [y, m, d] = value.split("-").map(Number);
  return dateFormat.format(new Date(y, m - 1, d));
}

export function docTitle(kind: DocKind) {
  return kind === "quote" ? "Quotation" : "Tax Invoice";
}
