import type { DocData, TaxMode } from "./types";

const inr = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatMoney(value: number) {
  return inr.format(round2(value));
}

export function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function belowHundred(n: number) {
  if (n < 20) return ONES[n];
  return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(" ");
}

function belowThousand(n: number) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  return [hundreds ? `${ONES[hundreds]} Hundred` : "", rest ? belowHundred(rest) : ""].filter(Boolean).join(" ");
}

function integerToIndianWords(n: number): string {
  if (n === 0) return "Zero";
  const crore = Math.floor(n / 10_000_000);
  const lakh = Math.floor((n % 10_000_000) / 100_000);
  const thousand = Math.floor((n % 100_000) / 1000);
  const rest = n % 1000;
  return [
    crore ? `${integerToIndianWords(crore)} Crore` : "",
    lakh ? `${belowHundred(lakh)} Lakh` : "",
    thousand ? `${belowHundred(thousand)} Thousand` : "",
    rest ? belowThousand(rest) : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function amountInWords(value: number) {
  const rounded = round2(Math.abs(value));
  const rupees = Math.floor(rounded);
  const paise = Math.round((rounded - rupees) * 100);
  const words = `${integerToIndianWords(rupees)} Rupees`;
  return paise ? `${words} and ${belowHundred(paise)} Paise Only` : `${words} Only`;
}

export type TaxLine = { label: string; amount: number };

export type Totals = {
  subtotal: number;
  taxes: TaxLine[];
  total: number;
};

export function taxLines(subtotal: number, rate: number, mode: TaxMode): TaxLine[] {
  if (!rate || mode === "none" || mode === "note") return [];
  if (mode === "inter") return [{ label: `IGST ${rate}%`, amount: round2((subtotal * rate) / 100) }];
  const half = rate / 2;
  const amount = round2((subtotal * half) / 100);
  return [
    { label: `CGST ${half}%`, amount },
    { label: `SGST ${half}%`, amount },
  ];
}

export function lineAmount(qty: number, rate: number) {
  return round2((qty || 0) * (rate || 0));
}

export function computeTotals(data: Pick<DocData, "pricing" | "lines" | "lumpsum" | "taxRate" | "taxMode">): Totals {
  if (data.pricing === "none") return { subtotal: 0, taxes: [], total: 0 };
  const subtotal =
    data.pricing === "lumpsum"
      ? round2(data.lumpsum || 0)
      : round2(data.lines.reduce((sum, l) => sum + lineAmount(l.qty, l.rate), 0));
  const taxes = taxLines(subtotal, data.taxRate, data.taxMode);
  const total = round2(subtotal + taxes.reduce((sum, t) => sum + t.amount, 0));
  return { subtotal, taxes, total };
}
