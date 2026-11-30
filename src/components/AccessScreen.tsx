"use client";

import { ShieldOff } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Profile } from "@/lib/access";
import { supabase } from "@/lib/supabase/client";
import { CONTACT_EMAIL } from "./LegalPage";
import { LogoMark } from "./Logo";
import { Button } from "./ui";

export function AccessScreen({ profile }: { profile: Profile }) {
  const router = useRouter();

  async function signOut() {
    await supabase().auth.signOut();
    router.replace("/");
  }

  return (
    <main className="desk grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-md rounded-(--radius-panel) bg-panel p-8 shadow-(--shadow-sheet)">
        <LogoMark size={34} />
        <div className="mt-6 grid size-11 place-items-center rounded-full bg-danger-wash text-danger">
          <ShieldOff size={20} />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">This account is turned off</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          Quotely access for {profile.email} has been turned off. If you think this is a mistake, get in touch.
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
