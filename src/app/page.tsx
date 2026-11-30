import {
  BookOpenCheck,
  Check,
  Crown,
  Building2,
  FileStack,
  History,
  IndianRupee,
  LayoutList,
  Link2,
  Receipt,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LiveDemo } from "@/components/landing/LiveDemo";
import { CONTACT_EMAIL, SiteFooter } from "@/components/LegalPage";
import { FREE_FEATURES, PREMIUM_FEATURES } from "@/lib/premium";
import { Logo } from "@/components/Logo";

const STEPS = [
  {
    title: "Set up your letterhead once",
    body: "Logo, address, GSTIN, signature and bank details. Pick a layout and a colour. Every document uses it from then on.",
  },
  {
    title: "Pick items instead of typing them",
    body: "Type two letters and choose from your saved items. Make, rate, unit and HSN fill in. Totals, GST and amount in words follow.",
  },
  {
    title: "Send a link or a PDF",
    body: "Your client opens a clean page on any phone, downloads the PDF and accepts the quotation with their name.",
  },
];

const FEATURES: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <Receipt size={20} />,
    title: "Quotation to invoice in one click",
    body: "When the order comes in, turn the accepted quotation into a GST tax invoice. Client, items and rates carry over.",
  },
  {
    icon: <Users size={20} />,
    title: "Saved clients and items",
    body: "Keep your customers and your price list. Pick them while writing, or save new ones straight from a quotation.",
  },
  {
    icon: <LayoutList size={20} />,
    title: "Everything in one list",
    body: "Search every quotation and invoice, see what is still open and what is unpaid, duplicate an old one to start a new one.",
  },
  {
    icon: <FileStack size={20} />,
    title: "Bill of materials on its own page",
    body: "List every component with make and quantity, without prices, as an annexure to the same quotation.",
  },
  {
    icon: <History size={20} />,
    title: "Revisions instead of re-sending",
    body: "Change a sent quotation and it becomes revision 2. The old copy is kept, the link shows the latest.",
  },
  {
    icon: <Link2 size={20} />,
    title: "Know when it was opened",
    body: "See how many times your client viewed the link, and when they accepted it.",
  },
  {
    icon: <IndianRupee size={20} />,
    title: "Indian GST done right",
    body: "CGST and SGST or IGST, lakh and crore grouping, amount in words, financial-year numbering like QT/112/2026-27.",
  },
  {
    icon: <BookOpenCheck size={20} />,
    title: "Your wording, saved",
    body: "Salutation, opening line, payment terms, delivery and transport. Tick to add, edit when needed.",
  },
  {
    icon: <Building2 size={20} />,
    title: "More than one company",
    body: "Run separate letterheads, numbering and clients for each business from one login.",
  },
];

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/login" className="rounded-lg px-3 py-2 font-medium text-ink-2 hover:text-ink">
            Sign in
          </Link>
          <Link
            href="/login"
            className="rounded-(--radius-control) bg-ink px-4 py-2 font-medium text-white hover:bg-ink/90"
          >
            Start free
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl items-start gap-12 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pt-16">
        <div className="min-w-0 animate-rise lg:sticky lg:top-24">
          <h1 className="text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-balance sm:text-[60px]">
            Quotations and invoices that look as good as your work.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-2">
            Quotely turns your letterhead, item list and usual terms into polished quotations and GST invoices. Download
            a PDF or send a link your client can accept from their phone.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="inline-flex h-12 items-center rounded-(--radius-control) bg-blueprint px-6 font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] hover:bg-blueprint-deep"
            >
              Make your first quotation
            </Link>
            <span className="text-sm text-ink-3">Free and unlimited. No card needed.</span>
          </div>
          <p className="mt-12 max-w-md border-l-2 border-brass pl-4 text-sm leading-relaxed text-ink-2">
            Try it on the right. Switch the layout and colour, and the quotation redraws exactly as it will print.
          </p>
        </div>
        <div className="desk -mx-5 min-w-0 rounded-none p-3 sm:mx-0 sm:rounded-3xl sm:p-6">
          <LiveDemo />
        </div>
      </section>

      <section className="border-y border-line bg-panel">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
            From a blank Word file to a sent link in a minute
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="grid size-9 place-items-center rounded-full border border-line font-semibold text-blueprint tabular-nums">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
          Built around how quotations and invoices are really sent
        </h2>
        <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="grid grid-cols-[36px_1fr] gap-4">
              <span className="grid size-9 place-items-center rounded-lg bg-blueprint-wash text-blueprint">
                {f.icon}
              </span>
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="plans" className="px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl bg-ink px-6 py-14 text-white sm:px-14">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
            Free for every document. Premium remembers everything.
          </h2>
          <p className="mt-3 max-w-2xl text-white/70">
            The free plan makes unlimited quotations and invoices with no watermark, but saves nothing. Premium keeps
            your letterhead, clients, items and every document, so the next one takes seconds.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/15 p-6">
              <p className="text-lg font-semibold">Free</p>
              <p className="mt-1 text-sm text-white/60">Type everything each time, download the PDF.</p>
              <PlanList items={FREE_FEATURES} />
              <Link
                href="/login"
                className="mt-6 inline-flex h-11 items-center rounded-(--radius-control) bg-white px-5 font-medium text-ink hover:bg-white/90"
              >
                Start free
              </Link>
            </div>
            <div className="rounded-2xl bg-white p-6 text-ink">
              <p className="flex items-center gap-2 text-lg font-semibold text-blueprint">
                <Crown size={18} /> Premium
              </p>
              <p className="mt-1 text-sm text-ink-2">Set up once. Every document after that is a few clicks.</p>
              <PlanList items={PREMIUM_FEATURES} />
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Quotely Premium")}`}
                className="mt-6 inline-flex h-11 items-center rounded-(--radius-control) bg-blueprint px-5 font-medium text-white hover:bg-blueprint-deep"
              >
                Contact us for Premium
              </a>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function PlanList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 grid gap-2.5 text-[15px]">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check size={17} className="mt-0.5 shrink-0 opacity-70" />
          {item}
        </li>
      ))}
    </ul>
  );
}
