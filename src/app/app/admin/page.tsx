"use client";

import { Ban, Check, MailPlus, RotateCcw, Search, ShieldCheck, Timer, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button, Field, Input, PageHeader, Segmented, cx, useConfirm } from "@/components/ui";
import { useWorkspace } from "@/components/workspace";
import type { AccountStatus, SignupMode } from "@/lib/access";
import { formatDate } from "@/lib/format";
import { FREE_LIMITS, formatBytes, usageLevel } from "@/lib/usage";
import {
  addBlockedDomain,
  getAdminOverview,
  inviteEmail,
  removeBlockedDomain,
  removeInvite,
  setUserStatus,
  updateAccessSettings,
  type AdminOverview,
  type AdminUser,
} from "./actions";

type Filter = "all" | AccountStatus;

const STATUS_STYLE: Record<AccountStatus, string> = {
  pending: "bg-brass-wash text-brass",
  trial: "bg-blueprint-wash text-blueprint",
  approved: "bg-success-wash text-success",
  blocked: "bg-danger-wash text-danger",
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

  async function changeStatus(user: AdminUser, status: AccountStatus) {
    if (status === "blocked") {
      const ok = await confirm({
        title: `Block ${user.email}?`,
        body: "They’re signed out and can’t sign in again until you unblock them. Their share links stop working.",
        action: "Block",
        destructive: true,
      });
      if (!ok) return;
    }
    const verb = { approved: "Approved", trial: "Moved to trial", blocked: "Blocked", pending: "Moved to pending" }[
      status
    ];
    await run(() => setUserStatus(user.user_id, status), `${verb} ${user.email}`);
  }

  const counts = (s: AccountStatus) => data?.users.filter((u) => u.status === s).length ?? 0;

  return (
    <>
      <PageHeader
        title="Admin"
        body="Who can use Quotely, what they can do, and how much of the free plan is in use."
      />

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

          <div className="grid gap-6 lg:grid-cols-2">
            <AccessSettings
              settings={data.settings}
              onSave={(s) => run(() => updateAccessSettings(s), "Access settings saved")}
            />
            <Invites
              invites={data.invites}
              onInvite={(email) =>
                run(async () => {
                  const result = await inviteEmail(email);
                  if (result === "approved") toast.message(`${email} already had an account and is now approved`);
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
                  { value: "pending", label: `Waiting ${counts("pending")}` },
                  { value: "trial", label: `Trial ${counts("trial")}` },
                  { value: "approved", label: `Approved ${counts("approved")}` },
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

function AccessSettings({
  settings,
  onSave,
}: {
  settings: AdminOverview["settings"];
  onSave: (s: AdminOverview["settings"]) => void;
}) {
  const [mode, setMode] = useState<SignupMode>(settings.signup_mode);
  const [limit, setLimit] = useState(settings.trial_doc_limit);
  const dirty = mode !== settings.signup_mode || limit !== settings.trial_doc_limit;

  return (
    <section className="rounded-(--radius-panel) border border-line bg-panel p-5">
      <h2 className="font-semibold">New sign-ups</h2>
      <p className="mt-1 text-sm text-ink-2">
        {mode === "invite"
          ? "Invite only: new accounts wait for your approval and can’t use the app until then."
          : "Open trials: new accounts can try Quotely with watermarked documents and no sharing."}
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <Segmented<SignupMode>
          label="Sign-up mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "invite", label: "Invite only" },
            { value: "open", label: "Open trials" },
          ]}
        />
        <Field label="Trial documents" className="w-32">
          {(id) => (
            <Input
              id={id}
              type="number"
              min={0}
              max={100}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            />
          )}
        </Field>
        <Button
          variant="primary"
          disabled={!dirty}
          onClick={() => onSave({ signup_mode: mode, trial_doc_limit: limit })}
        >
          Save
        </Button>
      </div>
    </section>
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
      <h2 className="font-semibold">Invite someone</h2>
      <p className="mt-1 text-sm text-ink-2">They get full access the moment they sign in with this email.</p>
      <form
        className="mt-4 flex gap-2"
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
              STATUS_STYLE[user.status],
            )}
          >
            {user.status === "pending" ? "waiting" : user.status}
          </span>
          {user.role === "admin" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-2">
              <ShieldCheck size={12} /> admin
            </span>
          )}
        </p>
        <p className="mt-0.5 text-xs text-ink-3">
          {user.full_name && `${user.full_name}, `}joined {formatDate(user.created_at)}
          {user.last_sign_in_at && `, last seen ${formatDate(user.last_sign_in_at)}`}, {user.documents_created}{" "}
          documents
        </p>
      </div>
      {isMe || user.role === "admin" ? (
        <span className="text-xs text-ink-3">{isMe ? "You" : "Admin"}</span>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {user.status !== "approved" && user.status !== "blocked" && (
            <Button size="sm" variant="primary" icon={<Check size={14} />} onClick={() => onChange(user, "approved")}>
              Approve
            </Button>
          )}
          {(user.status === "pending" || user.status === "approved") && (
            <Button size="sm" icon={<Timer size={14} />} onClick={() => onChange(user, "trial")}>
              Trial
            </Button>
          )}
          {user.status === "blocked" ? (
            <Button size="sm" icon={<RotateCcw size={14} />} onClick={() => onChange(user, "approved")}>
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
