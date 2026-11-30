"use client";

import { Copy, Crown, FilePlus2, FileText, MoreHorizontal, Receipt, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { formatDate } from "@/lib/format";
import { usePremium } from "@/components/Premium";
import { StatusBadge } from "@/components/StatusBadge";
import { Button, Empty, Input, PageHeader, Segmented, cx, useConfirm } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import { createDocument, deleteDocument, listDocuments } from "@/lib/data";
import { computeTotals, formatMoney } from "@/lib/money";
import { friendlyError } from "@/lib/errors";
import { matchesQuery, summarize } from "@/lib/summary";
import type { DocSummary, DocKind } from "@/lib/types";

type Filter = "all" | DocKind;

export default function HomePage() {
  const { can } = useWorkspace();
  return can.save ? <DocumentsPage /> : <FreeStart />;
}

function FreeStart() {
  const showPremium = usePremium();
  return (
    <>
      <PageHeader
        title="Make a quotation or invoice"
        body="Fill it in, check the preview and download the PDF. The free plan doesn’t save anything, so download before you leave."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <StartCard
          href="/app/new/quote"
          icon={<FilePlus2 size={20} />}
          title="New quotation"
          body="Letter or plain format, itemised or one total, with an optional bill of materials."
        />
        <StartCard
          href="/app/new/invoice"
          icon={<Receipt size={20} />}
          title="New invoice"
          body="GST tax invoice with CGST and SGST or IGST, due date and bank details."
        />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-(--radius-panel) border border-line bg-panel p-5">
        <div>
          <p className="flex items-center gap-1.5 font-semibold">
            <Crown size={16} className="text-blueprint" /> Tired of typing the same things?
          </p>
          <p className="mt-1 max-w-xl text-sm text-ink-2">
            Premium saves your letterhead, clients, items and every document, with numbering, revisions and share links.
          </p>
        </div>
        <Button onClick={showPremium}>See Premium</Button>
      </div>
    </>
  );
}

function StartCard({ href, icon, title, body }: { href: string; icon: ReactNode; title: string; body: string }) {
  return (
    <Link
      href={href}
      className="group rounded-(--radius-panel) border border-line bg-panel p-6 transition-colors hover:border-blueprint"
    >
      <span className="grid size-10 place-items-center rounded-lg bg-blueprint-wash text-blueprint">{icon}</span>
      <span className="mt-4 block text-lg font-semibold group-hover:text-blueprint">{title}</span>
      <span className="mt-1 block text-sm leading-relaxed text-ink-2">{body}</span>
    </Link>
  );
}

function DocumentsPage() {
  const { workspace } = useWorkspace();
  const router = useRouter();
  const [loaded, setLoaded] = useState<{ workspaceId: string; rows: DocSummary[] } | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState<DocKind | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  const docs = loaded?.workspaceId === workspace.id ? loaded.rows : null;
  const setDocs = (update: (rows: DocSummary[]) => DocSummary[]) =>
    setLoaded((l) => (l ? { ...l, rows: update(l.rows) } : l));

  useEffect(() => {
    let active = true;
    listDocuments(workspace.id)
      .then((rows) => active && setLoaded({ workspaceId: workspace.id, rows }))
      .catch((e) => toast.error(e.message));
    return () => {
      active = false;
    };
  }, [workspace.id]);

  const visible = useMemo(
    () => (docs ?? []).filter((d) => (filter === "all" || d.kind === filter) && matchesQuery(d, query)),
    [docs, filter, query],
  );
  const summary = useMemo(() => summarize(docs ?? []), [docs]);

  async function create(kind: DocKind, from?: DocSummary) {
    setCreating(kind);
    try {
      const doc = await createDocument(workspace, kind, from);
      router.push(`/app/d/${doc.id}`);
    } catch (e) {
      toast.error(friendlyError(e, "Could not create the document."));
      setCreating(null);
    }
  }

  async function remove(doc: DocSummary) {
    const ok = await confirm({
      title: `Delete ${doc.number}?`,
      body: "The document, its revisions and its share link are removed for good.",
      action: "Delete",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteDocument(doc.id);
      setDocs((rows) => rows.filter((r) => r.id !== doc.id));
      toast.success(`Deleted ${doc.number}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete.");
    }
  }

  return (
    <>
      <PageHeader
        title="Documents"
        body={
          docs && docs.length > 0
            ? [
                summary.openQuotes > 0 &&
                  `${summary.openQuotes} ${summary.openQuotes === 1 ? "quotation" : "quotations"} awaiting a reply, worth ₹${formatMoney(summary.openQuoteValue)}.`,
                summary.unpaidInvoices > 0 &&
                  `${summary.unpaidInvoices} unpaid ${summary.unpaidInvoices === 1 ? "invoice" : "invoices"}, ₹${formatMoney(summary.unpaidValue)} due.`,
              ]
                .filter(Boolean)
                .join(" ") || "Everything is up to date."
            : undefined
        }
        actions={
          <>
            <Button icon={<Receipt size={16} />} onClick={() => create("invoice")} disabled={creating !== null}>
              {creating === "invoice" ? "Creating…" : "New invoice"}
            </Button>
            <Button
              variant="primary"
              icon={<FilePlus2 size={16} />}
              onClick={() => create("quote")}
              disabled={creating !== null}
            >
              {creating === "quote" ? "Creating…" : "New quotation"}
            </Button>
          </>
        }
      />

      {docs === null ? (
        <div className="grid gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-panel" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <Empty
          icon={<FileText size={22} />}
          title="Your first quotation takes a minute"
          body="Your letterhead is ready. Add a client and a few items, then download a PDF or send a link."
          action={
            <Button
              variant="primary"
              icon={<FilePlus2 size={16} />}
              onClick={() => create("quote")}
              disabled={creating !== null}
            >
              New quotation
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Segmented<Filter>
              label="Filter documents"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "quote", label: "Quotations" },
                { value: "invoice", label: "Invoices" },
              ]}
            />
            <div className="relative w-full sm:w-72">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search number, client or subject"
                aria-label="Search documents"
                className="pl-9"
              />
            </div>
          </div>

          <div className="rounded-(--radius-panel) border border-line bg-panel">
            {visible.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-ink-2">Nothing matches “{query}”.</p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {visible.map((d) => (
                  <DocRow
                    key={d.id}
                    doc={d}
                    onDuplicate={() => create(d.kind, d)}
                    onInvoice={() => create("invoice", d)}
                    onDelete={() => remove(d)}
                  />
                ))}
              </ul>
            )}
          </div>
        </>
      )}
      {confirmDialog}
    </>
  );
}

function DocRow({
  doc,
  onDuplicate,
  onInvoice,
  onDelete,
}: {
  doc: DocSummary;
  onDuplicate: () => void;
  onInvoice: () => void;
  onDelete: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const total = computeTotals(doc.data).total;

  return (
    <li className="group relative grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3.5 transition-colors first:rounded-t-(--radius-panel) last:rounded-b-(--radius-panel) hover:bg-canvas sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_120px_100px_40px] sm:px-5">
      <Link href={`/app/d/${doc.id}`} className="min-w-0 after:absolute after:inset-0">
        <span className="flex items-center gap-2">
          <span className={cx("size-2 shrink-0 rounded-full", doc.kind === "quote" ? "bg-blueprint" : "bg-brass")} />
          <span className="truncate text-sm font-semibold">{doc.data.client.name || "Untitled client"}</span>
        </span>
        <span className="mt-0.5 block truncate pl-4 text-xs text-ink-3">
          {doc.number} {doc.data.subject && `· ${doc.data.subject}`}
        </span>
      </Link>
      <span className="hidden truncate text-xs text-ink-3 sm:block">
        {doc.kind === "quote" ? "Quotation" : "Invoice"}, {formatDate(doc.data.date)}
        {doc.views > 0 && `, viewed ${doc.views}×`}
      </span>
      <span className="hidden text-right text-sm font-medium tabular-nums sm:block">
        {doc.data.pricing === "none" ? "—" : `₹${formatMoney(total)}`}
      </span>
      <span className="hidden sm:block">
        <StatusBadge status={doc.status} />
      </span>
      <div className="relative z-10">
        <button
          onClick={() => setMenu(!menu)}
          onBlur={(e) => !e.currentTarget.parentElement?.contains(e.relatedTarget) && setMenu(false)}
          aria-label={`Actions for ${doc.number}`}
          aria-expanded={menu}
          className="rounded-md p-1.5 text-ink-3 hover:bg-line-soft hover:text-ink"
        >
          <MoreHorizontal size={18} />
        </button>
        {menu && (
          <div className="absolute top-full right-0 z-20 mt-1 w-48 rounded-xl border border-line bg-panel p-1.5 shadow-(--shadow-pop)">
            <MenuItem
              icon={<Copy size={15} />}
              onClick={() => {
                setMenu(false);
                onDuplicate();
              }}
            >
              Duplicate
            </MenuItem>
            {doc.kind === "quote" && (
              <MenuItem
                icon={<Receipt size={15} />}
                onClick={() => {
                  setMenu(false);
                  onInvoice();
                }}
              >
                Make invoice
              </MenuItem>
            )}
            <MenuItem
              icon={<Trash2 size={15} />}
              onClick={() => {
                setMenu(false);
                onDelete();
              }}
              danger
            >
              Delete
            </MenuItem>
          </div>
        )}
      </div>
    </li>
  );
}

function MenuItem({
  icon,
  onClick,
  children,
  danger,
}: {
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm",
        danger ? "text-danger hover:bg-danger-wash" : "text-ink-2 hover:bg-line-soft hover:text-ink",
      )}
    >
      {icon}
      {children}
    </button>
  );
}
