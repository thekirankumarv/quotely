import type { Brand, Doc, DocData, DocKind, Letter, Line, Party, Term, WorkspaceSettings } from "./types";
import { formatDocNumber } from "./numbering";

export const uid = () => crypto.randomUUID();

export const ACCENTS = ["#1F3A8A", "#2446D8", "#0F766E", "#7C2D12", "#9D174D", "#3F3F46", "#B8892B"];

export const emptyParty = (): Party => ({
  name: "",
  attn: "",
  address: "",
  gstin: "",
  email: "",
  phone: "",
});

export const defaultBrand = (): Brand => ({
  name: "",
  tagline: "",
  logo: "",
  address: "",
  phone: "",
  email: "",
  website: "",
  gstin: "",
  bank: "",
  signature: "",
  signatory: "",
  designation: "",
  accent: ACCENTS[0],
  font: "plex",
  layout: "studio",
});

export const defaultLetter = (): Letter => ({
  enabled: true,
  salutation: "Dear Sir,",
  intro: "With reference to the above, we are pleased to submit our offer for the following:",
  closing: "We trust the above meets your requirement and look forward to hearing from you at the earliest.",
  signoff: "Yours faithfully,",
});

export const term = (label: string, value: string): Term => ({ id: uid(), label, value });

export const defaultTerms = () => [
  term("Taxes", "GST extra as applicable"),
  term("Delivery", "2 – 3 weeks from date of order"),
  term("Payment", "50% advance with purchase order, balance before dispatch"),
  term("Validity", "30 days from date of quotation"),
];

export const defaultTermLibrary = () => [
  ...defaultTerms(),
  term("Transport", "Your scope"),
  term("Extra materials", "Charged extra, if required"),
  term("Warranty", "12 months from date of supply"),
  term("Installation", "Not included"),
];

export const defaultSettings = (): WorkspaceSettings => ({
  quotePattern: "QT/{SEQ}/{FY}",
  invoicePattern: "INV/{SEQ}/{FY}",
  quoteStart: 1,
  invoiceStart: 1,
  taxRate: 18,
  taxMode: "intra",
  letter: defaultLetter(),
  terms: defaultTerms(),
  termLibrary: defaultTermLibrary(),
});

export const emptyLine = (): Line => ({
  id: uid(),
  name: "",
  spec: "",
  make: "",
  hsn: "",
  qty: 1,
  unit: "No.",
  rate: 0,
});

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDays = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

export function newDocData(kind: DocKind, settings: WorkspaceSettings, today = new Date()): DocData {
  const isQuote = kind === "quote";
  return {
    date: isoDate(today),
    validUntil: isQuote ? isoDate(addDays(today, 30)) : "",
    dueDate: isQuote ? "" : isoDate(addDays(today, 15)),
    client: emptyParty(),
    subject: "",
    letter: { ...settings.letter, enabled: isQuote && settings.letter.enabled },
    pricing: "itemized",
    lines: [emptyLine()],
    lumpsum: 0,
    taxRate: settings.taxRate,
    taxMode: settings.taxMode,
    terms: isQuote ? settings.terms.map((t) => ({ ...t, id: uid() })) : [],
    notes: "",
    annexure: { enabled: false, title: "Bill of materials", lines: [] },
    showBank: !isQuote,
  };
}

export function docDataFrom(
  kind: DocKind,
  settings: WorkspaceSettings,
  from: Pick<Doc, "kind" | "data">,
  today = new Date(),
): DocData {
  const fresh = newDocData(kind, settings, today);
  const content = {
    client: from.data.client,
    subject: from.data.subject,
    pricing: from.data.pricing,
    lines: from.data.lines.map((l) => ({ ...l, id: uid() })),
    lumpsum: from.data.lumpsum,
    taxRate: from.data.taxRate,
    taxMode: from.data.taxMode,
    notes: from.data.notes,
    annexure: { ...from.data.annexure, lines: from.data.annexure.lines.map((l) => ({ ...l, id: uid() })) },
  };
  if (kind !== from.kind) return { ...fresh, ...content };
  return { ...fresh, ...content, letter: from.data.letter, terms: from.data.terms, showBank: from.data.showBank };
}

export function scratchDocument(kind: DocKind, settings: WorkspaceSettings, now = new Date()): Doc {
  const pattern = kind === "quote" ? settings.quotePattern : settings.invoicePattern;
  const stamp = now.toISOString();
  return {
    id: "scratch",
    workspace_id: "scratch",
    kind,
    number: formatDocNumber(pattern, 1, 1, now),
    seq: 1,
    rev: 1,
    status: "draft",
    data: newDocData(kind, settings, now),
    brand: defaultBrand(),
    share_slug: null,
    views: 0,
    last_viewed_at: null,
    accepted_at: null,
    accepted_name: null,
    created_at: stamp,
    updated_at: stamp,
  };
}
