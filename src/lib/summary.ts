import { computeTotals } from "./money";
import type { DocSummary } from "./types";

export type Summary = {
  openQuotes: number;
  openQuoteValue: number;
  unpaidInvoices: number;
  unpaidValue: number;
};

export function summarize(docs: DocSummary[]): Summary {
  const summary: Summary = { openQuotes: 0, openQuoteValue: 0, unpaidInvoices: 0, unpaidValue: 0 };
  for (const doc of docs) {
    const total = computeTotals(doc.data).total;
    if (doc.kind === "quote" && doc.status === "sent") {
      summary.openQuotes += 1;
      summary.openQuoteValue += total;
    }
    if (doc.kind === "invoice" && doc.status !== "paid" && doc.status !== "draft") {
      summary.unpaidInvoices += 1;
      summary.unpaidValue += total;
    }
  }
  return summary;
}

export function matchesQuery(doc: DocSummary, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [doc.number, doc.data.client.name, doc.data.client.attn, doc.data.subject].some((v) =>
    v?.toLowerCase().includes(q),
  );
}
