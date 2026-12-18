-- Teacher-managed resources (links or files) and storage quota meter.
create table if not exists public.teaching_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  level text not null check (level in ('P','T')),
  category text not null default 'Ressource',
  description text,
  url text,
  file_path text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teaching_resources_target_check check (
    (nullif(trim(url),'') is not null) <> (nullif(trim(file_path),'') is not null)
  )
);
alter table public.teaching_resources enable row level security;
grant select, insert, update, delete on public.teaching_resources to authenticated;
drop policy if exists teaching_resources_read on public.teaching_resources;
create policy teaching_resources_read on public.teaching_resources for select to authenticated
  using ((published and public.eleve_autorise()) or public.is_teacher());
drop policy if exists teaching_resources_write on public.teaching_resources;
create policy teaching_resources_write on public.teaching_resources for all to authenticated
  using (public.is_teacher()) with check (public.is_teacher());

insert into storage.buckets (id,name,public,file_size_limit)
values ('teaching-resources','teaching-resources',false,20971520)
on conflict (id) do update set public=false,file_size_limit=20971520;
drop policy if exists teaching_resources_files_read on storage.objects;
create policy teaching_resources_files_read on storage.objects for select to authenticated
  using (bucket_id='teaching-resources' and (public.eleve_autorise() or public.is_teacher()));
drop policy if exists teaching_resources_files_insert on storage.objects;
create policy teaching_resources_files_insert on storage.objects for insert to authenticated
  with check (bucket_id='teaching-resources' and public.is_teacher());
drop policy if exists teaching_resources_files_update on storage.objects;
create policy teaching_resources_files_update on storage.objects for update to authenticated
  using (bucket_id='teaching-resources' and public.is_teacher())
  with check (bucket_id='teaching-resources' and public.is_teacher());
drop policy if exists teaching_resources_files_delete on storage.objects;
create policy teaching_resources_files_delete on storage.objects for delete to authenticated
  using (bucket_id='teaching-resources' and public.is_teacher());

create or replace function public.admin_storage_usage()
returns table(database_bytes bigint, storage_bytes bigint, file_count bigint)
language plpgsql security definer set search_path=public,storage as $$
begin
  if not public.is_teacher() then raise exception 'Accès réservé à l’enseignant'; end if;
  return query select pg_database_size(current_database())::bigint,
    coalesce(sum(nullif(o.metadata->>'size','')::bigint),0)::bigint,
    count(*)::bigint from storage.objects o;
end;
$$;
revoke all on function public.admin_storage_usage() from public;
grant execute on function public.admin_storage_usage() to authenticated;
