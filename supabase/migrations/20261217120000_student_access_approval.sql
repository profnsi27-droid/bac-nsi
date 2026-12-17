-- Approval workflow for student accounts. Safe to re-run.
alter table public.profiles add column if not exists approved boolean not null default false;
update public.profiles set approved = true where role = 'teacher';

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  notified_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.access_requests enable row level security;

create or replace function public.eleve_autorise()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student' and p.approved);
$$;

create or replace function public.approuver_eleve(eleve_id uuid, autoriser boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Accès réservé à l’enseignant'; end if;
  update public.profiles set approved = autoriser where id = eleve_id and role = 'student';
  if not found then raise exception 'Élève introuvable'; end if;
  update public.access_requests set status = case when autoriser then 'approved' else 'rejected' end where user_id = eleve_id;
end;
$$;
revoke all on function public.approuver_eleve(uuid, boolean) from public;
grant execute on function public.approuver_eleve(uuid, boolean) to authenticated;

drop policy if exists access_requests_own_read on public.access_requests;
create policy access_requests_own_read on public.access_requests for select using (user_id = auth.uid() or public.is_teacher());
drop policy if exists access_requests_teacher_all on public.access_requests;
create policy access_requests_teacher_all on public.access_requests for all using (public.is_teacher()) with check (public.is_teacher());

-- Never let a student grant access to themselves by editing their own profile.
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;

-- Privileged learner data is unavailable until the teacher approves the profile.
drop policy if exists "own results insert" on public.exercise_results;
drop policy if exists "own results read" on public.exercise_results;
drop policy if exists "own results update" on public.exercise_results;
create policy "own results insert" on public.exercise_results for insert with check (student_id = auth.uid() and public.eleve_autorise());
create policy "own results read" on public.exercise_results for select using (student_id = auth.uid() and public.eleve_autorise());
create policy "own results update" on public.exercise_results for update using (student_id = auth.uid() and public.eleve_autorise()) with check (student_id = auth.uid() and public.eleve_autorise());

drop policy if exists "own submissions insert" on public.submissions;
drop policy if exists "own submissions read" on public.submissions;
drop policy if exists "own submissions update" on public.submissions;
create policy "own submissions insert" on public.submissions for insert with check (student_id = auth.uid() and public.eleve_autorise() and exists (select 1 from public.assignments a where a.id = submissions.assignment_id and (a.due_at is null or a.due_at > now())));
create policy "own submissions read" on public.submissions for select using (student_id = auth.uid() and public.eleve_autorise());
create policy "own submissions update" on public.submissions for update using (student_id = auth.uid() and public.eleve_autorise() and exists (select 1 from public.assignments a where a.id = submissions.assignment_id and (a.due_at is null or a.due_at > now()))) with check (student_id = auth.uid() and public.eleve_autorise());

drop policy if exists "own memberships read" on public.class_members;
create policy "own memberships read" on public.class_members for select using (student_id = auth.uid() and public.eleve_autorise());

drop policy if exists "own published grades" on public.grades;
create policy "own published grades" on public.grades for select using (published and public.eleve_autorise() and exists (select 1 from public.submissions s where s.id = grades.submission_id and s.student_id = auth.uid()));

-- Gate uploaded student files too. Keep teacher access intact.
drop policy if exists "student read own files" on storage.objects;
create policy "student read own files" on storage.objects for select using (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text and public.eleve_autorise());
drop policy if exists "student upload own files" on storage.objects;
create policy "student upload own files" on storage.objects for insert with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text and public.eleve_autorise());

-- Preserve the project's existing first-account-is-teacher behavior; later signups
-- become pending students and get a request row.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare assigned_role public.user_role;
begin
  if exists (select 1 from public.profiles where role = 'teacher') then
    assigned_role := 'student'::public.user_role;
  else
    assigned_role := 'teacher'::public.user_role;
  end if;
  insert into public.profiles (id, full_name, role, approved)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), assigned_role, assigned_role = 'teacher')
  on conflict (id) do nothing;
  if assigned_role = 'student' then
    insert into public.access_requests (user_id) values (new.id) on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

-- Create requests for current student accounts as well.
insert into public.access_requests (user_id)
select id from public.profiles where role = 'student'
on conflict (user_id) do nothing;
