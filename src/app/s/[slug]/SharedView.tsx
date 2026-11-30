"use client";

import { Check, Download } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Document } from "@/components/doc/Document";
import { docTitle } from "@/lib/format";
import { FitSheet } from "@/components/doc/FitSheet";
import { LogoMark } from "@/components/Logo";
import { Button, Field, Input, Modal } from "@/components/ui";
import { computeTotals, formatMoney } from "@/lib/money";
import type { SharedDoc } from "@/lib/shared";
import { acceptQuote } from "./actions";

export function SharedView({ doc: initial, slug, qr }: { doc: SharedDoc; slug: string; qr: string }) {
  const [doc, setDoc] = useState(initial);
  const [accepting, setAccepting] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const total = computeTotals(doc.data).total;
  const canAccept = doc.kind === "quote" && doc.status !== "accepted";

  function download() {
    const previous = window.document.title;
    window.document.title = `${doc.number.replaceAll("/", "-")} ${doc.brand.name}`;
    window.print();
    window.document.title = previous;
  }

  async function accept() {
    setBusy(true);
    const ok = await acceptQuote(slug, name);
    setBusy(false);
    if (!ok) return toast.error("Couldn’t record your acceptance. Refresh and try again.");
    setDoc((d) => ({ ...d, status: "accepted", accepted_name: name.trim(), accepted_at: new Date().toISOString() }));
    setAccepting(false);
    toast.success(`Accepted. ${doc.brand.name} will see it in their documents.`);
  }

  return (
    <div className="desk min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-line bg-panel/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          {doc.brand.logo ? (
            <img src={doc.brand.logo} alt="" className="h-9 w-auto max-w-20 object-contain" />
          ) : (
            <span className="size-9 rounded-lg" style={{ background: doc.brand.accent }} />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{doc.brand.name}</p>
            <p className="truncate text-xs text-ink-3">
              {docTitle(doc.kind)} {doc.number}
              {doc.data.pricing !== "none" && `, ₹${formatMoney(total)}`}
            </p>
          </div>
          <Button size="sm" icon={<Download size={16} />} onClick={download}>
            Download PDF
          </Button>
          {canAccept && (
            <Button
              size="sm"
              variant="primary"
              icon={<Check size={16} />}
              onClick={() => setAccepting(true)}
              style={{ background: doc.brand.accent }}
            >
              Accept quotation
            </Button>
          )}
        </div>
      </header>

      <main className="px-3 py-6 sm:px-8 sm:py-10 print:p-0">
        <FitSheet>
          <Document
            kind={doc.kind}
            number={doc.number}
            data={doc.data}
            brand={doc.brand}
            status={doc.status}
            acceptedName={doc.accepted_name}
            acceptedAt={doc.accepted_at}
            qr={qr}
          />
        </FitSheet>
        <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-ink-3 print:hidden">
          <LogoMark size={14} /> Sent with
          <Link href="/" className="font-medium text-ink-2 hover:text-ink">
            Quotely
          </Link>
        </p>
      </main>

      <Modal open={accepting} onClose={() => setAccepting(false)} title={`Accept ${doc.number}`}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            accept();
          }}
        >
          <p className="text-sm text-ink-2">
            Confirm you accept this quotation from {doc.brand.name}
            {doc.data.pricing !== "none" && ` for ₹${formatMoney(total)}`}. They’ll see your name and the date.
          </p>
          <Field label="Your name">
            {(id) => (
              <Input
                id={id}
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            )}
          </Field>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAccepting(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={busy || name.trim().length < 2}>
              {busy ? "Accepting…" : "Accept quotation"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
