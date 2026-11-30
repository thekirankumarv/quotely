"use client";

import type { User } from "@supabase/supabase-js";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { createWorkspace } from "@/lib/data";
import { defaultBrand, defaultSettings } from "@/lib/defaults";
import { formatDocNumber } from "@/lib/numbering";
import { sampleData } from "@/lib/sample";
import type { Brand, Workspace, WorkspaceSettings } from "@/lib/types";
import { BrandContactFields, BrandIdentityFields, BrandStyleFields } from "./BrandForm";
import { Document } from "./doc/Document";
import { FitSheet } from "./doc/FitSheet";
import { LogoMark } from "./Logo";
import { Button, Field, Input, cx } from "./ui";

const STEPS = ["Your company", "Contact and tax", "Numbering"];

export function Onboarding({ user, onCreated }: { user: User; onCreated: (w: Workspace) => void }) {
  const [step, setStep] = useState(0);
  const [brand, setBrand] = useState<Brand>(() => ({
    ...defaultBrand(),
    email: user.email ?? "",
    signatory: (user.user_metadata?.full_name as string | undefined) ?? "",
  }));
  const [settings, setSettings] = useState<WorkspaceSettings>(defaultSettings);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<Brand>) => setBrand((b) => ({ ...b, ...patch }));
  const setS = (patch: Partial<WorkspaceSettings>) => setSettings((s) => ({ ...s, ...patch }));
  const canContinue = step > 0 || brand.name.trim().length > 1;
  const last = step === STEPS.length - 1;

  async function finish() {
    setSaving(true);
    try {
      onCreated(await createWorkspace({ ...brand, name: brand.name.trim() }, settings));
      toast.success(`${brand.name.trim()} is ready`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create the workspace.");
      setSaving(false);
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(420px,520px)_1fr]">
      <div className="flex flex-col bg-panel px-6 py-8 sm:px-10">
        <LogoMark size={30} />
        <ol className="mt-10 flex gap-2" aria-label="Setup progress">
          {STEPS.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={cx("h-1 flex-1 rounded-full transition-colors", i <= step ? "bg-blueprint" : "bg-line")}
            >
              <span className="sr-only">{label}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-ink-3">
          Step {step + 1} of {STEPS.length}
        </p>
        <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.02em]">{STEPS[step]}</h1>
        <p className="mt-2 text-sm text-ink-2">
          {step === 0 && "This becomes the letterhead on every quotation and invoice. You can change it any time."}
          {step === 1 && "Printed in your header and footer. Leave anything blank to hide it."}
          {step === 2 && "Continue your existing series so your records stay in order."}
        </p>

        <form
          className="mt-8 flex flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            if (last) finish();
            else if (canContinue) setStep(step + 1);
          }}
        >
          <div className="flex-1">
            {step === 0 && (
              <div className="grid gap-6">
                <BrandIdentityFields brand={brand} set={set} />
                <BrandStyleFields brand={brand} set={set} />
              </div>
            )}
            {step === 1 && <BrandContactFields brand={brand} set={set} />}
            {step === 2 && <NumberingFields settings={settings} set={setS} />}
          </div>

          <div className="mt-10 flex items-center justify-between gap-3">
            {step > 0 ? (
              <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={() => setStep(step - 1)}>
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button
              type="submit"
              variant="primary"
              disabled={!canContinue || saving}
              icon={last ? <Check size={16} /> : undefined}
            >
              {last ? (saving ? "Creating…" : "Create workspace") : "Continue"}
            </Button>
          </div>
        </form>
      </div>

      <div className="desk hidden overflow-hidden p-10 lg:block">
        <p className="mb-4 text-center text-xs text-ink-2">Live preview</p>
        <FitSheet max={0.82}>
          <Document
            kind="quote"
            number={formatDocNumber(settings.quotePattern, settings.quoteStart, 1, new Date())}
            data={{ ...sampleData, annexure: { ...sampleData.annexure, enabled: false } }}
            brand={{ ...brand, bank: "" }}
          />
        </FitSheet>
      </div>
    </div>
  );
}

export function NumberingFields({
  settings,
  set,
}: {
  settings: WorkspaceSettings;
  set: (patch: Partial<WorkspaceSettings>) => void;
}) {
  const today = new Date();
  const rows = [
    { kind: "Quotations", pattern: "quotePattern", start: "quoteStart" },
    { kind: "Invoices", pattern: "invoicePattern", start: "invoiceStart" },
  ] as const;

  return (
    <div className="grid gap-6">
      {rows.map((r) => (
        <fieldset key={r.kind} className="grid gap-4 rounded-(--radius-panel) border border-line p-4">
          <legend className="px-1 text-sm font-semibold">{r.kind}</legend>
          <div className="grid grid-cols-[1fr_110px] gap-3">
            <Field label="Format">
              {(id) => (
                <Input id={id} value={settings[r.pattern]} onChange={(e) => set({ [r.pattern]: e.target.value })} />
              )}
            </Field>
            <Field label="Next number">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  min={1}
                  value={settings[r.start]}
                  onChange={(e) => set({ [r.start]: Math.max(1, Number(e.target.value) || 1) })}
                />
              )}
            </Field>
          </div>
          <p className="text-xs text-ink-3">
            Looks like{" "}
            <span className="font-medium text-ink">
              {formatDocNumber(settings[r.pattern], settings[r.start], 1, today)}
            </span>
          </p>
        </fieldset>
      ))}
      <p className="text-xs leading-relaxed text-ink-3">
        Use {"{SEQ}"} for the running number, {"{FY}"} for the financial year (2026-27), {"{REV}"} for the revision,{" "}
        {"{YYYY}"} and {"{MM}"} for the date.
      </p>
    </div>
  );
}
