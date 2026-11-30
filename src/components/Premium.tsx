"use client";

import { Check, CheckCircle2, Crown } from "lucide-react";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { requestPremium } from "@/app/app/actions";
import { FREE_FEATURES, PREMIUM_FEATURES } from "@/lib/premium";
import { Button, Field, Input, Modal, Textarea } from "./ui";
import { useWorkspace } from "./workspace";

const SEEN_KEY = "quotely:premium-seen";

const PremiumContext = createContext<() => void>(() => {});

export const usePremium = () => use(PremiumContext);

function seenThisSession() {
  try {
    return sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
}

export function PremiumProvider({ children }: { children: ReactNode }) {
  const { can } = useWorkspace();
  const [open, setOpen] = useState(() => !can.save && !seenThisSession());

  useEffect(() => {
    if (open) markSeen();
  }, [open]);

  return (
    <PremiumContext value={() => setOpen(true)}>
      {children}
      <Modal open={open} onClose={() => setOpen(false)} title="Quotely Premium" wide>
        <PremiumOffer key={String(open)} onClose={() => setOpen(false)} />
      </Modal>
    </PremiumContext>
  );
}

export function PremiumOffer({ onClose }: { onClose: () => void }) {
  const { user, profile } = useWorkspace();
  const [name, setName] = useState(profile.full_name);
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("I’d like Quotely Premium for my business.");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setState("sending");
    setError(null);
    try {
      await requestPremium({ name, phone, message });
      setState("sent");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send your request. Try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="grid justify-items-center gap-3 py-6 text-center">
        <CheckCircle2 size={36} className="text-success" />
        <p className="text-lg font-semibold">Request sent</p>
        <p className="max-w-sm text-sm text-ink-2">
          We’ll get in touch at {user.email}. Once Premium is on, everything you set up stays saved.
        </p>
        <Button onClick={onClose} className="mt-2">
          Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <p className="text-sm leading-relaxed text-ink-2">
        You’re on the free plan. Make as many quotations and invoices as you like and download them as PDF. Nothing is
        saved, so you type your letterhead, client and items each time. Premium remembers all of it.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Plan title="Free" items={FREE_FEATURES} />
        <Plan title="Premium" items={PREMIUM_FEATURES} highlight />
      </div>
      <form
        className="grid gap-4 border-t border-line-soft pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (state === "idle") send();
        }}
      >
        <p className="text-sm font-semibold">Contact us for Premium</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name">
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
          </Field>
          <Field label="Phone (optional)">
            {(id) => (
              <Input id={id} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
            )}
          </Field>
        </div>
        <Field label="Message">
          {(id) => <Textarea id={id} rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />}
        </Field>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Continue with free
          </Button>
          <Button type="submit" variant="primary" icon={<Crown size={16} />} disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Send request"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Plan({ title, items, highlight }: { title: string; items: string[]; highlight?: boolean }) {
  return (
    <div
      className={
        highlight
          ? "rounded-xl border border-blueprint/30 bg-blueprint-wash p-4"
          : "rounded-xl border border-line bg-canvas p-4"
      }
    >
      <p className={highlight ? "flex items-center gap-1.5 font-semibold text-blueprint" : "font-semibold"}>
        {highlight && <Crown size={15} />}
        {title}
      </p>
      <ul className="mt-3 grid gap-2 text-sm">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <Check size={15} className={highlight ? "mt-0.5 shrink-0 text-blueprint" : "mt-0.5 shrink-0 text-ink-3"} />
            <span className="text-ink-2">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
