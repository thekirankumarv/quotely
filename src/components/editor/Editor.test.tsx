import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { defaultSettings, scratchDocument } from "@/lib/defaults";

const showPremium = vi.fn();
const updateDocument = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/Premium", () => ({ usePremium: () => showPremium }));
vi.mock("@/components/workspace", () => ({
  useWorkspace: () => ({
    workspace: { id: "scratch", settings: defaultSettings(), brand: scratchDocument("quote", defaultSettings()).brand },
    can: { useApp: true, save: false },
  }),
}));
vi.mock("@/lib/data", () => ({
  updateDocument,
  ensureShareSlug: vi.fn(),
  issueRevision: vi.fn(),
  saveClient: vi.fn(),
  saveItem: vi.fn(),
  uploadBrandImage: vi.fn(),
  listVersions: vi.fn(),
}));

const { Editor } = await import("./Editor");

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

describe("Editor on the free plan", () => {
  const renderFree = () =>
    render(
      <Editor
        initial={scratchDocument("quote", defaultSettings(), new Date(2026, 11, 1))}
        catalog={[]}
        setCatalog={() => {}}
        clients={[]}
        setClients={() => {}}
      />,
    );

  it("lets you type the letterhead and number, and download, without saving or sharing", () => {
    renderFree();
    expect(screen.getByText("Not saved on the free plan. Download before you leave.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Download PDF" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Share" })).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Status" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Company name"), { target: { value: "Orbit Fabricators" } });
    fireEvent.change(screen.getByLabelText("Quotation number"), { target: { value: "OF/7/2026-27" } });
    expect(screen.getAllByText("Orbit Fabricators").length).toBeGreaterThan(0);
    expect(screen.getAllByText("OF/7/2026-27").length).toBeGreaterThan(0);
    expect(updateDocument).not.toHaveBeenCalled();
  });

  it("offers Premium instead of saving clients", () => {
    renderFree();
    fireEvent.change(screen.getByLabelText("Company"), { target: { value: "Apex Fabricators" } });
    expect(screen.queryByRole("button", { name: /Save to clients/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Get Premium" }));
    expect(showPremium).toHaveBeenCalled();
  });
});
