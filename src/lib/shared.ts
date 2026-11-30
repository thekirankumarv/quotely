import "server-only";
import { adminClient } from "./supabase/server";
import type { Doc } from "./types";

export type SharedDoc = Pick<
  Doc,
  "kind" | "number" | "status" | "data" | "brand" | "accepted_at" | "accepted_name" | "share_slug"
>;

const COLUMNS = "kind, number, status, data, brand, accepted_at, accepted_name, share_slug";

export function isValidSlug(slug: string) {
  return /^[A-Za-z0-9_-]{6,32}$/.test(slug);
}

export async function getSharedDoc(slug: string): Promise<SharedDoc | null> {
  if (!isValidSlug(slug)) return null;
  const { data } = await adminClient().from("documents").select(COLUMNS).eq("share_slug", slug).maybeSingle();
  return (data as SharedDoc | null) ?? null;
}

export async function recordView(slug: string) {
  await adminClient().rpc("record_view", { slug });
}

export async function acceptSharedQuote(slug: string, name: string) {
  const cleanName = name.trim().slice(0, 80);
  if (!isValidSlug(slug) || cleanName.length < 2) return false;
  const { data } = await adminClient()
    .from("documents")
    .update({ status: "accepted", accepted_at: new Date().toISOString(), accepted_name: cleanName })
    .eq("share_slug", slug)
    .eq("kind", "quote")
    .neq("status", "accepted")
    .select("id");
  return (data?.length ?? 0) > 0;
}
