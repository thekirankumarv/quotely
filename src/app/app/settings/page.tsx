"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BrandContactFields, BrandIdentityFields, BrandSignFields, BrandStyleFields } from "@/components/BrandForm";
import { Document } from "@/components/doc/Document";
import { FitSheet } from "@/components/doc/FitSheet";
import { Panel } from "@/components/editor/Panel";
import { TermsEditor } from "@/components/editor/TermsEditor";
import { NumberingFields } from "@/components/Onboarding";
import { Button, Field, Input, PageHeader, Select, Switch, Textarea } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import { updateWorkspace } from "@/lib/data";
import { formatDocNumber } from "@/lib/numbering";
import { sampleData } from "@/lib/sample";
import type { Brand, TaxMode, WorkspaceSettings } from "@/lib/types";

export default function SettingsPage() {
  const { workspace, replace } = useWorkspace();
  const [brand, setBrand] = useState<Brand>(workspace.brand);
  const [settings, setSettings] = useState<WorkspaceSettings>(workspace.settings);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<Brand>) => setBrand((b) => ({ ...b, ...patch }));
  const setS = (patch: Partial<WorkspaceSettings>) => setSettings((s) => ({ ...s, ...patch }));
  const setLetter = (patch: Partial<WorkspaceSettings["letter"]>) => setS({ letter: { ...settings.letter, ...patch } });
  const dirty =
    JSON.stringify(brand) !== JSON.stringify(workspace.brand) ||
    JSON.stringify(settings) !== JSON.stringify(workspace.settings);

  async function save() {
    if (!brand.name.trim()) return toast.error("Add your company name first.");
    setSaving(true);
    try {
      replace(await updateWorkspace(workspace.id, { brand, settings }));
      toast.success("Settings saved. New documents use them from now on.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Letterhead and settings"
        body="Set once, used on every new quotation and invoice."
        actions={
          <Button variant="primary" icon={<Save size={16} />} onClick={save} disabled={!dirty || saving}>
            {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </Button>
        }
      />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,560px)_1fr]">
        <div className="grid content-start gap-3">
          <Panel title="Identity">
            <div className="grid gap-6">
              <BrandIdentityFields brand={brand} set={set} />
              <BrandStyleFields brand={brand} set={set} />
            </div>
          </Panel>
          <Panel title="Contact and tax" defaultOpen={false}>
            <BrandContactFields brand={brand} set={set} />
          </Panel>
          <Panel title="Signature and bank" defaultOpen={false}>
            <BrandSignFields brand={brand} set={set} />
          </Panel>
          <Panel title="Numbering" defaultOpen={false}>
            <NumberingFields settings={settings} set={setS} />
          </Panel>
          <Panel title="Default GST" defaultOpen={false}>
            <div className="grid grid-cols-[1fr_100px] gap-3">
              <Field label="Mode">
                {(id) => (
                  <Select
                    id={id}
                    value={settings.taxMode}
                    onChange={(e) => setS({ taxMode: e.target.value as TaxMode })}
                  >
                    <option value="intra">CGST + SGST, same state</option>
                    <option value="inter">IGST, other state</option>
                    <option value="note">Mention as extra</option>
                    <option value="none">No GST</option>
                  </Select>
                )}
              </Field>
              <Field label="Rate %">
                {(id) => (
                  <Input
                    id={id}
                    type="number"
                    min={0}
                    max={100}
                    value={settings.taxRate}
                    onChange={(e) => setS({ taxRate: Number(e.target.value) })}
                  />
                )}
              </Field>
            </div>
          </Panel>
          <Panel title="Letter wording" defaultOpen={false}>
            <div className="grid gap-4">
              <Switch
                label="Write quotations as a letter"
                checked={settings.letter.enabled}
                onChange={(enabled) => setLetter({ enabled })}
              />
              <Field label="Salutation">
                {(id) => (
                  <Input
                    id={id}
                    value={settings.letter.salutation}
                    onChange={(e) => setLetter({ salutation: e.target.value })}
                  />
                )}
              </Field>
              <Field label="Opening">
                {(id) => (
                  <Textarea
                    id={id}
                    rows={2}
                    value={settings.letter.intro}
                    onChange={(e) => setLetter({ intro: e.target.value })}
                  />
                )}
              </Field>
              <Field label="Closing">
                {(id) => (
                  <Textarea
                    id={id}
                    rows={2}
                    value={settings.letter.closing}
                    onChange={(e) => setLetter({ closing: e.target.value })}
                  />
                )}
              </Field>
              <Field label="Sign-off">
                {(id) => (
                  <Input
                    id={id}
                    value={settings.letter.signoff}
                    onChange={(e) => setLetter({ signoff: e.target.value })}
                  />
                )}
              </Field>
            </div>
          </Panel>
          <Panel title="Default terms" defaultOpen={false}>
            <p className="mb-4 text-sm text-ink-2">Added to every new quotation.</p>
            <TermsEditor terms={settings.terms} onChange={(terms) => setS({ terms })} />
          </Panel>
          <Panel title="Saved terms" defaultOpen={false}>
            <p className="mb-4 text-sm text-ink-2">One-tap suggestions while editing a document.</p>
            <TermsEditor terms={settings.termLibrary} onChange={(termLibrary) => setS({ termLibrary })} />
          </Panel>
        </div>
        <div className="desk hidden self-start rounded-(--radius-panel) p-6 xl:sticky xl:top-10 xl:block">
          <FitSheet max={0.75}>
            <Document
              kind="quote"
              number={formatDocNumber(settings.quotePattern, settings.quoteStart, 1, new Date())}
              data={{
                ...sampleData,
                letter: settings.letter,
                terms: settings.terms,
                taxMode: settings.taxMode,
                taxRate: settings.taxRate,
                annexure: { ...sampleData.annexure, enabled: false },
              }}
              brand={brand}
            />
          </FitSheet>
        </div>
      </div>
    </>
  );
}
