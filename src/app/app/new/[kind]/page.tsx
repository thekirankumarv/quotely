"use client";

import { notFound, useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Editor } from "@/components/editor/Editor";
import { useWorkspace } from "@/components/workspace";
import { scratchDocument } from "@/lib/defaults";
import type { DocKind } from "@/lib/types";

const KINDS: DocKind[] = ["quote", "invoice"];

export default function NewDocumentPage() {
  const { kind } = useParams<{ kind: string }>();
  const { can } = useWorkspace();
  const router = useRouter();

  useEffect(() => {
    if (can.save) router.replace("/app");
  }, [can.save, router]);

  if (!KINDS.includes(kind as DocKind)) notFound();
  if (can.save) return null;
  return <ScratchEditor key={kind} kind={kind as DocKind} />;
}

function ScratchEditor({ kind }: { kind: DocKind }) {
  const { workspace } = useWorkspace();
  const [doc] = useState(() => scratchDocument(kind, workspace.settings));
  return <Editor initial={doc} catalog={[]} setCatalog={() => {}} clients={[]} setClients={() => {}} />;
}
