"use server";

import { emailDomain, type AccountStatus, type Profile, type SignupMode } from "@/lib/access";
import { adminClient, serverClient } from "@/lib/supabase/server";

const BAN_FOREVER = "876000h";

async function requireAdmin() {
  const supabase = await serverClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Sign in again.");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("Only admins can do that.");
  return auth.user;
}

export type AdminUser = Profile & { documents_created: number; last_sign_in_at: string | null };

export type AdminOverview = {
  me: string;
  users: AdminUser[];
  invites: string[];
  blockedDomains: string[];
  settings: { signup_mode: SignupMode; trial_doc_limit: number };
  usage: { database_bytes: number; storage_bytes: number; users: number; documents: number };
};

export async function getAdminOverview(): Promise<AdminOverview> {
  const me = await requireAdmin();
  const db = adminClient();
  const [profiles, auth, invites, domains, settings, usage] = await Promise.all([
    db.from("profiles").select("*").order("created_at", { ascending: false }),
    db.auth.admin.listUsers({ perPage: 1000 }),
    db.from("invited_emails").select("email").order("created_at", { ascending: false }),
    db.from("blocked_email_domains").select("domain").order("domain"),
    db.from("app_settings").select("signup_mode, trial_doc_limit").single(),
    db.rpc("usage_stats"),
  ]);
  const lastSignIn = new Map(auth.data.users.map((u) => [u.id, u.last_sign_in_at ?? null]));
  return {
    me: me.id,
    users: (profiles.data ?? []).map((p) => ({ ...p, last_sign_in_at: lastSignIn.get(p.user_id) ?? null })),
    invites: (invites.data ?? []).map((i) => i.email),
    blockedDomains: (domains.data ?? []).map((d) => d.domain),
    settings: settings.data as AdminOverview["settings"],
    usage: usage.data as AdminOverview["usage"],
  };
}

export async function setUserStatus(userId: string, status: AccountStatus) {
  const me = await requireAdmin();
  if (userId === me.id) throw new Error("You can’t change your own access.");
  if (!["pending", "trial", "approved", "blocked"].includes(status)) throw new Error("Unknown status.");
  const db = adminClient();
  const { data: target } = await db.from("profiles").select("role").eq("user_id", userId).single();
  if (target?.role === "admin") throw new Error("Admins can’t change another admin’s access.");
  const { error } = await db.from("profiles").update({ status }).eq("user_id", userId);
  if (error) throw new Error(error.message);
  const ban = await db.auth.admin.updateUserById(userId, { ban_duration: status === "blocked" ? BAN_FOREVER : "none" });
  if (ban.error) throw new Error(ban.error.message);
}

export async function updateAccessSettings(settings: { signup_mode: SignupMode; trial_doc_limit: number }) {
  await requireAdmin();
  if (!["open", "invite"].includes(settings.signup_mode)) throw new Error("Unknown sign-up mode.");
  const limit = Math.max(0, Math.min(100, Math.floor(settings.trial_doc_limit)));
  const { error } = await adminClient()
    .from("app_settings")
    .update({ signup_mode: settings.signup_mode, trial_doc_limit: limit })
    .eq("id", true);
  if (error) throw new Error(error.message);
}

export async function inviteEmail(raw: string) {
  await requireAdmin();
  const email = raw.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
  const db = adminClient();
  const { error } = await db.from("invited_emails").upsert({ email });
  if (error) throw new Error(error.message);
  const { data: existing } = await db.from("profiles").select("user_id, status").eq("email", email).maybeSingle();
  if (existing && existing.status !== "blocked") {
    await db.from("profiles").update({ status: "approved" }).eq("user_id", existing.user_id);
    return "approved" as const;
  }
  return "invited" as const;
}

export async function removeInvite(email: string) {
  await requireAdmin();
  await adminClient().from("invited_emails").delete().eq("email", email.toLowerCase());
}

export async function addBlockedDomain(raw: string) {
  await requireAdmin();
  const domain = emailDomain(raw.includes("@") ? raw : `x@${raw}`);
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) throw new Error("Enter a domain like example.com.");
  const { error } = await adminClient().from("blocked_email_domains").upsert({ domain });
  if (error) throw new Error(error.message);
  return domain;
}

export async function removeBlockedDomain(domain: string) {
  await requireAdmin();
  await adminClient().from("blocked_email_domains").delete().eq("domain", domain);
}
