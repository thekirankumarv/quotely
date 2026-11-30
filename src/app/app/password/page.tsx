"use client";

import { KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button, Field, Input, PageHeader } from "@/components/ui";
import { supabase } from "@/lib/supabase/client";

export default function PasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const mismatch = confirm.length > 0 && confirm !== password;

  async function save() {
    setBusy(true);
    const { error } = await supabase().auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    router.replace("/app");
  }

  return (
    <>
      <PageHeader title="Set a new password" body="Use at least 8 characters. You’ll stay signed in on this device." />
      <form
        className="grid max-w-sm gap-4 rounded-(--radius-panel) border border-line bg-panel p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!mismatch) save();
        }}
      >
        <Field label="New password">
          {(id) => (
            <Input
              id={id}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </Field>
        <Field label="Confirm password" hint={mismatch ? "Passwords don’t match." : undefined}>
          {(id) => (
            <Input
              id={id}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              aria-invalid={mismatch}
            />
          )}
        </Field>
        <Button
          type="submit"
          variant="primary"
          icon={<KeyRound size={16} />}
          disabled={busy || mismatch || password.length < 8}
        >
          {busy ? "Saving…" : "Save password"}
        </Button>
      </form>
    </>
  );
}
