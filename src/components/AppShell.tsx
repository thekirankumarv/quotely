"use client";

import {
  Building2,
  ChevronsUpDown,
  Crown,
  FilePlus2,
  FileText,
  KeyRound,
  Lock,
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
import { useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase/client";
import { Logo } from "./Logo";
import { usePremium } from "./Premium";
import { cx } from "./ui";
import { useWorkspace } from "./workspace";

const NAV = [
  { href: "/app", label: "Documents", icon: FileText },
  { href: "/app/items", label: "Items", icon: Package },
  { href: "/app/clients", label: "Clients", icon: Users },
  { href: "/app/settings", label: "Letterhead and settings", icon: Settings },
];

const FREE_NAV = [{ href: "/app", label: "New document", icon: FilePlus2 }];
const FREE_PATHS = ["/app", "/app/new/", "/app/password"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { profile, can } = useWorkspace();
  const showPremium = usePremium();
  const nav = !can.save
    ? FREE_NAV
    : profile.role === "admin"
      ? [...NAV, { href: "/app/admin", label: "Admin", icon: ShieldCheck }]
      : NAV;
  const allowed = can.save || FREE_PATHS.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p));

  useEffect(() => {
    if (!allowed) router.replace("/app");
  }, [allowed, router]);

  if (!allowed) return null;
  if (pathname.startsWith("/app/d/") || pathname.startsWith("/app/new/")) return <>{children}</>;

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
          {!can.save &&
            NAV.slice(1).map(({ href, label, icon: Icon }) => (
              <button
                key={href}
                onClick={showPremium}
                className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium text-ink-3 transition-colors hover:bg-line-soft hover:text-ink"
              >
                <Icon size={17} strokeWidth={1.8} />
                <span className="flex-1">{label}</span>
                <Lock size={13} />
              </button>
            ))}
        </nav>
        <div className="mt-auto grid gap-3">
          {!can.save && (
            <button
              onClick={showPremium}
              className="rounded-xl bg-blueprint-wash p-3 text-left transition-colors hover:bg-blueprint/12"
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold text-blueprint">
                <Crown size={15} /> Get Premium
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-ink-2">
                Save your letterhead, clients, items and every document.
              </span>
            </button>
          )}
          <WorkspaceSwitcher />
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

function WorkspaceSwitcher() {
  const { workspace, workspaces, select, user, can } = useWorkspace();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  async function signOut() {
    await supabase().auth.signOut();
    router.replace("/login");
  }

  return (
    <div ref={root} className="relative" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {open && (
        <div className="absolute inset-x-0 bottom-full mb-2 rounded-xl border border-line bg-panel p-1.5 shadow-(--shadow-pop)">
          <p className="px-2.5 pt-1.5 pb-1 text-xs text-ink-3">{user.email}</p>
          {can.save &&
            workspaces.map((w) => (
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
          {can.save && (
            <Link
              href="/app/new-company"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink-2 hover:bg-line-soft hover:text-ink"
            >
              <Plus size={15} /> Add a company
            </Link>
          )}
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
        {!can.save ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-line-soft text-sm font-semibold text-ink-2 uppercase">
            {user.email?.[0]}
          </span>
        ) : workspace.brand.logo ? (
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
          <span className="block truncate text-sm font-semibold">{can.save ? workspace.brand.name : user.email}</span>
          <span className="block truncate text-xs text-ink-3">
            {!can.save ? "Free plan" : workspaces.length > 1 ? `${workspaces.length} companies` : "Workspace"}
          </span>
        </span>
        <ChevronsUpDown size={15} className="text-ink-3" />
      </button>
    </div>
  );
}
