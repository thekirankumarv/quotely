"use client";

import { ArrowDown, Ban, Crown, MailPlus, Phone, RotateCcw, Search, ShieldCheck, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button, Input, PageHeader, Segmented, cx, useConfirm } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import type { AccountStatus } from "@/lib/access";
import { formatDate } from "@/lib/format";
import { FREE_LIMITS, formatBytes, usageLevel } from "@/lib/usage";
import {
  addBlockedDomain,
  dismissPremiumRequest,
  getAdminOverview,
  inviteEmail,
  removeBlockedDomain,
  removeInvite,
  setUserStatus,
  type AdminOverview,
  type AdminUser,
  type PremiumRequestRow,
} from "./actions";

type Filter = "all" | AccountStatus;

const STATUS: Record<AccountStatus, { label: string; style: string }> = {
  free: { label: "free", style: "bg-line-soft text-ink-2" },
  approved: { label: "premium", style: "bg-blueprint-wash text-blueprint" },
  blocked: { label: "blocked", style: "bg-danger-wash text-danger" },
};

export default function AdminPage() {
  const { profile } = useWorkspace();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [confirm, confirmDialog] = useConfirm();

  const load = useCallback(() => {
    getAdminOverview()
      .then(setData)
      .catch((e) => toast.error(e instanceof Error ? e.message : "Could not load admin data."));
  }, []);

  useEffect(load, [load]);

  const users = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.users ?? []).filter(
      (u) => (filter === "all" || u.status === filter) && (!q || `${u.email} ${u.full_name}`.toLowerCase().includes(q)),
    );
  }, [data, filter, query]);

  if (profile.role !== "admin") {
    return <p className="text-sm text-ink-2">This page is for admins.</p>;
  }

  async function run(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      toast.success(success);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  async function changeStatus(user: Pick<AdminUser, "user_id" | "email">, status: AccountStatus) {
    if (status === "blocked") {
      const ok = await confirm({
        title: `Block ${user.email}?`,
        body: "They’re signed out and can’t sign in again until you unblock them. Their share links stop working.",
        action: "Block",
        destructive: true,
      });
      if (!ok) return;
    }
    const verb = { approved: "Premium on for", free: "Moved to free:", blocked: "Blocked" }[status];
    await run(() => setUserStatus(user.user_id, status), `${verb} ${user.email}`);
  }

  const counts = (s: AccountStatus) => data?.users.filter((u) => u.status === s).length ?? 0;

  return (
    <>
      <PageHeader title="Admin" body="Who has Premium, who asked for it, and how much of the free hosting is in use." />

      {data === null ? (
        <div className="h-64 animate-pulse rounded-(--radius-panel) bg-panel" />
      ) : (
        <div className="grid gap-6">
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Meter label="Database" used={data.usage.database_bytes} limit={FREE_LIMITS.database} />
            <Meter label="File storage" used={data.usage.storage_bytes} limit={FREE_LIMITS.storage} />
            <Stat label="Accounts" value={data.usage.users} />
            <Stat label="Documents" value={data.usage.documents} />
          </section>

          <PremiumRequests
            requests={data.requests}
            onApprove={(r) => changeStatus(r, "approved")}
            onDismiss={(r) => run(() => dismissPremiumRequest(r.user_id), `Dismissed ${r.email}`)}
          />

          <div>
            <Invites
              invites={data.invites}
              onInvite={(email) =>
                run(async () => {
                  const result = await inviteEmail(email);
                  if (result === "approved") toast.message(`${email} already had an account and now has Premium`);
                }, `Invited ${email}`)
              }
              onRemove={(email) => run(() => removeInvite(email), `Removed ${email}`)}
            />
          </div>

          <section className="rounded-(--radius-panel) border border-line bg-panel">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft p-4">
              <Segmented<Filter>
                label="Filter accounts"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: "all", label: `All ${data.users.length}` },
                  { value: "approved", label: `Premium ${counts("approved")}` },
                  { value: "free", label: `Free ${counts("free")}` },
                  { value: "blocked", label: `Blocked ${counts("blocked")}` },
                ]}
              />
              <div className="relative w-full sm:w-64">
                <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-3" />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search email or name"
                  aria-label="Search accounts"
                  className="pl-9"
                />
              </div>
            </div>
            {users.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-ink-2">No accounts here.</p>
            ) : (
              <ul className="divide-y divide-line-soft">
                {users.map((u) => (
                  <UserRow key={u.user_id} user={u} isMe={u.user_id === data.me} onChange={changeStatus} />
                ))}
              </ul>
            )}
          </section>

          <BlockedDomains
            domains={data.blockedDomains}
            onAdd={(d) => run(() => addBlockedDomain(d), `Blocked ${d}`)}
            onRemove={(d) => run(() => removeBlockedDomain(d), `Unblocked ${d}`)}
          />
        </div>
      )}
      {confirmDialog}
    </>
  );
}

function Meter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const { percent, tone } = usageLevel(used, limit);
  return (
    <div className="rounded-(--radius-panel) border border-line bg-panel p-4">
      <p className="text-sm text-ink-2">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">
        {formatBytes(used)} <span className="text-sm font-normal text-ink-3">of {formatBytes(limit)} free</span>
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-line-soft"
        role="meter"
        aria-valuenow={percent}
        aria-label={`${label} used`}
      >
        <div
          className={cx(
            "h-full rounded-full",
            tone === "danger" ? "bg-danger" : tone === "warning" ? "bg-brass" : "bg-success",
          )}
          style={{ width: `${Math.max(percent, 1)}%` }}
        />
      </div>
      {tone !== "ok" && (
        <p className={cx("mt-2 text-xs", tone === "danger" ? "text-danger" : "text-brass")}>
          {percent}% used. Plan an upgrade before it fills; a full database becomes read-only.
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-(--radius-panel) border border-line bg-panel p-4">
      <p className="text-sm text-ink-2">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value.toLocaleString("en-IN")}</p>
    </div>
  );
}

function Invites({
  invites,
  onInvite,
  onRemove,
}: {
  invites: string[];
  onInvite: (email: string) => void;
  onRemove: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  return (
    <section className="rounded-(--radius-panel) border border-line bg-panel p-5">
      <h2 className="font-semibold">Invite someone to Premium</h2>
      <p className="mt-1 text-sm text-ink-2">
        They get Premium the moment they sign up with this email. If they already have an account, it switches on now.
      </p>
      <form
        className="mt-4 flex max-w-lg gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (email.trim()) onInvite(email.trim());
          setEmail("");
        }}
      >
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="client@company.com"
          aria-label="Email to invite"
        />
        <Button type="submit" variant="primary" icon={<MailPlus size={16} />}>
          Invite
        </Button>
      </form>
      {invites.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {invites.map((i) => (
            <li
              key={i}
              className="inline-flex h-7 items-center gap-1 rounded-full bg-line-soft pr-1 pl-3 text-xs text-ink-2"
            >
              {i}
              <button
                onClick={() => onRemove(i)}
                aria-label={`Remove invite for ${i}`}
                className="rounded-full p-1 hover:bg-line"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PremiumRequests({
  requests,
  onApprove,
  onDismiss,
}: {
  requests: PremiumRequestRow[];
  onApprove: (request: PremiumRequestRow) => void;
  onDismiss: (request: PremiumRequestRow) => void;
}) {
  return (
    <section className="rounded-(--radius-panel) border border-line bg-panel">
      <div className="border-b border-line-soft p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <Crown size={17} className="text-blueprint" /> Premium requests
          {requests.length > 0 && (
            <span className="rounded-full bg-blueprint px-2 text-xs leading-5 text-white">{requests.length}</span>
          )}
        </h2>
        <p className="mt-1 text-sm text-ink-2">Free users who asked for Premium from the app.</p>
      </div>
      {requests.length === 0 ? (
        <p className="px-6 py-8 text-center text-sm text-ink-2">No requests right now.</p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {requests.map((r) => (
            <li
              key={r.user_id}
              className="grid gap-3 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {r.name ? `${r.name}, ` : ""}
                  {r.email}
                </p>
                {r.message && <p className="mt-0.5 text-sm text-ink-2">{r.message}</p>}
                <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ink-3">
                  {r.phone && (
                    <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 hover:text-ink">
                      <Phone size={12} /> {r.phone}
                    </a>
                  )}
                  <span>Asked {formatDate(r.created_at)}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="primary" icon={<Crown size={14} />} onClick={() => onApprove(r)}>
                  Give Premium
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onDismiss(r)}>
                  Dismiss
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function UserRow({
  user,
  isMe,
  onChange,
}: {
  user: AdminUser;
  isMe: boolean;
  onChange: (user: AdminUser, status: AccountStatus) => void;
}) {
  return (
    <li className="grid gap-3 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold">{user.email}</span>
          <span
            className={cx(
              "inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium",
              STATUS[user.status].style,
            )}
          >
            {STATUS[user.status].label}
          </span>
          {user.role === "admin" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-2">
              <ShieldCheck size={12} /> admin
            </span>
          )}
        </p>
        <p className="mt-0.5 text-xs text-ink-3">
          {user.full_name && `${user.full_name}, `}joined {formatDate(user.created_at)}
          {user.last_sign_in_at && `, last seen ${formatDate(user.last_sign_in_at)}`}
        </p>
      </div>
      {isMe || user.role === "admin" ? (
        <span className="text-xs text-ink-3">{isMe ? "You" : "Admin"}</span>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {user.status === "free" && (
            <Button size="sm" variant="primary" icon={<Crown size={14} />} onClick={() => onChange(user, "approved")}>
              Give Premium
            </Button>
          )}
          {user.status === "approved" && (
            <Button size="sm" icon={<ArrowDown size={14} />} onClick={() => onChange(user, "free")}>
              Move to free
            </Button>
          )}
          {user.status === "blocked" ? (
            <Button size="sm" icon={<RotateCcw size={14} />} onClick={() => onChange(user, "free")}>
              Unblock
            </Button>
          ) : (
            <Button size="sm" variant="danger" icon={<Ban size={14} />} onClick={() => onChange(user, "blocked")}>
              Block
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

function BlockedDomains({
  domains,
  onAdd,
  onRemove,
}: {
  domains: string[];
  onAdd: (domain: string) => void;
  onRemove: (domain: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [domain, setDomain] = useState("");
  return (
    <section className="rounded-(--radius-panel) border border-line bg-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Blocked email providers</h2>
          <p className="mt-1 text-sm text-ink-2">{domains.length} temporary-email providers can’t sign up.</p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setOpen(!open)}>
          {open ? "Hide list" : "Show list"}
        </Button>
      </div>
      {open && (
        <>
          <form
            className="mt-4 flex max-w-md gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (domain.trim()) onAdd(domain.trim());
              setDomain("");
            }}
          >
            <Input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="spammy-mail.com"
              aria-label="Domain to block"
            />
            <Button type="submit">Block domain</Button>
          </form>
          <ul className="mt-4 flex flex-wrap gap-2">
            {domains.map((d) => (
              <li
                key={d}
                className="inline-flex h-7 items-center gap-1 rounded-full bg-line-soft pr-1 pl-3 text-xs text-ink-2"
              >
                {d}
                <button
                  onClick={() => onRemove(d)}
                  aria-label={`Unblock ${d}`}
                  className="rounded-full p-1 hover:bg-line"
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
