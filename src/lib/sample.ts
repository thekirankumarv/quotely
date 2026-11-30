import { defaultBrand, defaultLetter, term } from "./defaults";
import type { Brand, DocData, Line } from "./types";

const line = (id: string, name: string, spec: string, make: string, qty: number, rate: number, unit = "No."): Line => ({
  id,
  name,
  spec,
  make,
  hsn: "8537",
  qty,
  unit,
  rate,
});

export const sampleBrand: Brand = {
  ...defaultBrand(),
  name: "Meridian Controls",
  tagline: "Electrical control panels, switchboards, MCC and bus ducts",
  address: "Plot 42, Peenya Industrial Area\nBengaluru 560058",
  phone: "+91 98450 12345",
  email: "sales@meridiancontrols.in",
  website: "meridiancontrols.in",
  gstin: "29ABCDE1234F1Z5",
  bank: "Meridian Controls\nA/c 50200012345678 · IFSC HDFC0001234\nHDFC Bank, Peenya branch",
  signatory: "R. Narayan",
  designation: "Proprietor",
};

export const sampleData: DocData = {
  date: "2026-12-01",
  validUntil: "2026-12-31",
  dueDate: "",
  client: {
    name: "Apex Fabricators Pvt. Ltd.",
    attn: "Mr. Arvind Rao",
    address: "14 Industrial Suburb, Yeshwanthpur\nBengaluru 560022",
    gstin: "29AAACA1234B1Z2",
    email: "",
    phone: "",
  },
  subject: "Supply of 400A distribution panel with VFD for workshop",
  letter: defaultLetter(),
  pricing: "itemized",
  lines: [
    line("l1", "Main & LT control panel", "Fabricated box, Siemens grey powder coat, 14g CRCA", "Own", 1, 86500),
    line("l2", "VFD drive ACS180, 11 kW", "With input and output chokes", "ABB", 1, 28400),
    line("l3", "Panel wiring", "Labour for complete internal wiring", "", 1, 6960, "Job"),
  ],
  lumpsum: 121860,
  taxRate: 18,
  taxMode: "intra",
  terms: [
    term("Delivery", "5 – 7 weeks from purchase order"),
    term("Payment", "50% advance with purchase order, balance against proforma invoice before dispatch"),
    term("Transport", "Your scope"),
  ],
  notes: "",
  annexure: {
    enabled: true,
    title: "Bill of materials",
    lines: [
      line("a1", "100A MCCB 25kA", "", "Siemens", 1, 0),
      line("a2", "Main contactor 110A", "", "Siemens", 1, 0),
      line("a3", "Auxiliary contactor", "", "Siemens", 4, 0),
      line("a4", "Wiring materials", "", "Polycab", 1, 0, "Set"),
    ],
  },
  showBank: false,
};
