"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Document } from "@/components/doc/Document";
import { Logo } from "@/components/Logo";
import { Button, Field, Input, PasswordInput } from "@/components/ui";
import { DISPOSABLE_MESSAGE, isDisposableEmail } from "@/lib/access";
import { friendlyError } from "@/lib/errors";
import { safeNext } from "@/lib/safe-next";
import { sampleBrand, sampleData } from "@/lib/sample";
import { supabase } from "@/lib/supabase/client";

type Mode = "signin" | "signup" | "reset";

const HEADINGS: Record<Mode, { title: string; body: string }> = {
  signin: { title: "Welcome back", body: "Sign in to your quotations and invoices." },
  signup: { title: "Create your account", body: "Free and unlimited. Make your first quotation in a few minutes." },
  reset: { title: "Reset your password", body: "We’ll email you a link to choose a new password." },
};

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusyState] = useState(false);
  const busyRef = useRef(false);
  const setBusy = (value: boolean) => {
    busyRef.current = value;
    setBusyState(value);
  };
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error"))
      toast.error("Sign-in didn’t complete. If you used a temporary email address, sign up with your real one.");
  }, []);

  const nextPath = () => safeNext(new URLSearchParams(window.location.search).get("next"));

  async function google() {
    setBusy(true);
    const next = nextPath();
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      toast.error(error.message);
      setBusy(false);
    }
  }

  async function submit() {
    if (busyRef.current) return;
    setNotice(null);
    if (mode === "signup" && isDisposableEmail(email)) return toast.error(DISPOSABLE_MESSAGE);
    setBusy(true);
    const auth = supabase().auth;
    if (mode === "reset") {
      const { error } = await auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/app/password")}`,
      });
      setBusy(false);
      if (error) return toast.error(error.message);
      return setNotice(`If ${email} has an account, a reset link is on its way.`);
    }
    const { data, error } =
      mode === "signin"
        ? await auth.signInWithPassword({ email, password })
        : await auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
          });
    if (data.session) return window.location.assign(nextPath());
    setBusy(false);
    if (error) return toast.error(friendlyError(error));
    setNotice(`We sent a confirmation link to ${email}. Open it to finish signing up.`);
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="Quotely home">
          <Logo />
        </Link>
        <div className="my-auto w-full max-w-sm self-center py-12">
          <h1 className="text-[30px] leading-tight font-semibold tracking-[-0.02em]">{HEADINGS[mode].title}</h1>
          <p className="mt-2 text-sm text-ink-2">{HEADINGS[mode].body}</p>

          {mode !== "reset" && (
            <>
              <Button onClick={google} disabled={busy} className="mt-8 w-full" icon={<GoogleIcon />}>
                Continue with Google
              </Button>

              <div className="my-6 flex items-center gap-3 text-xs text-ink-3">
                <span className="h-px flex-1 bg-line" />
                or with email
                <span className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <Field label="Email">
              {(id) => (
                <Input
                  id={id}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </Field>
            {mode !== "reset" && (
              <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
                {(id) => (
                  <PasswordInput
                    id={id}
                    required
                    minLength={mode === "signup" ? 8 : undefined}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                )}
              </Field>
            )}
            {mode === "signin" && (
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="-mt-2 justify-self-end text-xs font-medium text-ink-2 hover:text-blueprint"
              >
                Forgot password?
              </button>
            )}
            <Button type="submit" variant="primary" disabled={busy} className="mt-1 w-full">
              {busy ? "Please wait…" : { signin: "Sign in", signup: "Create account", reset: "Send reset link" }[mode]}
            </Button>
          </form>

          <p className="mt-4 text-xs leading-relaxed text-ink-3">
            By continuing you agree to the{" "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-ink">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
              Privacy Policy
            </Link>
            .
          </p>

          {notice && (
            <p className="mt-4 rounded-(--radius-control) bg-blueprint-wash p-3 text-sm text-blueprint">{notice}</p>
          )}

          <p className="mt-6 text-sm text-ink-2">
            {mode === "signin" ? "New to Quotely?" : mode === "signup" ? "Already have an account?" : "Remembered it?"}{" "}
            <button
              onClick={() => {
                setNotice(null);
                setMode(mode === "signin" ? "signup" : "signin");
              }}
              className="font-medium text-blueprint hover:underline"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      <div className="desk relative hidden overflow-hidden lg:block" aria-hidden="true">
        <div className="absolute top-[12%] left-[14%] origin-top-left rotate-[-4deg] opacity-60" style={{ zoom: 0.62 }}>
          <Document
            kind="invoice"
            number="INV/218/2026-27"
            data={{ ...sampleData, annexure: { ...sampleData.annexure, enabled: false } }}
            brand={{ ...sampleBrand, layout: "bold", accent: "#0F766E" }}
          />
        </div>
        <div
          className="absolute top-[20%] left-[30%] origin-top-left rotate-[3deg] shadow-(--shadow-pop)"
          style={{ zoom: 0.62 }}
        >
          <Document
            kind="quote"
            number="QT/1042/1/2026-27"
            data={{ ...sampleData, annexure: { ...sampleData.annexure, enabled: false } }}
            brand={sampleBrand}
            status="accepted"
            acceptedName="Arvind Rao"
            acceptedAt="2026-12-04"
          />
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"
      />
    </svg>
  );
}
