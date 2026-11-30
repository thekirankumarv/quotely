"use client";

import { GripVertical, Plus, X } from "lucide-react";
import { uid } from "@/lib/defaults";
import type { Term } from "@/lib/types";
import { Button, Input, Textarea } from "../ui";
import { SortableList } from "./Sortable";

export function TermsEditor({
  terms,
  onChange,
  library = [],
}: {
  terms: Term[];
  onChange: (terms: Term[]) => void;
  library?: Term[];
}) {
  const used = new Set(terms.map((t) => t.label.trim().toLowerCase()));
  const suggestions = library.filter((t) => !used.has(t.label.trim().toLowerCase()));
  const update = (id: string, patch: Partial<Term>) =>
    onChange(terms.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  return (
    <div className="grid gap-3">
      <SortableList
        items={terms}
        onReorder={onChange}
        render={(t, handle) => (
          <div className="grid grid-cols-[20px_120px_1fr_28px] items-start gap-2">
            <button
              type="button"
              {...handle}
              aria-label={`Reorder ${t.label || "term"}`}
              className="mt-2.5 cursor-grab text-ink-3 hover:text-ink active:cursor-grabbing"
            >
              <GripVertical size={16} />
            </button>
            <Input
              value={t.label}
              onChange={(e) => update(t.id, { label: e.target.value })}
              placeholder="Label"
              aria-label="Term label"
              className="font-medium"
            />
            <Textarea
              rows={1}
              value={t.value}
              onChange={(e) => update(t.id, { value: e.target.value })}
              placeholder="Detail"
              aria-label={`${t.label || "Term"} detail`}
              className="min-h-10"
            />
            <button
              type="button"
              onClick={() => onChange(terms.filter((x) => x.id !== t.id))}
              aria-label={`Remove ${t.label || "term"}`}
              className="mt-2 rounded-md p-1 text-ink-3 hover:bg-danger-wash hover:text-danger"
            >
              <X size={16} />
            </button>
          </div>
        )}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          icon={<Plus size={15} />}
          onClick={() => onChange([...terms, { id: uid(), label: "", value: "" }])}
        >
          Add term
        </Button>
        {suggestions.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange([...terms, { ...t, id: uid() }])}
            title={t.value}
            className="h-7 rounded-full border border-dashed border-line px-3 text-xs text-ink-2 transition-colors hover:border-blueprint hover:text-blueprint"
          >
            + {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
