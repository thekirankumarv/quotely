export type PremiumRequest = { name: string; phone: string; message: string };

export const PREMIUM_FEATURES = [
  "Letterhead, logo, signature and bank details saved once",
  "Saved clients and items that fill in as you type",
  "Every quotation and invoice kept, searchable",
  "Automatic numbering per financial year",
  "Turn a quotation into an invoice in one click",
  "Revisions with the old copies kept",
  "Share links your client can open and accept",
  "Open quotes and unpaid invoices at a glance",
  "More than one company from one login",
];

export const FREE_FEATURES = [
  "Unlimited quotations and invoices",
  "PDF download, no watermark",
  "All layouts, colours and typefaces",
  "GST, amount in words and bill of materials",
];

export function cleanPremiumRequest(input: PremiumRequest): PremiumRequest {
  const name = input.name.trim().slice(0, 100);
  const phone = input.phone.trim().slice(0, 20);
  const message = input.message.trim().slice(0, 1000);
  if (phone && !/^[+\d][\d\s-]{6,19}$/.test(phone)) throw new Error("Enter a valid phone number.");
  return { name, phone, message };
}
