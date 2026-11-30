import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { sampleBrand, sampleData } from "@/lib/sample";
import { Document } from "./Document";

const renderDoc = (overrides: Partial<Parameters<typeof Document>[0]> = {}) =>
  render(<Document kind="quote" number="QT/12/2026-27" data={sampleData} brand={sampleBrand} {...overrides} />);

describe("Document", () => {
  it("renders the letterhead, number and client", () => {
    renderDoc();
    const sheet = screen.getByRole("region", { name: "Quotation QT/12/2026-27" });
    expect(within(sheet).getAllByText("Meridian Controls").length).toBeGreaterThan(0);
    expect(within(sheet).getByText("QT/12/2026-27")).toBeInTheDocument();
    expect(within(sheet).getByText("Apex Fabricators Pvt. Ltd.")).toBeInTheDocument();
  });

  it("totals itemized lines with CGST and SGST", () => {
    renderDoc();
    expect(screen.getByText("1,21,860.00")).toBeInTheDocument();
    expect(screen.getAllByText("10,967.40")).toHaveLength(2);
    expect(screen.getByText("₹ 1,43,794.80")).toBeInTheDocument();
    expect(
      screen.getByText(/One Lakh Forty Three Thousand Seven Hundred Ninety Four Rupees and Eighty Paise Only/),
    ).toBeInTheDocument();
  });

  it("hides rates for a lump-sum quote and shows the GST note", () => {
    renderDoc({ data: { ...sampleData, pricing: "lumpsum", taxMode: "note" } });
    expect(screen.queryByRole("columnheader", { name: "Rate" })).not.toBeInTheDocument();
    expect(screen.getByText("₹ 1,21,860.00")).toBeInTheDocument();
    expect(screen.getByText("GST 18% extra")).toBeInTheDocument();
  });

  it("shows no amounts when pricing is off", () => {
    renderDoc({ data: { ...sampleData, pricing: "none" } });
    expect(screen.queryByText(/Amount in words/)).not.toBeInTheDocument();
  });

  it("adds the bill of materials as its own page", () => {
    renderDoc();
    const annexure = screen.getByRole("region", { name: "Bill of materials" });
    expect(within(annexure).getByText("Annexure to QT/12/2026-27")).toBeInTheDocument();
    expect(within(annexure).getAllByRole("row")).toHaveLength(5);
  });

  it("omits the annexure when disabled", () => {
    renderDoc({ data: { ...sampleData, annexure: { ...sampleData.annexure, enabled: false } } });
    expect(screen.queryByRole("region", { name: "Bill of materials" })).not.toBeInTheDocument();
  });

  it("titles invoices and stamps accepted quotes", () => {
    const { unmount } = renderDoc({ kind: "invoice" });
    expect(screen.getByRole("heading", { name: "Tax Invoice" })).toBeInTheDocument();
    unmount();
    renderDoc({ status: "accepted", acceptedName: "Arvind Rao", acceptedAt: "2026-12-04T10:00:00Z" });
    expect(screen.getByRole("note")).toHaveTextContent("AcceptedArvind Rao04 Dec 2026");
  });

  it("stamps every page with the trial watermark", () => {
    const { container } = renderDoc({ watermark: "TRIAL — NOT VALID" });
    expect(container.querySelectorAll("[aria-hidden='true'] span").length).toBe(12);
    expect(screen.getAllByText("TRIAL — NOT VALID").length).toBe(12);
  });

  it("has no watermark for approved documents", () => {
    renderDoc();
    expect(screen.queryByText("TRIAL — NOT VALID")).not.toBeInTheDocument();
  });
});
