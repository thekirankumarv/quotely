"use client";

import {
  ArrowLeft,
  Check,
  CloudOff,
  Crown,
  Download,
  GitBranch,
  History,
  Link2,
  Loader2,
  PencilLine,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useCallback, useEffect, useMemo, useState, type MouseEvent } from "react";
import { toast } from "sonner";
import {
  AccentPicker,
  BrandContactFields,
  BrandIdentityFields,
  BrandSignFields,
  FONTS,
  LAYOUTS,
} from "@/components/BrandForm";
import { Document } from "@/components/doc/Document";
import { FitSheet } from "@/components/doc/FitSheet";
import { usePremium } from "@/components/Premium";
import { Button, Field, Input, Segmented, Select, Switch, Textarea, cx, useConfirm } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import { ensureShareSlug, issueRevision, saveClient, saveItem, updateDocument } from "@/lib/data";
import { emptyLine } from "@/lib/defaults";
import { friendlyError } from "@/lib/errors";
import { docTitle } from "@/lib/format";
import { computeTotals, formatMoney } from "@/lib/money";
import type { CatalogItem, Client, Doc, DocData, DocStatus, PricingMode, TaxMode } from "@/lib/types";
import { useAutosave, type SaveState } from "@/lib/useAutosave";
import { ClientFields } from "./ClientFields";
import { LineItems } from "./LineItems";
import { Panel } from "./Panel";
import { ShareModal, shareUrl } from "./ShareModal";
import { TermsEditor } from "./TermsEditor";
import { VersionsModal } from "./VersionsModal";

export function Editor({
  initial,
  catalog,
  setCatalog,
  clients,
  setClients,
}: {
  initial: Doc;
  catalog: CatalogItem[];
  setCatalog: (fn: (rows: CatalogItem[]) => CatalogItem[]) => void;
  clients: Client[];
  setClients: (fn: (rows: Client[]) => Client[]) => void;
}) {
  const { workspace, can } = useWorkspace();
  const showPremium = usePremium();
  const free = !can.save;
  const [doc, setDoc] = useState(initial);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [sharing, setSharing] = useState(false);
  const [history, setHistory] = useState(false);
  const [confirm, confirmDialog] = useConfirm();
  const [qrCode, setQrCode] = useState<{ slug: string; url: string } | null>(null);
  const { data, brand } = doc;
  const isQuote = doc.kind === "quote";

  const content = useMemo(() => ({ data: doc.data, brand: doc.brand }), [doc.data, doc.brand]);
  const saveState = useAutosave(
    content,
    useCallback(
      async (patch: typeof content) => {
        if (!free) await updateDocument(doc.id, patch);
      },
      [doc.id, free],
    ),
  );

  const router = useRouter();
  const unsaved = free && doc !== initial;

  async function leave(e: MouseEvent) {
    if (!unsaved) return;
    e.preventDefault();
    const ok = await confirm({
      title: "Leave without downloading?",
      body: "The free plan doesn’t save documents. Download the PDF first if you need it.",
      action: "Leave",
      destructive: true,
    });
    if (ok) router.push("/app");
  }
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  const slug = doc.share_slug;
  const qr = slug && qrCode?.slug === slug ? qrCode.url : undefined;
  useEffect(() => {
    if (!slug) return;
    QRCode.toDataURL(shareUrl(slug), { margin: 0, width: 192, color: { dark: "#18202f" } }).then((url) =>
      setQrCode({ slug, url }),
    );
  }, [slug]);

  const set = (patch: Partial<DocData>) => setDoc((d) => ({ ...d, data: { ...d.data, ...patch } }));
  const setBrand = (patch: Partial<Doc["brand"]>) => setDoc((d) => ({ ...d, brand: { ...d.brand, ...patch } }));
  const totals = computeTotals(data);

  function download() {
    const previous = window.document.title;
    window.document.title = [doc.number.replaceAll("/", "-"), data.client.name].filter(Boolean).join(" ");
    window.print();
    window.document.title = previous;
  }

  async function changeStatus(status: DocStatus) {
    const previous = doc.status;
    setDoc((d) => ({ ...d, status }));
    try {
      await updateDocument(doc.id, { status });
    } catch (e) {
      setDoc((d) => ({ ...d, status: previous }));
      toast.error(e instanceof Error ? e.message : "Could not change the status.");
    }
  }

  async function share() {
    try {
      const next = await ensureShareSlug(doc);
      setDoc((d) => ({ ...d, share_slug: next.share_slug, status: next.status }));
      setSharing(true);
    } catch (e) {
      toast.error(friendlyError(e, "Could not create the link."));
    }
  }

  async function revise() {
    const ok = await confirm({
      title: `Start revision ${doc.rev + 1}?`,
      body: `A copy of ${doc.number} is kept under Revisions. The share link will show the new revision.`,
      action: "Start revision",
    });
    if (!ok) return;
    try {
      await updateDocument(doc.id, { data: doc.data, brand: doc.brand });
      const next = await issueRevision(workspace, doc);
      setDoc((d) => ({
        ...d,
        rev: next.rev,
        number: next.number,
        status: next.status,
        accepted_at: null,
        accepted_name: null,
      }));
      toast.success(`Now editing ${next.number}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not start a revision.");
    }
  }

  async function saveLineToCatalog(line: DocData["lines"][number]) {
    try {
      const item = await saveItem({
        workspace_id: workspace.id,
        name: line.name.trim(),
        spec: line.spec,
        make: line.make,
        unit: line.unit,
        rate: line.rate,
        hsn: line.hsn,
      });
      setCatalog((rows) => [...rows, item].sort((a, b) => a.name.localeCompare(b.name)));
      toast.success(`Saved “${item.name}” to items`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the item.");
    }
  }

  async function saveCurrentClient() {
    try {
      const saved = await saveClient({ ...data.client, name: data.client.name.trim(), workspace_id: workspace.id });
      setClients((rows) => [...rows, saved].sort((a, b) => a.name.localeCompare(b.name)));
      toast.success(`Saved ${saved.name} to clients`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the client.");
    }
  }

  const statuses: { value: DocStatus; label: string }[] = isQuote
    ? [
        { value: "draft", label: "Draft" },
        { value: "sent", label: "Sent" },
        { value: "accepted", label: "Accepted" },
      ]
    : [
        { value: "draft", label: "Draft" },
        { value: "sent", label: "Sent" },
        { value: "paid", label: "Paid" },
      ];

  return (
    <div className="flex h-dvh flex-col print:block print:h-auto">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-3 sm:px-4 print:hidden">
        <Link
          href="/app"
          aria-label="Back to documents"
          onClick={leave}
          className="rounded-lg p-2 text-ink-2 hover:bg-line-soft hover:text-ink"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {docTitle(doc.kind)} {doc.number}
          </p>
          {free ? (
            <p className="flex items-center gap-1 text-xs text-ink-3">
              <CloudOff size={12} /> Not saved on the free plan. Download before you leave.
            </p>
          ) : (
            <SaveIndicator state={saveState} />
          )}
        </div>
        {free ? (
          <Button size="sm" variant="ghost" icon={<Crown size={16} />} onClick={showPremium}>
            <span className="hidden sm:inline">Get Premium</span>
          </Button>
        ) : (
          <>
            <Select
              aria-label="Status"
              value={doc.status}
              onChange={(e) => changeStatus(e.target.value as DocStatus)}
              className="h-9 w-28! sm:w-32!"
            >
              {statuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
            <Button
              variant="ghost"
              size="sm"
              icon={<History size={16} />}
              onClick={() => setHistory(true)}
              className="hidden md:inline-flex"
            >
              Revisions
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<GitBranch size={16} />}
              onClick={revise}
              className="hidden md:inline-flex"
            >
              New revision
            </Button>
            <Button size="sm" icon={<Link2 size={16} />} onClick={share}>
              <span className="hidden sm:inline">Share</span>
            </Button>
          </>
        )}
        <Button size="sm" variant="primary" icon={<Download size={16} />} onClick={download}>
          <span className="hidden sm:inline">Download PDF</span>
        </Button>
      </header>

      <div className="flex shrink-0 border-b border-line bg-panel p-2 lg:hidden print:hidden">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "edit", label: "Edit" },
            { value: "preview", label: "Preview" },
          ]}
        />
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(440px,540px)_1fr] print:block">
        <div
          className={cx(
            "min-h-0 overflow-y-auto bg-canvas p-3 sm:p-5 print:hidden",
            view === "preview" && "hidden lg:block",
          )}
        >
          <div className="mx-auto grid max-w-xl gap-3 pb-16">
            {free && (
              <Panel title="Your letterhead" summary={brand.name || "Your company name, logo and address"}>
                <div className="grid gap-6">
                  <BrandIdentityFields brand={brand} set={setBrand} local />
                  <BrandContactFields brand={brand} set={setBrand} />
                  <BrandSignFields brand={brand} set={setBrand} local />
                </div>
              </Panel>
            )}
            <Panel title={isQuote ? "Client" : "Bill to"} summary={data.client.name}>
              <ClientFields
                client={data.client}
                onChange={(client) => set({ client })}
                saved={clients}
                onSave={free ? undefined : saveCurrentClient}
              />
            </Panel>

            <Panel title="Details" summary={data.subject}>
              <div className="grid gap-4">
                {free && (
                  <Field label={isQuote ? "Quotation number" : "Invoice number"}>
                    {(id) => (
                      <Input
                        id={id}
                        value={doc.number}
                        onChange={(e) => setDoc((d) => ({ ...d, number: e.target.value }))}
                      />
                    )}
                  </Field>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Date">
                    {(id) => (
                      <Input id={id} type="date" value={data.date} onChange={(e) => set({ date: e.target.value })} />
                    )}
                  </Field>
                  {isQuote ? (
                    <Field label="Valid until">
                      {(id) => (
                        <Input
                          id={id}
                          type="date"
                          value={data.validUntil}
                          onChange={(e) => set({ validUntil: e.target.value })}
                        />
                      )}
                    </Field>
                  ) : (
                    <Field label="Due date">
                      {(id) => (
                        <Input
                          id={id}
                          type="date"
                          value={data.dueDate}
                          onChange={(e) => set({ dueDate: e.target.value })}
                        />
                      )}
                    </Field>
                  )}
                </div>
                <Field label="Subject">
                  {(id) => (
                    <Textarea
                      id={id}
                      rows={2}
                      value={data.subject}
                      onChange={(e) => set({ subject: e.target.value })}
                      placeholder="Supply of 400A distribution panel for your workshop"
                    />
                  )}
                </Field>
              </div>
            </Panel>

            <Panel
              title="Items"
              summary={data.pricing === "none" ? `${data.lines.length} lines` : `₹${formatMoney(totals.total)}`}
            >
              <div className="grid gap-4">
                <Segmented<PricingMode>
                  label="Pricing"
                  value={data.pricing}
                  onChange={(pricing) => set({ pricing })}
                  options={[
                    { value: "itemized", label: "Price each line" },
                    { value: "lumpsum", label: "One total" },
                    { value: "none", label: "No prices" },
                  ]}
                />
                <LineItems
                  lines={data.lines}
                  onChange={(lines) => set({ lines })}
                  catalog={catalog}
                  priced={data.pricing === "itemized"}
                  onSaveToCatalog={free ? undefined : saveLineToCatalog}
                />
                {data.pricing !== "none" && (
                  <div className="grid gap-4 rounded-xl bg-canvas p-4">
                    {data.pricing === "lumpsum" && (
                      <Field label="Total amount (₹)">
                        {(id) => (
                          <Input
                            id={id}
                            type="number"
                            min={0}
                            step="0.01"
                            value={data.lumpsum || ""}
                            onChange={(e) => set({ lumpsum: Number(e.target.value) })}
                            className="tabular-nums"
                          />
                        )}
                      </Field>
                    )}
                    <div className="grid grid-cols-[1fr_90px] gap-3">
                      <Field label="GST">
                        {(id) => (
                          <Select
                            id={id}
                            value={data.taxMode}
                            onChange={(e) => set({ taxMode: e.target.value as TaxMode })}
                          >
                            <option value="intra">CGST + SGST, same state</option>
                            <option value="inter">IGST, other state</option>
                            <option value="note">Mention as extra</option>
                            <option value="none">No GST</option>
                          </Select>
                        )}
                      </Field>
                      <Field label="Rate %">
                        {(id) => (
                          <Input
                            id={id}
                            type="number"
                            min={0}
                            max={100}
                            step="0.01"
                            value={data.taxRate}
                            disabled={data.taxMode === "none"}
                            onChange={(e) => set({ taxRate: Number(e.target.value) })}
                          />
                        )}
                      </Field>
                    </div>
                    <dl className="grid gap-1 border-t border-line pt-3 text-sm">
                      <div className="flex justify-between text-ink-2">
                        <dt>Subtotal</dt>
                        <dd className="tabular-nums">₹{formatMoney(totals.subtotal)}</dd>
                      </div>
                      {totals.taxes.map((t) => (
                        <div key={t.label} className="flex justify-between text-ink-2">
                          <dt>{t.label}</dt>
                          <dd className="tabular-nums">₹{formatMoney(t.amount)}</dd>
                        </div>
                      ))}
                      <div className="flex justify-between font-semibold">
                        <dt>Total</dt>
                        <dd className="tabular-nums">₹{formatMoney(totals.total)}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>
            </Panel>

            <Panel
              key={`bom-${data.annexure.enabled}`}
              title="Bill of materials"
              summary={data.annexure.enabled ? `${data.annexure.lines.length} lines on a separate page` : "Off"}
              defaultOpen={data.annexure.enabled}
              aside={
                <Switch
                  label="Include bill of materials"
                  hideLabel
                  checked={data.annexure.enabled}
                  onChange={(enabled) =>
                    set({
                      annexure: {
                        ...data.annexure,
                        enabled,
                        lines: data.annexure.lines.length ? data.annexure.lines : [emptyLine()],
                      },
                    })
                  }
                />
              }
            >
              {data.annexure.enabled ? (
                <div className="grid gap-4">
                  <Field label="Page title">
                    {(id) => (
                      <Input
                        id={id}
                        value={data.annexure.title}
                        onChange={(e) => set({ annexure: { ...data.annexure, title: e.target.value } })}
                      />
                    )}
                  </Field>
                  <LineItems
                    lines={data.annexure.lines}
                    onChange={(lines) => set({ annexure: { ...data.annexure, lines } })}
                    catalog={catalog}
                    priced={false}
                    onSaveToCatalog={free ? undefined : saveLineToCatalog}
                    addLabel="Add material"
                  />
                </div>
              ) : (
                <p className="text-sm text-ink-2">
                  Attach a list of components with make and quantity on its own page, without prices.
                </p>
              )}
            </Panel>

            <Panel
              title="Letter"
              summary={data.letter.enabled ? data.letter.salutation : "Off"}
              defaultOpen={false}
              aside={
                <Switch
                  label="Write as a letter"
                  hideLabel
                  checked={data.letter.enabled}
                  onChange={(enabled) => set({ letter: { ...data.letter, enabled } })}
                />
              }
            >
              <div className="grid gap-4">
                <Field label="Salutation">
                  {(id) => (
                    <Input
                      id={id}
                      value={data.letter.salutation}
                      onChange={(e) => set({ letter: { ...data.letter, salutation: e.target.value } })}
                    />
                  )}
                </Field>
                <Field label="Opening">
                  {(id) => (
                    <Textarea
                      id={id}
                      rows={2}
                      value={data.letter.intro}
                      onChange={(e) => set({ letter: { ...data.letter, intro: e.target.value } })}
                    />
                  )}
                </Field>
                <Field label="Closing">
                  {(id) => (
                    <Textarea
                      id={id}
                      rows={2}
                      value={data.letter.closing}
                      onChange={(e) => set({ letter: { ...data.letter, closing: e.target.value } })}
                    />
                  )}
                </Field>
                <Field label="Sign-off">
                  {(id) => (
                    <Input
                      id={id}
                      value={data.letter.signoff}
                      onChange={(e) => set({ letter: { ...data.letter, signoff: e.target.value } })}
                    />
                  )}
                </Field>
              </div>
            </Panel>

            <Panel title="Terms" summary={`${data.terms.length} terms`} defaultOpen={isQuote}>
              <TermsEditor
                terms={data.terms}
                onChange={(terms) => set({ terms })}
                library={workspace.settings.termLibrary}
              />
            </Panel>

            <Panel title="Notes and bank details" summary={data.notes ? "Has notes" : undefined} defaultOpen={!isQuote}>
              <div className="grid gap-4">
                <Field label="Notes">
                  {(id) => (
                    <Textarea id={id} rows={3} value={data.notes} onChange={(e) => set({ notes: e.target.value })} />
                  )}
                </Field>
                <Switch label="Show bank details" checked={data.showBank} onChange={(showBank) => set({ showBank })} />
                {data.showBank && !brand.bank && (
                  <p className="text-xs text-ink-3">
                    Add bank details in {free ? "Your letterhead" : "Letterhead and settings"} to show them here.
                  </p>
                )}
              </div>
            </Panel>

            <Panel title="Look" summary={LAYOUTS.find((l) => l.value === brand.layout)?.label} defaultOpen={false}>
              <div className="grid gap-5">
                <div className="flex flex-wrap gap-x-6 gap-y-4">
                  <div className="grid gap-1.5">
                    <span className="text-[13px] font-medium text-ink-2">Layout</span>
                    <Segmented
                      label="Layout"
                      value={brand.layout}
                      options={LAYOUTS}
                      onChange={(layout) => setBrand({ layout })}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <span className="text-[13px] font-medium text-ink-2">Typeface</span>
                    <Segmented
                      label="Typeface"
                      value={brand.font}
                      options={FONTS}
                      onChange={(font) => setBrand({ font })}
                    />
                  </div>
                </div>
                <AccentPicker value={brand.accent} onChange={(accent) => setBrand({ accent })} />
                {!free && (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-canvas p-3 text-sm">
                    <span className="text-ink-2">Changed your letterhead since this was made?</span>
                    <Button
                      size="sm"
                      icon={<RefreshCw size={14} />}
                      onClick={() => setDoc((d) => ({ ...d, brand: workspace.brand }))}
                    >
                      Use current
                    </Button>
                  </div>
                )}
              </div>
            </Panel>
          </div>
        </div>

        <div
          className={cx(
            "desk min-h-0 overflow-y-auto p-4 sm:p-8 lg:p-10 print:block print:overflow-visible print:p-0",
            view === "edit" && "hidden lg:block",
          )}
        >
          <FitSheet>
            <Document
              kind={doc.kind}
              number={doc.number}
              data={data}
              brand={brand}
              status={doc.status}
              acceptedName={doc.accepted_name}
              acceptedAt={doc.accepted_at}
              qr={qr}
            />
          </FitSheet>
        </div>
      </div>

      {!free && (
        <>
          <ShareModal
            doc={doc}
            open={sharing}
            onClose={() => setSharing(false)}
            onChange={(next) => setDoc((d) => ({ ...d, share_slug: next.share_slug }))}
          />
          <VersionsModal doc={doc} open={history} onClose={() => setHistory(false)} />
        </>
      )}
      {confirmDialog}
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const content = {
    idle: { icon: <PencilLine size={12} />, label: "All changes save automatically" },
    pending: { icon: <PencilLine size={12} />, label: "Editing…" },
    saving: { icon: <Loader2 size={12} className="animate-spin" />, label: "Saving…" },
    saved: { icon: <Check size={12} />, label: "Saved" },
    error: { icon: <CloudOff size={12} />, label: "Not saved. Check your connection." },
  }[state];
  return (
    <p
      className={cx("flex items-center gap-1 text-xs", state === "error" ? "text-danger" : "text-ink-3")}
      aria-live="polite"
    >
      {content.icon}
      {content.label}
    </p>
  );
}
