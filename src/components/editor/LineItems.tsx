"use client";

import { BookmarkPlus, GripVertical, Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { lineFromItem, searchCatalog } from "@/lib/catalog";
import { emptyLine } from "@/lib/defaults";
import { formatMoney, lineAmount } from "@/lib/money";
import type { CatalogItem, Line } from "@/lib/types";
import { Button, Input, Textarea, cx } from "../ui";
import { SortableList } from "./Sortable";

export function LineItems({
  lines,
  onChange,
  catalog,
  priced,
  onSaveToCatalog,
  addLabel = "Add line",
}: {
  lines: Line[];
  onChange: (lines: Line[]) => void;
  catalog: CatalogItem[];
  priced: boolean;
  onSaveToCatalog?: (line: Line) => void;
  addLabel?: string;
}) {
  const update = (id: string, patch: Partial<Line>) =>
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const catalogNames = new Set(catalog.map((c) => c.name.trim().toLowerCase()));

  return (
    <div className="grid gap-2.5">
      <SortableList
        items={lines}
        onReorder={onChange}
        render={(line, handle, index) => {
          const canSave = Boolean(
            onSaveToCatalog && line.name.trim() && !catalogNames.has(line.name.trim().toLowerCase()),
          );
          return (
            <div className="rounded-xl border border-line bg-canvas/60 p-3 transition-colors focus-within:border-blueprint/50 focus-within:bg-panel">
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  {...handle}
                  aria-label={`Reorder line ${index + 1}`}
                  className="mt-2.5 cursor-grab text-ink-3 hover:text-ink active:cursor-grabbing"
                >
                  <GripVertical size={16} />
                </button>
                <div className="grid min-w-0 flex-1 gap-2">
                  <CatalogInput
                    value={line.name}
                    catalog={catalog}
                    onText={(name) => update(line.id, { name })}
                    onPick={(item) => update(line.id, { ...lineFromItem(item, line.qty), id: line.id })}
                    label={`Line ${index + 1} description`}
                  />
                  <Textarea
                    rows={1}
                    value={line.spec}
                    onChange={(e) => update(line.id, { spec: e.target.value })}
                    placeholder="Specification (optional)"
                    aria-label={`Line ${index + 1} specification`}
                    className="min-h-9 text-[13px]"
                  />
                  <div
                    className={cx(
                      "grid gap-2",
                      priced ? "grid-cols-[1fr_64px_64px_96px]" : "grid-cols-[1fr_72px_72px]",
                    )}
                  >
                    <Input
                      value={line.make}
                      onChange={(e) => update(line.id, { make: e.target.value })}
                      placeholder="Make"
                      aria-label={`Line ${index + 1} make`}
                      className="h-9"
                    />
                    <Input
                      type="number"
                      min={0}
                      step="any"
                      value={line.qty}
                      onChange={(e) => update(line.id, { qty: Number(e.target.value) })}
                      aria-label={`Line ${index + 1} quantity`}
                      className="h-9 tabular-nums"
                    />
                    <Input
                      value={line.unit}
                      onChange={(e) => update(line.id, { unit: e.target.value })}
                      aria-label={`Line ${index + 1} unit`}
                      className="h-9"
                    />
                    {priced && (
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        value={line.rate || ""}
                        placeholder="Rate"
                        onChange={(e) => update(line.id, { rate: Number(e.target.value) })}
                        aria-label={`Line ${index + 1} rate`}
                        className="h-9 text-right tabular-nums"
                      />
                    )}
                  </div>
                  {(priced || canSave) && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      {canSave ? (
                        <button
                          type="button"
                          onClick={() => onSaveToCatalog?.(line)}
                          className="inline-flex items-center gap-1 font-medium text-blueprint hover:underline"
                        >
                          <BookmarkPlus size={13} /> Save to items
                        </button>
                      ) : (
                        <span />
                      )}
                      {priced && (
                        <span className="font-medium text-ink-2 tabular-nums">
                          ₹{formatMoney(lineAmount(line.qty, line.rate))}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onChange(lines.filter((l) => l.id !== line.id))}
                  aria-label={`Remove line ${index + 1}`}
                  className="mt-2 rounded-md p-1 text-ink-3 hover:bg-danger-wash hover:text-danger"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          );
        }}
      />
      <Button
        variant="ghost"
        size="sm"
        icon={<Plus size={15} />}
        onClick={() => onChange([...lines, emptyLine()])}
        className="justify-self-start"
      >
        {addLabel}
      </Button>
    </div>
  );
}

function CatalogInput({
  value,
  catalog,
  onText,
  onPick,
  label,
}: {
  value: string;
  catalog: CatalogItem[];
  onText: (value: string) => void;
  onPick: (item: CatalogItem) => void;
  label: string;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const matches = catalog.length > 0 ? searchCatalog(catalog, value) : [];
  const show = open && matches.length > 0;

  function pick(item: CatalogItem) {
    onPick(item);
    setOpen(false);
  }

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => {
          onText(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (!show) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => (a + 1) % matches.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a - 1 + matches.length) % matches.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(matches[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder={catalog.length ? "Type to search your items" : "Description"}
        aria-label={label}
        role="combobox"
        aria-expanded={show}
        aria-controls={listId}
        aria-autocomplete="list"
        className="h-9 font-medium"
      />
      {show && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-auto rounded-xl border border-line bg-panel p-1 shadow-(--shadow-pop)"
        >
          {matches.map((item, i) => (
            <li
              key={item.id}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(item);
              }}
              onMouseEnter={() => setActive(i)}
              className={cx(
                "flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm",
                i === active && "bg-blueprint-wash",
              )}
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{item.name}</span>
                {(item.make || item.spec) && (
                  <span className="block truncate text-xs text-ink-3">
                    {[item.make, item.spec].filter(Boolean).join(", ")}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-xs text-ink-2 tabular-nums">₹{formatMoney(item.rate)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
