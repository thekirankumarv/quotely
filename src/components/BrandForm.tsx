"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ACCENTS } from "@/lib/defaults";
import { uploadBrandImage } from "@/lib/data";
import { imageToWebp } from "@/lib/image";
import { friendlyError } from "@/lib/errors";
import type { Brand, DocFont, Layout } from "@/lib/types";
import { Field, Input, Segmented, Textarea, cx } from "./ui";

export const LAYOUTS: { value: Layout; label: string }[] = [
  { value: "studio", label: "Studio" },
  { value: "classic", label: "Classic" },
  { value: "bold", label: "Bold" },
];

export const FONTS: { value: DocFont; label: string }[] = [
  { value: "plex", label: "Plex" },
  { value: "manrope", label: "Manrope" },
  { value: "newsreader", label: "Newsreader" },
];

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(blob);
  });
}

export function ImagePicker({
  label,
  kind,
  value,
  onChange,
  hint,
  local,
}: {
  label: string;
  kind: "logo" | "signature";
  value: string;
  onChange: (value: string) => void;
  hint: string;
  local?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      onChange(local ? await blobToDataUrl(await imageToWebp(file)) : await uploadBrandImage(file, kind));
    } catch (e) {
      toast.error(friendlyError(e, "Could not use that image."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-1.5">
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={uploading}
          className="grid h-16 w-28 place-items-center overflow-hidden rounded-(--radius-control) border border-dashed border-line bg-canvas text-ink-3 transition-colors hover:border-blueprint hover:text-blueprint"
        >
          {uploading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : value ? (
            <img src={value} alt="" className="max-h-14 max-w-24 object-contain" />
          ) : (
            <ImagePlus size={20} />
          )}
          <span className="sr-only">Upload {label.toLowerCase()}</span>
        </button>
        <div className="grid gap-1">
          <p className="text-xs text-ink-3">{hint}</p>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 text-xs font-medium text-danger"
            >
              <Trash2 size={13} /> Remove
            </button>
          )}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function AccentPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-[13px] font-medium text-ink-2">Brand colour</span>
      <div className="flex flex-wrap items-center gap-2">
        {ACCENTS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Use ${c}`}
            aria-pressed={value.toLowerCase() === c.toLowerCase()}
            onClick={() => onChange(c)}
            className={cx(
              "size-8 rounded-full ring-offset-2 transition-shadow",
              value.toLowerCase() === c.toLowerCase() ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line",
            )}
            style={{ background: c }}
          />
        ))}
        <label className="relative grid size-8 cursor-pointer place-items-center rounded-full border border-dashed border-ink-3 text-xs text-ink-2 hover:border-ink">
          +
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label="Custom brand colour"
          />
        </label>
      </div>
    </div>
  );
}

type BrandFieldsProps = { brand: Brand; set: (patch: Partial<Brand>) => void; local?: boolean };

export function BrandIdentityFields({ brand, set, local }: BrandFieldsProps) {
  return (
    <div className="grid gap-5">
      <Field label="Company name">
        {(id) => (
          <Input
            id={id}
            value={brand.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Meridian Controls"
            autoFocus
          />
        )}
      </Field>
      <Field label="What you do" hint="One line under your name on every document.">
        {(id) => (
          <Input
            id={id}
            value={brand.tagline}
            onChange={(e) => set({ tagline: e.target.value })}
            placeholder="Electrical control panels, switchboards and bus ducts"
          />
        )}
      </Field>
      <ImagePicker
        label="Logo"
        kind="logo"
        value={brand.logo}
        onChange={(logo) => set({ logo })}
        hint="PNG or SVG with a transparent background looks best."
        local={local}
      />
      <AccentPicker value={brand.accent} onChange={(accent) => set({ accent })} />
    </div>
  );
}

export function BrandContactFields({ brand, set }: { brand: Brand; set: (patch: Partial<Brand>) => void }) {
  return (
    <div className="grid gap-5">
      <Field label="Address">
        {(id) => <Textarea id={id} rows={2} value={brand.address} onChange={(e) => set({ address: e.target.value })} />}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone">
          {(id) => <Input id={id} value={brand.phone} onChange={(e) => set({ phone: e.target.value })} />}
        </Field>
        <Field label="Email">
          {(id) => <Input id={id} type="email" value={brand.email} onChange={(e) => set({ email: e.target.value })} />}
        </Field>
        <Field label="Website">
          {(id) => <Input id={id} value={brand.website} onChange={(e) => set({ website: e.target.value })} />}
        </Field>
        <Field label="GSTIN">
          {(id) => (
            <Input
              id={id}
              value={brand.gstin}
              maxLength={15}
              onChange={(e) => set({ gstin: e.target.value.toUpperCase() })}
              className="uppercase"
            />
          )}
        </Field>
      </div>
    </div>
  );
}

export function BrandSignFields({ brand, set, local }: BrandFieldsProps) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Signatory">
          {(id) => <Input id={id} value={brand.signatory} onChange={(e) => set({ signatory: e.target.value })} />}
        </Field>
        <Field label="Designation">
          {(id) => (
            <Input
              id={id}
              value={brand.designation}
              onChange={(e) => set({ designation: e.target.value })}
              placeholder="Proprietor"
            />
          )}
        </Field>
      </div>
      <ImagePicker
        label="Signature or seal"
        kind="signature"
        value={brand.signature}
        onChange={(signature) => set({ signature })}
        hint="Optional. Appears above the signatory name."
        local={local}
      />
      <Field label="Bank details" hint="Shown on invoices.">
        {(id) => (
          <Textarea
            id={id}
            rows={3}
            value={brand.bank}
            onChange={(e) => set({ bank: e.target.value })}
            placeholder={"Account name\nA/c number, IFSC\nBank and branch"}
          />
        )}
      </Field>
    </div>
  );
}

export function BrandStyleFields({ brand, set }: { brand: Brand; set: (patch: Partial<Brand>) => void }) {
  return (
    <div className="flex flex-wrap gap-x-8 gap-y-4">
      <div className="grid gap-1.5">
        <span className="text-[13px] font-medium text-ink-2">Layout</span>
        <Segmented label="Layout" value={brand.layout} options={LAYOUTS} onChange={(layout) => set({ layout })} />
      </div>
      <div className="grid gap-1.5">
        <span className="text-[13px] font-medium text-ink-2">Typeface</span>
        <Segmented label="Typeface" value={brand.font} options={FONTS} onChange={(font) => set({ font })} />
      </div>
    </div>
  );
}
