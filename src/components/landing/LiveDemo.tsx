"use client";

import { useState } from "react";
import { Document } from "@/components/doc/Document";
import { FitSheet } from "@/components/doc/FitSheet";
import { Segmented, cx } from "@/components/ui";
import { ACCENTS } from "@/lib/defaults";
import { sampleBrand, sampleData } from "@/lib/sample";
import type { Layout, PricingMode } from "@/lib/types";

const LAYOUTS: { value: Layout; label: string }[] = [
  { value: "studio", label: "Studio" },
  { value: "classic", label: "Classic" },
  { value: "bold", label: "Bold" },
];

export function LiveDemo() {
  const [layout, setLayout] = useState<Layout>("studio");
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [pricing, setPricing] = useState<PricingMode>("itemized");

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel/85 p-2 pl-3 shadow-sm backdrop-blur">
        <Segmented label="Layout" value={layout} onChange={setLayout} options={LAYOUTS} />
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Brand colour">
          {ACCENTS.slice(0, 6).map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={accent === c}
              aria-label={`Brand colour ${c}`}
              onClick={() => setAccent(c)}
              className={cx(
                "size-6 rounded-full ring-offset-2 ring-offset-panel transition-shadow",
                accent === c ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line",
              )}
              style={{ background: c }}
            />
          ))}
        </div>
        <Segmented<PricingMode>
          label="Pricing"
          value={pricing}
          onChange={setPricing}
          options={[
            { value: "itemized", label: "Itemised" },
            { value: "lumpsum", label: "One total" },
          ]}
        />
      </div>
      <div className="relative h-[560px] overflow-hidden rounded-2xl sm:h-[720px]">
        <FitSheet max={0.86}>
          <Document
            kind="quote"
            number="QT/4176/1/2026-27"
            data={{
              ...sampleData,
              pricing,
              taxMode: pricing === "lumpsum" ? "note" : "intra",
              annexure: { ...sampleData.annexure, enabled: false },
            }}
            brand={{ ...sampleBrand, layout, accent, font: layout === "classic" ? "newsreader" : "plex" }}
          />
        </FitSheet>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-desk to-transparent" />
      </div>
    </div>
  );
}
