import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordInput, Switch, useConfirm } from "./ui";

function Harness({ onResult }: { onResult: (ok: boolean) => void }) {
  const [confirm, dialog] = useConfirm();
  return (
    <>
      <button
        onClick={async () =>
          onResult(
            await confirm({ title: "Delete QT/1?", body: "Gone for good.", action: "Delete", destructive: true }),
          )
        }
      >
        Ask
      </button>
      {dialog}
    </>
  );
}

describe("useConfirm", () => {
  it("resolves true when the action is chosen", async () => {
    const results: boolean[] = [];
    render(<Harness onResult={(ok) => results.push(ok)} />);
    fireEvent.click(screen.getByText("Ask"));
    expect(await screen.findByText("Delete QT/1?")).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Delete" })));
    expect(results).toEqual([true]);
  });

  it("resolves false on cancel", async () => {
    const results: boolean[] = [];
    render(<Harness onResult={(ok) => results.push(ok)} />);
    fireEvent.click(screen.getByText("Ask"));
    await act(async () => fireEvent.click(await screen.findByRole("button", { name: "Cancel" })));
    expect(results).toEqual([false]);
  });
});

describe("Switch", () => {
  it("keeps an accessible name when the visible label is hidden", () => {
    render(<Switch label="Include bill of materials" hideLabel checked={false} onChange={() => {}} />);
    expect(screen.getByRole("switch", { name: "Include bill of materials" })).toBeInTheDocument();
    expect(screen.queryByText("Include bill of materials")).not.toBeInTheDocument();
  });
});

describe("PasswordInput", () => {
  it("shows and hides what was typed", () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");

    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });
});
