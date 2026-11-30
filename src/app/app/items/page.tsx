"use client";

import { Package, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button, Empty, Field, Input, Modal, PageHeader, Textarea, useConfirm } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import { deleteItem, listItems, saveItem } from "@/lib/data";
import { formatMoney } from "@/lib/money";
import type { CatalogItem } from "@/lib/types";

type Draft = Pick<CatalogItem, "name" | "spec" | "make" | "unit" | "rate" | "hsn"> & { id?: string };

const blank = (): Draft => ({ name: "", spec: "", make: "", unit: "No.", rate: 0, hsn: "" });

export default function ItemsPage() {
  const { workspace } = useWorkspace();
  const [items, setItems] = useState<CatalogItem[] | null>(null);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirm, confirmDialog] = useConfirm();

  useEffect(() => {
    listItems(workspace.id)
      .then(setItems)
      .catch((e) => toast.error(e.message));
  }, [workspace.id]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((i) => !q || `${i.name} ${i.spec} ${i.make} ${i.hsn}`.toLowerCase().includes(q));
  }, [items, query]);

  async function remove(item: CatalogItem) {
    const ok = await confirm({
      title: `Delete ${item.name}?`,
      body: "It disappears from the item picker. Documents that already use it stay as they are.",
      action: "Delete",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteItem(item.id);
      setItems((rows) => rows?.filter((r) => r.id !== item.id) ?? null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete.");
    }
  }

  return (
    <>
      <PageHeader
        title="Items"
        body="Products and services you quote often. Pick them while writing a document instead of typing them again."
        actions={
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setDraft(blank())}>
            Add item
          </Button>
        }
      />

      {items === null ? (
        <div className="h-48 animate-pulse rounded-(--radius-panel) bg-panel" />
      ) : items.length === 0 ? (
        <Empty
          icon={<Package size={22} />}
          title="No items yet"
          body="Add the panels, parts and services you sell. Rates and makes fill in automatically on every quotation."
          action={
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => setDraft(blank())}>
              Add item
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
              placeholder="Search items"
              aria-label="Search items"
              className="pl-9"
            />
          </div>
          <div className="overflow-x-auto rounded-(--radius-panel) border border-line bg-panel">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-3">
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-3 py-3 font-medium">Make</th>
                  <th className="px-3 py-3 font-medium">HSN</th>
                  <th className="px-3 py-3 text-right font-medium">Rate</th>
                  <th className="w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className="cursor-pointer transition-colors hover:bg-canvas"
                    onClick={() => setDraft({ ...item })}
                  >
                    <td className="px-5 py-3">
                      <span className="block font-medium">{item.name}</span>
                      {item.spec && <span className="block max-w-md truncate text-xs text-ink-3">{item.spec}</span>}
                    </td>
                    <td className="px-3 py-3 text-ink-2">{item.make}</td>
                    <td className="px-3 py-3 text-ink-2">{item.hsn}</td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      ₹{formatMoney(item.rate)} <span className="text-ink-3">/ {item.unit}</span>
                    </td>
                    <td className="pr-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          remove(item);
                        }}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-md p-1.5 text-ink-3 hover:bg-danger-wash hover:text-danger"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ItemModal
        draft={draft}
        onClose={() => setDraft(null)}
        onSaved={(saved) => {
          setItems((rows) => {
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

function ItemModal({
  draft,
  onClose,
  onSaved,
}: {
  draft: Draft | null;
  onClose: () => void;
  onSaved: (item: CatalogItem) => void;
}) {
  return (
    <Modal open={draft !== null} onClose={onClose} title={draft?.id ? "Edit item" : "Add item"} wide>
      {draft && <ItemForm draft={draft} onClose={onClose} onSaved={onSaved} />}
    </Modal>
  );
}

function ItemForm({
  draft,
  onClose,
  onSaved,
}: {
  draft: Draft;
  onClose: () => void;
  onSaved: (item: CatalogItem) => void;
}) {
  const { workspace } = useWorkspace();
  const [value, setValue] = useState<Draft>(draft);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<Draft>) => setValue((v) => ({ ...v, ...patch }));

  async function submit() {
    setSaving(true);
    try {
      const saved = await saveItem({ ...value, name: value.name.trim(), workspace_id: workspace.id });
      toast.success(value.id ? "Item updated" : "Item added");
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
      <Field label="Name">
        {(id) => (
          <Input
            id={id}
            required
            value={value.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Main contactor 110A"
          />
        )}
      </Field>
      <Field label="Specification" hint="Optional second line, shown in grey under the name.">
        {(id) => <Textarea id={id} rows={2} value={value.spec} onChange={(e) => set({ spec: e.target.value })} />}
      </Field>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Field label="Make">
          {(id) => (
            <Input id={id} value={value.make} onChange={(e) => set({ make: e.target.value })} placeholder="Siemens" />
          )}
        </Field>
        <Field label="Unit">
          {(id) => <Input id={id} value={value.unit} onChange={(e) => set({ unit: e.target.value })} />}
        </Field>
        <Field label="Rate (₹)">
          {(id) => (
            <Input
              id={id}
              type="number"
              min={0}
              step="0.01"
              value={value.rate || ""}
              onChange={(e) => set({ rate: Number(e.target.value) || 0 })}
              className="tabular-nums"
            />
          )}
        </Field>
        <Field label="HSN / SAC">
          {(id) => <Input id={id} value={value.hsn} onChange={(e) => set({ hsn: e.target.value })} />}
        </Field>
      </div>
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={saving || !value.name.trim()}>
          {saving ? "Saving…" : "Save item"}
        </Button>
      </div>
    </form>
  );
}
