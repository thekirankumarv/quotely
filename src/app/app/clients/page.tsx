"use client";

import { Plus, Search, Trash2, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button, Empty, Field, Input, Modal, PageHeader, Textarea, useConfirm } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import { deleteClient, listClients, saveClient } from "@/lib/data";
import { emptyParty } from "@/lib/defaults";
import type { Client, Party } from "@/lib/types";

type Draft = Party & { id?: string };

export default function ClientsPage() {
  const { workspace } = useWorkspace();
  const [clients, setClients] = useState<Client[] | null>(null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    listClients(workspace.id)
      .then(setClients)
      .catch((e) => toast.error(e.message));
  }, [workspace.id]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (clients ?? []).filter((c) => !q || `${c.name} ${c.attn} ${c.address} ${c.gstin}`.toLowerCase().includes(q));
  }, [clients, query]);

  async function remove(client: Client) {
    const ok = await confirm({
      title: `Delete ${client.name}?`,
      body: "Documents already made for them stay as they are.",
      action: "Delete",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteClient(client.id);
      setClients((rows) => rows?.filter((r) => r.id !== client.id) ?? null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete.");
    }
  }

  return (
    <>
      <PageHeader
        title="Clients"
        body="Saved companies and contacts. Choose one on a document and the address fills in."
        actions={
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setDraft(emptyParty())}>
            Add client
          </Button>
        }
      />

      {clients === null ? (
        <div className="h-48 animate-pulse rounded-(--radius-panel) bg-panel" />
      ) : clients.length === 0 ? (
        <Empty
          icon={<Users size={22} />}
          title="No clients yet"
          body="Clients you save here, or from inside a document, appear in the picker every time."
          action={
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => setDraft(emptyParty())}>
              Add client
            </Button>
          }
        />
      ) : (
        <>
          <div className="relative mb-4 w-full sm:w-80">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clients"
              aria-label="Search clients"
              className="pl-9"
            />
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((c) => (
              <li
                key={c.id}
                className="group relative rounded-(--radius-panel) border border-line bg-panel p-5 transition-colors hover:border-ink-3"
              >
                <button
                  onClick={() => setDraft({ ...c })}
                  className="block w-full text-left after:absolute after:inset-0"
                >
                  <span className="block font-semibold">{c.name}</span>
                  {c.attn && <span className="mt-0.5 block text-sm text-ink-2">Attn. {c.attn}</span>}
                  {c.address && (
                    <span className="mt-3 line-clamp-2 block text-xs whitespace-pre-line text-ink-3">{c.address}</span>
                  )}
                  {c.gstin && <span className="mt-2 block text-xs text-ink-3">GSTIN {c.gstin}</span>}
                </button>
                <button
                  onClick={() => remove(c)}
                  aria-label={`Delete ${c.name}`}
                  className="absolute top-3 right-3 z-10 rounded-md p-1.5 text-ink-3 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-danger-wash hover:text-danger focus-visible:opacity-100"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <ClientModal
        draft={draft}
        onClose={() => setDraft(null)}
        onSaved={(saved) => {
          setClients((rows) => {
            const others = rows?.filter((r) => r.id !== saved.id) ?? [];
            return [...others, saved].sort((a, b) => a.name.localeCompare(b.name));
          });
          setDraft(null);
        }}
      />
      {confirmDialog}
    </>
  );
}

function ClientModal({
  draft,
  onClose,
  onSaved,
}: {
  draft: Draft | null;
  onClose: () => void;
  onSaved: (c: Client) => void;
}) {
  return (
    <Modal open={draft !== null} onClose={onClose} title={draft?.id ? "Edit client" : "Add client"} wide>
      {draft && <ClientForm draft={draft} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}

function ClientForm({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: (c: Client) => void }) {
  const { workspace } = useWorkspace();
  const [value, setValue] = useState<Draft>(draft);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<Draft>) => setValue((v) => ({ ...v, ...patch }));

  async function submit() {
    setSaving(true);
    try {
      const saved = await saveClient({ ...value, name: value.name.trim(), workspace_id: workspace.id });
      toast.success(value.id ? "Client updated" : "Client added");
      onSaved(saved);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company">
          {(id) => <Input id={id} required value={value.name} onChange={(e) => set({ name: e.target.value })} />}
        </Field>
        <Field label="Contact person">
          {(id) => (
            <Input
              id={id}
              value={value.attn}
              onChange={(e) => set({ attn: e.target.value })}
              placeholder="Mr. Arvind Rao"
            />
          )}
        </Field>
      </div>
      <Field label="Address">
        {(id) => <Textarea id={id} rows={2} value={value.address} onChange={(e) => set({ address: e.target.value })} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="GSTIN">
          {(id) => (
            <Input
              id={id}
              maxLength={15}
              value={value.gstin}
              onChange={(e) => set({ gstin: e.target.value.toUpperCase() })}
            />
          )}
        </Field>
        <Field label="Phone">
          {(id) => <Input id={id} value={value.phone} onChange={(e) => set({ phone: e.target.value })} />}
        </Field>
        <Field label="Email">
          {(id) => <Input id={id} type="email" value={value.email} onChange={(e) => set({ email: e.target.value })} />}
        </Field>
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving || !value.name.trim()}>
          {saving ? "Saving…" : "Save client"}
        </Button>
      </div>
    </form>
  );
}
