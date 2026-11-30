import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Quotely — quotations that look as good as your work";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "src/app/icon.svg"), "base64");
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "space-between",
        padding: 72,
        background: "#e7eaf0",
        backgroundImage:
          "linear-gradient(rgba(36,70,216,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(36,70,216,0.06) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
        color: "#131b2e",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 36, fontWeight: 700 }}>
          <img src={`data:image/svg+xml;base64,${logo}`} width={52} height={52} alt="" />
          Quotely
        </div>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          Quotations and invoices that look as good as your work.
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#4a5368" }}>
          Quotations and GST invoices, shared as a link or a PDF.
        </div>
      </div>
      <div
        style={{
          width: 360,
          display: "flex",
          flexDirection: "column",
          background: "white",
          padding: 36,
          boxShadow: "0 24px 60px rgba(19,27,46,0.22)",
          transform: "rotate(3deg)",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: "#1f3a8a" }}>Your company</div>
        <div style={{ display: "flex", height: 3, background: "#1f3a8a", margin: "18px 0 26px" }} />
        <div style={{ display: "flex", fontSize: 34, color: "#1f3a8a" }}>Quotation</div>
        {[220, 260, 180, 240, 200].map((w, i) => (
          <div key={i} style={{ display: "flex", width: w, height: 12, background: "#e3e6ec", marginTop: 18 }} />
        ))}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 34,
            padding: "14px 16px",
            background: "#1f3a8a",
            color: "white",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          <span>Total</span>
          <span>1,43,794.80</span>
        </div>
      </div>
    </div>,
    size,
  );
}
