"use client";

import { BookmarkPlus, Check } from "lucide-react";
import type { Client, Party } from "@/lib/types";
import { Field, Input, Select, Textarea } from "../ui";

export function ClientFields({
  client,
  onChange,
  saved,
  onSave,
}: {
  client: Party;
  onChange: (client: Party) => void;
  saved: Client[];
  onSave?: () => void;
}) {
  const set = (patch: Partial<Party>) => onChange({ ...client, ...patch });
  const match = saved.find((c) => c.name.trim().toLowerCase() === client.name.trim().toLowerCase());

  return (
    <div className="grid gap-4">
      {saved.length > 0 && (
        <Field label="Saved client">
          {(id) => (
            <Select
              id={id}
              value={match?.id ?? ""}
              onChange={(e) => {
                const c = saved.find((s) => s.id === e.target.value);
                if (c)
                  onChange({
                    name: c.name,
                    attn: c.attn,
                    address: c.address,
                    gstin: c.gstin,
                    email: c.email,
                    phone: c.phone,
                  });
              }}
            >
              <option value="">Choose a client…</option>
              {saved.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company">
          {(id) => <Input id={id} value={client.name} onChange={(e) => set({ name: e.target.value })} />}
        </Field>
        <Field label="Kind attention">
          {(id) => (
            <Input
              id={id}
              value={client.attn}
              onChange={(e) => set({ attn: e.target.value })}
              placeholder="Mr. Arvind Rao"
            />
          )}
        </Field>
      </div>
      <Field label="Address">
        {(id) => (
          <Textarea id={id} rows={2} value={client.address} onChange={(e) => set({ address: e.target.value })} />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="GSTIN">
          {(id) => (
            <Input
              id={id}
              maxLength={15}
              value={client.gstin}
              onChange={(e) => set({ gstin: e.target.value.toUpperCase() })}
            />
          )}
        </Field>
        <Field label="Phone">
          {(id) => <Input id={id} value={client.phone} onChange={(e) => set({ phone: e.target.value })} />}
        </Field>
        <Field label="Email">
          {(id) => <Input id={id} type="email" value={client.email} onChange={(e) => set({ email: e.target.value })} />}
        </Field>
      </div>
      {onSave &&
        client.name.trim() &&
        (match ? (
          <p className="inline-flex items-center gap-1.5 text-xs text-ink-3">
            <Check size={13} className="text-success" /> In your clients
          </p>
        ) : (
          <button
            type="button"
            onClick={onSave}
            className="inline-flex items-center gap-1.5 justify-self-start text-xs font-medium text-blueprint hover:underline"
          >
            <BookmarkPlus size={13} /> Save to clients
          </button>
        ))}
    </div>
  );
}
