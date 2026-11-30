create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  brand jsonb not null,
  settings jsonb not null,
  created_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  name text not null,
  attn text not null default '',
  address text not null default '',
  gstin text not null default '',
  email text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  name text not null,
  spec text not null default '',
  make text not null default '',
  unit text not null default 'No.',
  rate numeric(14, 2) not null default 0,
  hsn text not null default '',
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces on delete cascade,
  kind text not null check (kind in ('quote', 'invoice')),
  number text not null,
  seq integer not null,
  rev integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'paid')),
  data jsonb not null,
  brand jsonb not null,
  share_slug text unique,
  views integer not null default 0,
  last_viewed_at timestamptz,
  accepted_at timestamptz,
  accepted_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents on delete cascade,
  rev integer not null,
  number text not null,
  data jsonb not null,
  brand jsonb not null,
  created_at timestamptz not null default now()
);

create table public.counters (
  workspace_id uuid not null references public.workspaces on delete cascade,
  kind text not null,
  last integer not null,
  primary key (workspace_id, kind)
);

create index on public.workspaces (owner_id);
create index on public.clients (workspace_id);
create index on public.items (workspace_id);
create index on public.documents (workspace_id, updated_at desc);
create index on public.document_versions (document_id);

create function public.owns_workspace(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.workspaces where id = ws and owner_id = auth.uid());
$$;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger documents_touch before update on public.documents
for each row execute function public.touch_updated_at();

create function public.next_doc_seq(ws uuid, doc_kind text, start_at integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  result integer;
begin
  if not public.owns_workspace(ws) then
    raise exception 'not allowed';
  end if;
  insert into public.counters (workspace_id, kind, last)
  values (ws, doc_kind, greatest(start_at, 1))
  on conflict (workspace_id, kind) do update set last = greatest(public.counters.last + 1, excluded.last)
  returning last into result;
  return result;
end;
$$;

alter table public.workspaces enable row level security;
alter table public.clients enable row level security;
alter table public.items enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.counters enable row level security;

create policy "own workspaces" on public.workspaces
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "own clients" on public.clients
  for all using (public.owns_workspace(workspace_id)) with check (public.owns_workspace(workspace_id));

create policy "own items" on public.items
  for all using (public.owns_workspace(workspace_id)) with check (public.owns_workspace(workspace_id));

create policy "own documents" on public.documents
  for all using (public.owns_workspace(workspace_id)) with check (public.owns_workspace(workspace_id));

create policy "own versions" on public.document_versions
  for all using (
    exists (select 1 from public.documents d where d.id = document_id and public.owns_workspace(d.workspace_id))
  ) with check (
    exists (select 1 from public.documents d where d.id = document_id and public.owns_workspace(d.workspace_id))
  );

create policy "own counters" on public.counters
  for select using (public.owns_workspace(workspace_id));

revoke execute on function public.next_doc_seq(uuid, text, integer) from public, anon;
grant execute on function public.next_doc_seq(uuid, text, integer) to authenticated;

create function public.record_view(slug text) returns void
language sql security definer set search_path = '' as $$
  update public.documents set views = views + 1, last_viewed_at = now() where share_slug = slug;
$$;

revoke execute on function public.record_view(text) from public, anon, authenticated;
grant execute on function public.record_view(text) to service_role;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
