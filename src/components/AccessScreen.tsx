"use client";

import { Clock, ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Profile } from "@/lib/access";
import { supabase } from "@/lib/supabase/client";
import { CONTACT_EMAIL } from "./LegalPage";
import { LogoMark } from "./Logo";
import { Button } from "./ui";

export function AccessScreen({ profile }: { profile: Profile }) {
  const router = useRouter();
  const blocked = profile.status === "blocked";

  async function signOut() {
    await supabase().auth.signOut();
    router.replace("/");
  }

  return (
    <main className="desk grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-md rounded-(--radius-panel) bg-panel p-8 shadow-(--shadow-sheet)">
        <LogoMark size={34} />
        <div
          className={`mt-6 grid size-11 place-items-center rounded-full ${blocked ? "bg-danger-wash text-danger" : "bg-brass-wash text-brass"}`}
        >
          {blocked ? <ShieldOff size={20} /> : <Clock size={20} />}
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
          {blocked ? "This account is turned off" : "Your access request is in"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          {blocked
            ? "Quotely access for this account has been turned off. If you think this is a mistake, get in touch."
            : `Thanks for signing up as ${profile.email}. Quotely is invite-only while in early access. We’ll review your request and email you as soon as your account is ready.`}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Quotely access")}&body=${encodeURIComponent(`Account: ${profile.email}`)}`}
            className="inline-flex h-10 items-center rounded-(--radius-control) bg-blueprint px-4 text-sm font-medium text-white hover:bg-blueprint-deep"
          >
            Contact us
          </a>
          <Button variant="ghost" onClick={signOut}>
            Sign out
          </Button>
        </div>
      </div>
    </main>
  );
}
