"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { listVersions } from "@/lib/data";
import type { Doc, DocVersion } from "@/lib/types";
import { Document } from "../doc/Document";
import { formatDate } from "@/lib/format";
import { FitSheet } from "../doc/FitSheet";
import { TRIAL_WATERMARK } from "../TrialLock";
import { Button, Modal } from "../ui";
import { useWorkspace } from "../workspace";

export function VersionsModal({ doc, open, onClose }: { doc: Doc; open: boolean; onClose: () => void }) {
  const [versions, setVersions] = useState<DocVersion[] | null>(null);
  const [viewing, setViewing] = useState<DocVersion | null>(null);
  const { can } = useWorkspace();

  useEffect(() => {
    if (!open) return;
    listVersions(doc.id)
      .then(setVersions)
      .catch((e) => toast.error(e.message));
  }, [open, doc.id, doc.rev]);

  return (
    <Modal
      open={open}
      onClose={() => {
        setViewing(null);
        onClose();
      }}
      title={viewing ? viewing.number : "Earlier revisions"}
      wide
    >
      {viewing ? (
        <div className="grid gap-4">
          <Button
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={15} />}
            onClick={() => setViewing(null)}
            className="justify-self-start"
          >
            All revisions
          </Button>
          <FitSheet className="desk max-h-[65vh] overflow-auto rounded-xl p-4">
            <Document
              kind={doc.kind}
              number={viewing.number}
              data={viewing.data}
              brand={viewing.brand}
              watermark={can.export ? undefined : TRIAL_WATERMARK}
            />
          </FitSheet>
        </div>
      ) : versions === null ? (
        <div className="h-24 animate-pulse rounded-xl bg-canvas" />
      ) : versions.length === 0 ? (
        <p className="text-sm text-ink-2">
          No earlier revisions. Use “New revision” when you change a document you already sent, and the previous copy is
          kept here.
        </p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {versions.map((v) => (
            <li key={v.id}>
              <button
                onClick={() => setViewing(v)}
                className="flex w-full items-center justify-between py-3 text-left hover:text-blueprint"
              >
                <span className="font-medium">{v.number}</span>
                <span className="text-sm text-ink-3">Saved {formatDate(v.created_at)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
