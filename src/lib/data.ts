import { nanoid } from "nanoid";
import { docDataFrom, newDocData } from "./defaults";
import type { Profile } from "./access";
import { imageToWebp } from "./image";
import { formatDocNumber } from "./numbering";
import { supabase } from "./supabase/client";
import type {
  Brand,
  CatalogItem,
  Client,
  Doc,
  DocKind,
  DocSummary,
  DocVersion,
  Workspace,
  WorkspaceSettings,
} from "./types";

function must<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}

export async function uploadBrandImage(file: File, kind: "logo" | "signature") {
  const blob = await imageToWebp(file);
  const { data: auth } = await supabase().auth.getUser();
  if (!auth.user) throw new Error("Sign in again to upload images.");
  const path = `${auth.user.id}/${kind}-${crypto.randomUUID()}.webp`;
  const { error } = await supabase()
    .storage.from("brand")
    .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  return supabase().storage.from("brand").getPublicUrl(path).data.publicUrl;
}

export async function getMyProfile(userId: string) {
  return must<Profile>(await supabase().from("profiles").select("*").eq("user_id", userId).single());
}

export async function getTrialDocumentsLeft() {
  return must<number | null>(await supabase().rpc("trial_documents_left"));
}

export async function listWorkspaces() {
  return must<Workspace[]>(await supabase().from("workspaces").select("*").order("created_at"));
}

export async function createWorkspace(brand: Brand, settings: WorkspaceSettings) {
  return must<Workspace>(await supabase().from("workspaces").insert({ brand, settings }).select().single());
}

export async function updateWorkspace(id: string, patch: Partial<Pick<Workspace, "brand" | "settings">>) {
  return must<Workspace>(await supabase().from("workspaces").update(patch).eq("id", id).select().single());
}

export async function listClients(workspaceId: string) {
  return must<Client[]>(await supabase().from("clients").select("*").eq("workspace_id", workspaceId).order("name"));
}

export async function saveClient(client: Partial<Client> & { workspace_id: string; name: string }) {
  return must<Client>(await supabase().from("clients").upsert(client).select().single());
}

export async function deleteClient(id: string) {
  must(await supabase().from("clients").delete().eq("id", id));
}

export async function listItems(workspaceId: string) {
  return must<CatalogItem[]>(await supabase().from("items").select("*").eq("workspace_id", workspaceId).order("name"));
}

export async function saveItem(item: Partial<CatalogItem> & { workspace_id: string; name: string }) {
  return must<CatalogItem>(await supabase().from("items").upsert(item).select().single());
}

export async function deleteItem(id: string) {
  must(await supabase().from("items").delete().eq("id", id));
}

const SUMMARY_COLUMNS =
  "id, workspace_id, kind, number, seq, rev, status, data, share_slug, views, last_viewed_at, accepted_at, accepted_name, created_at, updated_at";

export async function listDocuments(workspaceId: string) {
  return must<DocSummary[]>(
    await supabase()
      .from("documents")
      .select(SUMMARY_COLUMNS)
      .eq("workspace_id", workspaceId)
      .order("updated_at", { ascending: false }),
  );
}

export async function getDocument(id: string) {
  return must<Doc>(await supabase().from("documents").select("*").eq("id", id).single());
}

export async function updateDocument(id: string, patch: Partial<Pick<Doc, "data" | "brand" | "status" | "number">>) {
  return must<Doc>(await supabase().from("documents").update(patch).eq("id", id).select().single());
}

export async function deleteDocument(id: string) {
  must(await supabase().from("documents").delete().eq("id", id));
}

async function nextSeq(workspace: Workspace, kind: DocKind) {
  const start = kind === "quote" ? workspace.settings.quoteStart : workspace.settings.invoiceStart;
  return must<number>(await supabase().rpc("next_doc_seq", { ws: workspace.id, doc_kind: kind, start_at: start }));
}

function patternFor(workspace: Workspace, kind: DocKind) {
  return kind === "quote" ? workspace.settings.quotePattern : workspace.settings.invoicePattern;
}

export async function createDocument(workspace: Workspace, kind: DocKind, from?: Pick<Doc, "kind" | "data">) {
  const seq = await nextSeq(workspace, kind);
  const rev = 1;
  const data = from ? docDataFrom(kind, workspace.settings, from) : newDocData(kind, workspace.settings);
  return must<Doc>(
    await supabase()
      .from("documents")
      .insert({
        workspace_id: workspace.id,
        kind,
        seq,
        rev,
        number: formatDocNumber(patternFor(workspace, kind), seq, rev, new Date()),
        data,
        brand: workspace.brand,
      })
      .select()
      .single(),
  );
}

export async function issueRevision(workspace: Workspace, doc: Doc) {
  must(
    await supabase()
      .from("document_versions")
      .insert({ document_id: doc.id, rev: doc.rev, number: doc.number, data: doc.data, brand: doc.brand }),
  );
  const rev = doc.rev + 1;
  const number = formatDocNumber(patternFor(workspace, doc.kind), doc.seq, rev, new Date(doc.created_at));
  return must<Doc>(
    await supabase()
      .from("documents")
      .update({ rev, number, status: "draft", accepted_at: null, accepted_name: null })
      .eq("id", doc.id)
      .select()
      .single(),
  );
}

export async function listVersions(documentId: string) {
  return must<DocVersion[]>(
    await supabase()
      .from("document_versions")
      .select("*")
      .eq("document_id", documentId)
      .order("rev", { ascending: false }),
  );
}

export async function ensureShareSlug(doc: Doc) {
  if (doc.share_slug) return doc;
  return must<Doc>(
    await supabase()
      .from("documents")
      .update({ share_slug: nanoid(10), status: doc.status === "draft" ? "sent" : doc.status })
      .eq("id", doc.id)
      .select()
      .single(),
  );
}

export async function revokeShareSlug(id: string) {
  return must<Doc>(await supabase().from("documents").update({ share_slug: null }).eq("id", id).select().single());
}
