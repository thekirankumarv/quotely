import { ImageResponse } from "next/og";
import { computeTotals, formatMoney } from "@/lib/money";
import { getSharedDoc } from "@/lib/shared";
import { docTitle } from "@/lib/format";

export const alt = "Shared document";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = await getSharedDoc(slug);
  const accent = doc?.brand.accent ?? "#2446d8";
  const total = doc && doc.data.pricing !== "none" ? `Rs. ${formatMoney(computeTotals(doc.data).total)}` : "";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "white",
        color: "#131b2e",
      }}
    >
      <div
        style={{ display: "flex", flexDirection: "column", padding: "56px 72px", background: accent, color: "white" }}
      >
        <div style={{ display: "flex", fontSize: 52, fontWeight: 700 }}>{doc?.brand.name ?? "Quotely"}</div>
        {doc?.brand.tagline && (
          <div style={{ display: "flex", fontSize: 24, opacity: 0.8, marginTop: 8 }}>{doc.brand.tagline}</div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 64, color: accent }}>{doc ? docTitle(doc.kind) : "Document"}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#4a5368", marginTop: 10 }}>
            {doc
              ? `${doc.number}${doc.data.client.name ? `  for ${doc.data.client.name}` : ""}`
              : "This link is no longer active"}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#8790a3" }}>Tap to view and download</div>
          {total && <div style={{ display: "flex", fontSize: 54, fontWeight: 700 }}>{total}</div>}
        </div>
      </div>
    </div>,
    size,
  );
}
