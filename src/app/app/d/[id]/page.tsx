"use client";

import { Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Editor } from "@/components/editor/Editor";
import { useWorkspace } from "@/components/workspace";
import { getDocument, listClients, listItems } from "@/lib/data";
import type { CatalogItem, Client, Doc } from "@/lib/types";

export default function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { workspace } = useWorkspace();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    getDocument(id)
      .then(setDoc)
      .catch(() => {
        toast.error("That document doesn’t exist or isn’t yours.");
        router.replace("/app");
      });
  }, [id, router]);

  useEffect(() => {
    listItems(workspace.id)
      .then(setCatalog)
      .catch(() => {});
    listClients(workspace.id)
      .then(setClients)
      .catch(() => {});
  }, [workspace.id]);

  if (!doc) {
    return (
      <div className="grid h-dvh place-items-center">
        <Loader2 className="animate-spin text-ink-3" />
      </div>
    );
  }

  return (
    <Editor
      key={doc.id}
      initial={doc}
      catalog={catalog}
      setCatalog={setCatalog}
      clients={clients}
      setClients={setClients}
    />
  );
}
