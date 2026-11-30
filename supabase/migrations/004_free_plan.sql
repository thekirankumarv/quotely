drop trigger if exists workspaces_trial_limit on public.workspaces;
drop trigger if exists documents_trial_limit on public.documents;
drop trigger if exists documents_share_permission on public.documents;
drop trigger if exists documents_count_created on public.documents;
drop function if exists public.enforce_trial_workspace_limit();
drop function if exists public.enforce_trial_document_limit();
drop function if exists public.enforce_share_permission();
drop function if exists public.count_created_document();

create or replace function public.next_doc_seq(ws uuid, doc_kind text, start_at integer) returns integer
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

drop function if exists public.trial_documents_left();
alter table public.profiles drop column if exists documents_created;
alter table public.app_settings drop column if exists trial_doc_limit;

alter table public.profiles drop constraint profiles_status_check;
update public.profiles set status = 'free' where status in ('pending', 'trial');
alter table public.profiles alter column status set default 'free';
alter table public.profiles add constraint profiles_status_check check (status in ('free', 'approved', 'blocked'));

alter table public.app_settings drop column signup_mode;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  is_admin_email boolean;
  is_invited boolean;
begin
  if public.email_domain_blocked(new.email) then
    raise exception 'disposable_email' using hint = 'Temporary email addresses are not allowed';
  end if;

  is_admin_email := lower(new.email) = any (
    select lower(e) from unnest((select admin_emails from public.app_settings where id)) e
  );
  is_invited := exists (select 1 from public.invited_emails i where i.email = lower(new.email));

  insert into public.profiles (user_id, email, full_name, status, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    case when is_admin_email or is_invited then 'approved' else 'free' end,
    case when is_admin_email then 'admin' else 'user' end
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create or replace function public.can_use_app() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_status() = 'approved', false);
$$;

drop policy "brand images: owner uploads" on storage.objects;
create policy "brand images: owner uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'brand' and (storage.foldername(name))[1] = auth.uid()::text and public.can_use_app());

drop policy "brand images: owner updates" on storage.objects;
create policy "brand images: owner updates" on storage.objects
  for update to authenticated
  using (bucket_id = 'brand' and (storage.foldername(name))[1] = auth.uid()::text and public.can_use_app());

create table public.premium_requests (
  user_id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text not null default '',
  phone text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);

alter table public.premium_requests enable row level security;
grant all on public.premium_requests to service_role;
