export type DocKind = "quote" | "invoice";
export type DocStatus = "draft" | "sent" | "accepted" | "paid";
export type PricingMode = "itemized" | "lumpsum" | "none";
export type TaxMode = "intra" | "inter" | "note" | "none";
export type Layout = "studio" | "classic" | "bold";
export type DocFont = "plex" | "manrope" | "newsreader";

export type Brand = {
  name: string;
  tagline: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  gstin: string;
  bank: string;
  signature: string;
  signatory: string;
  designation: string;
  accent: string;
  font: DocFont;
  layout: Layout;
};

export type Term = { id: string; label: string; value: string };

export type WorkspaceSettings = {
  quotePattern: string;
  invoicePattern: string;
  quoteStart: number;
  invoiceStart: number;
  taxRate: number;
  taxMode: TaxMode;
  letter: Letter;
  terms: Term[];
  termLibrary: Term[];
};

export type Workspace = {
  id: string;
  owner_id: string;
  brand: Brand;
  settings: WorkspaceSettings;
  created_at: string;
};

export type Party = {
  name: string;
  attn: string;
  address: string;
  gstin: string;
  email: string;
  phone: string;
};

export type Client = Party & {
  id: string;
  workspace_id: string;
  created_at: string;
};

export type CatalogItem = {
  id: string;
  workspace_id: string;
  name: string;
  spec: string;
  make: string;
  unit: string;
  rate: number;
  hsn: string;
  created_at: string;
};

export type Line = {
  id: string;
  name: string;
  spec: string;
  make: string;
  hsn: string;
  qty: number;
  unit: string;
  rate: number;
};

export type Letter = {
  enabled: boolean;
  salutation: string;
  intro: string;
  closing: string;
  signoff: string;
};

export type DocData = {
  date: string;
  validUntil: string;
  dueDate: string;
  client: Party;
  subject: string;
  letter: Letter;
  pricing: PricingMode;
  lines: Line[];
  lumpsum: number;
  taxRate: number;
  taxMode: TaxMode;
  terms: Term[];
  notes: string;
  annexure: { enabled: boolean; title: string; lines: Line[] };
  showBank: boolean;
};

export type Doc = {
  id: string;
  workspace_id: string;
  kind: DocKind;
  number: string;
  seq: number;
  rev: number;
  status: DocStatus;
  data: DocData;
  brand: Brand;
  share_slug: string | null;
  views: number;
  last_viewed_at: string | null;
  accepted_at: string | null;
  accepted_name: string | null;
  created_at: string;
  updated_at: string;
};

export type DocSummary = Omit<Doc, "brand">;

export type DocVersion = {
  id: string;
  document_id: string;
  rev: number;
  number: string;
  data: DocData;
  brand: Brand;
  created_at: string;
};
