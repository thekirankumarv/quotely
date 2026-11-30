insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('brand', 'brand', true, 1048576, array['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml'])
on conflict (id) do nothing;

create policy "brand images: owner uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'brand' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "brand images: owner updates" on storage.objects
  for update to authenticated
  using (bucket_id = 'brand' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "brand images: owner deletes" on storage.objects
  for delete to authenticated
  using (bucket_id = 'brand' and (storage.foldername(name))[1] = auth.uid()::text);

create table public.app_settings (
  id boolean primary key default true check (id),
  signup_mode text not null default 'invite' check (signup_mode in ('open', 'invite')),
  trial_doc_limit integer not null default 3 check (trial_doc_limit >= 0),
  admin_emails text[] not null default '{}'
);

insert into public.app_settings (admin_emails)
values (array['dev.buildmode@gmail.com', 'thekirankumarv@gmail.com', 'thekirankumarv19@gmail.com']);

create table public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null default '',
  status text not null default 'pending' check (status in ('pending', 'trial', 'approved', 'blocked')),
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table public.invited_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

create table public.blocked_email_domains (
  domain text primary key
);

alter table public.app_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.invited_emails enable row level security;
alter table public.blocked_email_domains enable row level security;

create policy "read own profile" on public.profiles for select using (user_id = auth.uid());

create function public.email_domain_blocked(addr text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.blocked_email_domains b
    where lower(split_part(trim(addr), '@', 2)) = b.domain
       or lower(split_part(trim(addr), '@', 2)) like '%.' || b.domain
  );
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  settings public.app_settings;
  is_admin_email boolean;
  is_invited boolean;
begin
  if public.email_domain_blocked(new.email) then
    raise exception 'disposable_email' using hint = 'Temporary email addresses are not allowed';
  end if;

  select * into settings from public.app_settings where id;
  is_admin_email := lower(new.email) = any (select lower(e) from unnest(settings.admin_emails) e);
  is_invited := exists (select 1 from public.invited_emails i where i.email = lower(new.email));

  insert into public.profiles (user_id, email, full_name, status, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    case
      when is_admin_email or is_invited then 'approved'
      when settings.signup_mode = 'open' then 'trial'
      else 'pending'
    end,
    case when is_admin_email then 'admin' else 'user' end
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (user_id, email, status, role)
select u.id, lower(u.email), 'approved',
  case when lower(u.email) = any (select lower(e) from unnest((select admin_emails from public.app_settings)) e) then 'admin' else 'user' end
from auth.users u
on conflict (user_id) do nothing;

create function public.my_status() returns text
language sql stable security definer set search_path = '' as $$
  select status from public.profiles where user_id = auth.uid();
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'admin' and status = 'approved');
$$;

create function public.can_use_app() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_status() in ('trial', 'approved'), false);
$$;

create or replace function public.owns_workspace(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.can_use_app() and exists (select 1 from public.workspaces where id = ws and owner_id = auth.uid());
$$;

drop policy "own workspaces" on public.workspaces;
create policy "own workspaces" on public.workspaces
  for all using (owner_id = auth.uid() and public.can_use_app())
  with check (owner_id = auth.uid() and public.can_use_app());

create function public.enforce_trial_workspace_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_status() = 'trial' and exists (select 1 from public.workspaces where owner_id = new.owner_id) then
    raise exception 'trial_company_limit' using hint = 'Trial accounts can set up one company';
  end if;
  return new;
end;
$$;

create trigger workspaces_trial_limit before insert on public.workspaces
for each row execute function public.enforce_trial_workspace_limit();

create function public.trial_documents_left() returns integer
language sql stable security definer set search_path = '' as $$
  select case
    when public.my_status() = 'trial' then greatest(
      (select trial_doc_limit from public.app_settings where id)
      - (select count(*)::integer from public.documents d join public.workspaces w on w.id = d.workspace_id where w.owner_id = auth.uid()),
      0)
    else null
  end;
$$;

create function public.enforce_trial_document_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if public.trial_documents_left() = 0 then
    raise exception 'trial_document_limit' using hint = 'Trial document limit reached';
  end if;
  return new;
end;
$$;

create trigger documents_trial_limit before insert on public.documents
for each row execute function public.enforce_trial_document_limit();

create function public.enforce_share_permission() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.share_slug is not null and new.share_slug is distinct from old.share_slug
     and coalesce(public.my_status(), '') <> 'approved' then
    raise exception 'share_not_allowed' using hint = 'Sharing unlocks after your account is approved';
  end if;
  return new;
end;
$$;

create trigger documents_share_permission before update on public.documents
for each row execute function public.enforce_share_permission();

create or replace function public.next_doc_seq(ws uuid, doc_kind text, start_at integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  result integer;
begin
  if not public.owns_workspace(ws) then
    raise exception 'not allowed';
  end if;
  if public.trial_documents_left() = 0 then
    raise exception 'trial_document_limit' using hint = 'Trial document limit reached';
  end if;
  insert into public.counters (workspace_id, kind, last)
  values (ws, doc_kind, greatest(start_at, 1))
  on conflict (workspace_id, kind) do update set last = greatest(public.counters.last + 1, excluded.last)
  returning last into result;
  return result;
end;
$$;

create function public.usage_stats() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'database_bytes', pg_database_size(current_database()),
    'storage_bytes', coalesce((select sum((metadata ->> 'size')::bigint) from storage.objects), 0),
    'users', (select count(*) from public.profiles),
    'documents', (select count(*) from public.documents)
  );
$$;

revoke execute on function public.usage_stats() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.usage_stats() to service_role;
grant execute on function public.trial_documents_left() to authenticated;
grant select on public.profiles to authenticated;
grant all on public.app_settings, public.profiles, public.invited_emails, public.blocked_email_domains to service_role;
insert into public.blocked_email_domains (domain) values
  ('10minutemail.com'),
  ('10minutemail.net'),
  ('20minutemail.com'),
  ('33mail.com'),
  ('anonaddy.me'),
  ('burnermail.io'),
  ('byom.de'),
  ('dispostable.com'),
  ('discard.email'),
  ('dropmail.me'),
  ('emailondeck.com'),
  ('emailfake.com'),
  ('fakeinbox.com'),
  ('fakemail.net'),
  ('getairmail.com'),
  ('getnada.com'),
  ('guerrillamail.biz'),
  ('guerrillamail.com'),
  ('guerrillamail.de'),
  ('guerrillamail.net'),
  ('guerrillamail.org'),
  ('guerrillamailblock.com'),
  ('harakirimail.com'),
  ('inboxbear.com'),
  ('inboxkitten.com'),
  ('jetable.org'),
  ('mail.tm'),
  ('mail-temp.com'),
  ('mailcatch.com'),
  ('maildrop.cc'),
  ('mailinator.com'),
  ('mailinator.net'),
  ('mailnesia.com'),
  ('mailpoof.com'),
  ('mintemail.com'),
  ('moakt.com'),
  ('mohmal.com'),
  ('mytemp.email'),
  ('nada.email'),
  ('sharklasers.com'),
  ('spam4.me'),
  ('spambox.us'),
  ('spamgourmet.com'),
  ('temp-mail.io'),
  ('temp-mail.org'),
  ('tempail.com'),
  ('tempinbox.com'),
  ('tempmail.com'),
  ('tempmail.dev'),
  ('tempmail.net'),
  ('tempmail.plus'),
  ('tempmailo.com'),
  ('tempr.email'),
  ('throwawaymail.com'),
  ('tmail.ws'),
  ('tmpmail.net'),
  ('tmpmail.org'),
  ('trashmail.com'),
  ('trashmail.de'),
  ('trashmail.net'),
  ('yopmail.com'),
  ('yopmail.fr'),
  ('yopmail.net'),
  ('emailnator.com'),
  ('1secmail.com'),
  ('1secmail.net'),
  ('1secmail.org'),
  ('fexpost.com'),
  ('fextemp.com'),
  ('linshiyouxiang.net'),
  ('minuteinbox.com'),
  ('mailbox.in.ua'),
  ('smailpro.com'),
  ('tempmailaddress.com'),
  ('temporarymail.com'),
  ('crazymailing.com'),
  ('emailtemporanea.net'),
  ('correotemporal.org')
on conflict do nothing;
