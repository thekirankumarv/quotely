import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = {
  resetPasswordForEmail: vi.fn().mockResolvedValue({ error: null }),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signInWithOAuth: vi.fn(),
};

vi.mock("@/lib/supabase/client", () => ({ supabase: () => ({ auth }) }));

const { default: LoginPage } = await import("./page");

describe("LoginPage password reset", () => {
  beforeEach(() => auth.resetPasswordForEmail.mockClear());

  it("emails a reset link that returns to the new-password page", async () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));

    expect(screen.getByRole("heading", { name: "Reset your password" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Continue with Google/ })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "owner@example.com" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Send reset link" })));

    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("owner@example.com", {
      redirectTo: `${window.location.origin}/auth/callback?next=%2Fapp%2Fpassword`,
    });
    expect(screen.getByText("If owner@example.com has an account, a reset link is on its way.")).toBeInTheDocument();
  });

  it("goes back to sign in", () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });

  it("refuses temporary email providers before calling the server", async () => {
    render(<LoginPage />);
    fireEvent.click(screen.getByRole("button", { name: "Create an account" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "x@mailinator.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "longenough1" } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Create account" })));
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});

describe("LoginPage sign in", () => {
  it("signs in once and keeps the button disabled while the app opens", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    auth.signInWithPassword.mockResolvedValue({ data: { session: {} }, error: null });

    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "owner@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "longenough1" } });
    const button = screen.getByRole("button", { name: "Sign in" });
    await act(async () => {
      fireEvent.click(button);
      fireEvent.click(button);
    });

    expect(auth.signInWithPassword).toHaveBeenCalledTimes(1);
    expect(assign).toHaveBeenCalledWith("/app");
    expect(screen.getByRole("button", { name: "Please wait…" })).toBeDisabled();
    vi.unstubAllGlobals();
  });
});
