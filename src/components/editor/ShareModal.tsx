"use client";

import { Check, Copy, Link2Off, Mail, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { revokeShareSlug } from "@/lib/data";
import { computeTotals, formatMoney } from "@/lib/money";
import type { Doc } from "@/lib/types";
import { docTitle, formatDate } from "@/lib/format";
import { Button, Modal, useConfirm } from "../ui";

export function shareUrl(slug: string) {
  return `${window.location.origin}/s/${slug}`;
}

export function shareMessage(doc: Doc, url: string) {
  const total = computeTotals(doc.data).total;
  const amount = doc.data.pricing === "none" ? "" : ` for ₹${formatMoney(total)}`;
  return `${docTitle(doc.kind)} ${doc.number} from ${doc.brand.name}${amount}: ${url}`;
}

export function ShareModal({
  doc,
  open,
  onClose,
  onChange,
}: {
  doc: Doc;
  open: boolean;
  onClose: () => void;
  onChange: (doc: Doc) => void;
}) {
  const [copied, setCopied] = useState(false);
  const [confirm, confirmDialog] = useConfirm();
  const url = doc.share_slug ? shareUrl(doc.share_slug) : "";
  const message = url ? shareMessage(doc, url) : "";

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function revoke() {
    const ok = await confirm({
      title: "Turn off this link?",
      body: "Anyone who has it will no longer be able to open the document. You can create a new link later.",
      action: "Turn off link",
      destructive: true,
    });
    if (!ok) return;
    try {
      onChange(await revokeShareSlug(doc.id));
      onClose();
      toast.success("Link turned off");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not turn off the link.");
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Share">
      {url && (
        <div className="grid gap-5">
          <p className="text-sm text-ink-2">
            Anyone with this link can view and download {doc.number}. It always shows the latest revision.
          </p>
          <div className="flex gap-2">
            <input
              readOnly
              value={url}
              onFocus={(e) => e.target.select()}
              aria-label="Share link"
              className="h-10 min-w-0 flex-1 rounded-(--radius-control) border border-line bg-canvas px-3 text-sm"
            />
            <Button variant="primary" onClick={copy} icon={copied ? <Check size={16} /> : <Copy size={16} />}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-(--radius-control) border border-line text-sm font-medium hover:border-ink-3"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a
              href={`mailto:${doc.data.client.email}?subject=${encodeURIComponent(`${docTitle(doc.kind)} ${doc.number}`)}&body=${encodeURIComponent(message)}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-(--radius-control) border border-line text-sm font-medium hover:border-ink-3"
            >
              <Mail size={16} /> Email
            </a>
          </div>
          <div className="flex items-center justify-between border-t border-line-soft pt-4 text-xs text-ink-3">
            <span>
              {doc.views > 0
                ? `Opened ${doc.views} ${doc.views === 1 ? "time" : "times"}, last on ${formatDate(doc.last_viewed_at ?? "")}`
                : "Not opened yet"}
            </span>
            <button onClick={revoke} className="inline-flex items-center gap-1 font-medium text-danger hover:underline">
              <Link2Off size={13} /> Turn off link
            </button>
          </div>
        </div>
      )}
      {confirmDialog}
    </Modal>
  );
}
