alter table public.profiles add column documents_created integer not null default 0;

update public.profiles p
set documents_created = (
  select count(*) from public.documents d join public.workspaces w on w.id = d.workspace_id where w.owner_id = p.user_id
);

create function public.count_created_document() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
  set documents_created = documents_created + 1
  where user_id = (select owner_id from public.workspaces where id = new.workspace_id);
  return new;
end;
$$;

create trigger documents_count_created after insert on public.documents
for each row execute function public.count_created_document();

create or replace function public.trial_documents_left() returns integer
language sql stable security definer set search_path = '' as $$
  select case
    when p.status = 'trial' then greatest((select trial_doc_limit from public.app_settings where id) - p.documents_created, 0)
    else null
  end
  from public.profiles p
  where p.user_id = auth.uid();
$$;
