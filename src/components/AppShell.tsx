"use client";

import {
  Building2,
  ChevronsUpDown,
  FileText,
  KeyRound,
  LogOut,
  Menu,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase/client";
import { Logo } from "./Logo";
import { ACCESS_REQUEST_HREF } from "./TrialLock";
import { cx } from "./ui";
import { useWorkspace } from "./workspace";

const NAV = [
  { href: "/app", label: "Documents", icon: FileText },
  { href: "/app/items", label: "Items", icon: Package },
  { href: "/app/clients", label: "Clients", icon: Users },
  { href: "/app/settings", label: "Letterhead and settings", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { profile, trialLeft } = useWorkspace();
  const nav = profile.role === "admin" ? [...NAV, { href: "/app/admin", label: "Admin", icon: ShieldCheck }] : NAV;

  if (pathname.startsWith("/app/d/")) return <>{children}</>;

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-panel/90 px-4 backdrop-blur lg:hidden">
        <Logo />
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Menu"
          className="rounded-md p-2 hover:bg-line-soft"
        >
          <Menu size={20} />
        </button>
      </header>
      <aside
        className={cx(
          "fixed inset-x-0 top-14 bottom-0 z-10 flex-col border-r border-line bg-panel p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh",
          open ? "flex" : "hidden",
        )}
      >
        <div className="hidden px-2 pt-1 pb-6 lg:block">
          <Logo />
        </div>
        <nav className="grid gap-0.5" onClick={() => setOpen(false)}>
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
                  active ? "bg-blueprint-wash text-blueprint" : "text-ink-2 hover:bg-line-soft hover:text-ink",
                )}
              >
                <Icon size={17} strokeWidth={1.8} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto">
          <WorkspaceSwitcher />
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        {profile.status === "trial" && (
          <div className="mx-auto mb-6 flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-(--radius-panel) border border-brass/30 bg-brass-wash px-4 py-3 text-sm">
            <p className="text-ink-2">
              <span className="font-semibold text-ink">Trial account.</span>{" "}
              {trialLeft === 0 ? "You’ve used all trial documents." : `${trialLeft ?? 0} of your trial documents left.`}{" "}
              PDFs and share links unlock with full access.
            </p>
            <a href={ACCESS_REQUEST_HREF} className="font-medium text-blueprint hover:underline">
              Ask for full access
            </a>
          </div>
        )}
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

function WorkspaceSwitcher() {
  const { workspace, workspaces, select, user } = useWorkspace();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function signOut() {
    await supabase().auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="relative">
      {open && (
        <div className="absolute inset-x-0 bottom-full mb-2 rounded-xl border border-line bg-panel p-1.5 shadow-(--shadow-pop)">
          <p className="px-2.5 pt-1.5 pb-1 text-xs text-ink-3">{user.email}</p>
          {workspaces.map((w) => (
            <button
              key={w.id}
              onClick={() => {
                select(w.id);
                setOpen(false);
                router.push("/app");
              }}
              className={cx(
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-line-soft",
                w.id === workspace.id && "font-semibold",
              )}
            >
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: w.brand.accent }} />
              <span className="truncate">{w.brand.name}</span>
            </button>
          ))}
          <Link
            href="/app/new-company"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink-2 hover:bg-line-soft hover:text-ink"
          >
            <Plus size={15} /> Add a company
          </Link>
          <Link
            href="/app/password"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink-2 hover:bg-line-soft hover:text-ink"
          >
            <KeyRound size={15} /> Change password
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink-2 hover:bg-line-soft hover:text-ink"
          >
            <LogOut size={15} /> Sign out
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 rounded-xl border border-line p-2.5 text-left transition-colors hover:border-ink-3"
      >
        {workspace.brand.logo ? (
          <img src={workspace.brand.logo} alt="" className="size-8 rounded-md object-contain" />
        ) : (
          <span
            className="grid size-8 place-items-center rounded-md text-white"
            style={{ background: workspace.brand.accent }}
          >
            <Building2 size={16} />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{workspace.brand.name}</span>
          <span className="block truncate text-xs text-ink-3">
            {workspaces.length > 1 ? `${workspaces.length} companies` : "Workspace"}
          </span>
        </span>
        <ChevronsUpDown size={15} className="text-ink-3" />
      </button>
    </div>
  );
}
