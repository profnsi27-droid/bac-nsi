-- =====================================================================
--  Plateforme BAC NSI — schéma complet de la base Supabase
--  Projet : bneybxldvafdjpbpbgxt (région UE — Irlande), branche principale
-- ---------------------------------------------------------------------
--  Mode d'emploi : Supabase → SQL Editor → New query → coller ce fichier
--  → Run. Le script est idempotent : on peut le relancer sans risque.
--
--  Il crée (ou complète) les tables utilisées par le site :
--    profiles, courses, exercises, exercise_results, assignments,
--    submissions, grades, corrections, classes, class_members, annales,
--    sujets_examens (sujets importés par l'enseignant),
--    copies_examens (copies d'épreuve corrigées).
--  puis les règles d'accès (RLS), le profil automatique à l'inscription,
--  le stockage des copies et un jeu de réglages de départ.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. Profils (un par compte auth.users)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        text not null default 'student' check (role in ('student', 'teacher')),
  approved    boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.profiles add column if not exists approved boolean not null default false;

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  notified_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.access_requests enable row level security;
-- Le rôle authenticated a besoin du privilège SQL SELECT avant que RLS
-- puisse appliquer access_requests_own_read / access_requests_teacher_all.
grant select on table public.access_requests to authenticated;

create or replace function public.approuver_eleve(eleve_id uuid, autoriser boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.est_enseignant() then raise exception 'Accès réservé à l’enseignant'; end if;
  update public.profiles set approved = autoriser where id = eleve_id and role = 'student';
  if not found then raise exception 'Élève introuvable'; end if;
  update public.access_requests set status = case when autoriser then 'approved' else 'rejected' end where user_id = eleve_id;
end;
$$;
revoke all on function public.approuver_eleve(uuid, boolean) from public;
grant execute on function public.approuver_eleve(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------
-- 2. Cours
-- ---------------------------------------------------------------------
create table if not exists public.courses (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  level         text not null default 'terminale',
  chapter_order int  not null default 99,
  summary       text,
  content       text,
  published     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Ressources complémentaires par parcours : URL externe ou fichier privé.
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
create policy teaching_resources_read on public.teaching_resources for select using ((published and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists teaching_resources_write on public.teaching_resources;
create policy teaching_resources_write on public.teaching_resources for all using (public.est_enseignant()) with check (public.est_enseignant());

-- ---------------------------------------------------------------------
-- 3. Exercices interactifs et résultats
-- ---------------------------------------------------------------------
create table if not exists public.exercises (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid references public.courses(id) on delete set null,
  title       text not null,
  kind        text not null default 'qcm' check (kind in ('qcm', 'short', 'code', 'python', 'sql')),
  statement   text,
  data        jsonb not null default '{}'::jsonb,
  explanation text,
  published   boolean not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists exercises_course_idx on public.exercises(course_id);

create table if not exists public.exercise_results (
  student_id      uuid not null references public.profiles(id) on delete cascade,
  exercise_id     uuid not null references public.exercises(id) on delete cascade,
  attempts        int  not null default 0,
  solved          boolean not null default false,
  last_at         timestamptz,
  first_solved_at timestamptz,
  primary key (student_id, exercise_id)
);

-- ---------------------------------------------------------------------
-- 4. Devoirs, dépôts et notes
-- ---------------------------------------------------------------------
create table if not exists public.assignments (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  kind           text not null default 'devoir',
  level          text,
  class_id       uuid,
  statement      text,
  grading_scheme text,
  due_at         timestamptz,
  published      boolean not null default true,
  created_at     timestamptz not null default now()
);

create table if not exists public.classes (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id   uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  primary key (class_id, student_id)
);

create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id    uuid not null references public.profiles(id) on delete cascade,
  answers       jsonb not null default '{}'::jsonb,
  file_path     text,
  created_at    timestamptz not null default now(),
  unique (assignment_id, student_id)
);

create table if not exists public.grades (
  submission_id uuid primary key references public.submissions(id) on delete cascade,
  score         numeric(4, 2),
  comment       text,
  published     boolean not null default false,
  updated_at    timestamptz not null default now()
);

create table if not exists public.corrections (
  assignment_id uuid primary key references public.assignments(id) on delete cascade,
  content       text,
  published     boolean not null default false,
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. Annales du bac (catalogue des PDF officiels)
-- ---------------------------------------------------------------------
create table if not exists public.annales (
  id           uuid primary key default gen_random_uuid(),
  annee_bac    int  not null,
  centre       text not null,
  date_epreuve date,
  variante     text,
  sujet_url    text,
  corrections  jsonb not null default '[]'::jsonb,
  source_url   text,
  contenu      text,
  published    boolean not null default true,
  created_at   timestamptz not null default now()
);
create index if not exists annales_session_idx on public.annales(annee_bac desc, centre);

-- ---------------------------------------------------------------------
-- 6. Sujets importés par l'enseignant (espace élèves, 3 h 30)
--    `contenu` contient le sujet complet en JSON : énoncés, barème,
--    corrigé et mots-clés de correction.
-- ---------------------------------------------------------------------
create table if not exists public.sujets_examens (
  id           text primary key,
  titre        text not null,
  matiere      text default 'NSI',
  classe       text,
  duree        int  default 210,
  code_acces   text unique,
  contenu      jsonb not null,
  publie       boolean not null default false,
  avec_corrige boolean not null default false,
  cree         timestamptz not null default now()
);
create index if not exists sujets_examens_publie_idx on public.sujets_examens(publie);
create unique index if not exists sujets_examens_code_acces_uidx on public.sujets_examens(code_acces) where code_acces is not null;

-- Corrigés conservés séparément : jamais inclus dans le contenu lisible élève.
create table if not exists public.sujets_examens_corriges (
  sujet_id text primary key references public.sujets_examens(id) on delete cascade,
  contenu jsonb not null,
  modifie timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 7. Copies d'épreuve corrigées (note, réponses, surveillance)
-- ---------------------------------------------------------------------
grant select, insert, update, delete on public.sujets_examens to authenticated;
grant select, insert, update, delete on public.sujets_examens_corriges to authenticated;

create table if not exists public.copies_examens (
  id          text primary key,
  sujet       text not null,
  sujet_titre text,
  eleve       jsonb,
  note        numeric(4, 2),
  methode     text,
  reponses    jsonb,
  incidents   jsonb,
  duree       int,
  cree        timestamptz not null default now(),
  eleve_id    uuid references auth.users(id) on delete set null
);
create index if not exists copies_examens_sujet_idx on public.copies_examens(sujet, cree desc);
grant select on public.copies_examens to authenticated;
revoke insert, update, delete on public.copies_examens from authenticated;

-- =====================================================================
--  Règles d'accès (Row Level Security)
-- =====================================================================
alter table public.profiles          enable row level security;
alter table public.courses           enable row level security;
alter table public.exercises         enable row level security;
alter table public.exercise_results  enable row level security;
alter table public.assignments       enable row level security;
alter table public.classes           enable row level security;
alter table public.class_members     enable row level security;
alter table public.submissions       enable row level security;
alter table public.grades            enable row level security;
alter table public.corrections       enable row level security;
alter table public.annales           enable row level security;
alter table public.sujets_examens    enable row level security;
alter table public.sujets_examens_corriges enable row level security;
alter table public.copies_examens    enable row level security;

-- Est-on enseignant ? (fonction en security definer pour éviter la récursion)
create or replace function public.est_enseignant()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher');
$$;

create or replace function public.eleve_autorise()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'student' and p.approved);
$$;

create or replace function public.sujet_exam_par_code(p_code text)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare sujet public.sujets_examens%rowtype;
begin
  if auth.uid() is null or not public.eleve_autorise() then raise exception 'Accès élève non autorisé'; end if;
  select * into sujet from public.sujets_examens where code_acces=p_code and publie=true;
  if not found then raise exception 'Code invalide ou sujet indisponible'; end if;
  return to_jsonb(sujet);
end; $$;
revoke all on function public.sujet_exam_par_code(text) from public;
grant execute on function public.sujet_exam_par_code(text) to authenticated;

create or replace function public.soumettre_copie_exam(p_id text,p_sujet text,p_code_acces text,p_sujet_titre text,p_eleve jsonb,p_reponses jsonb,p_incidents jsonb,p_duree int)
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare sujet_row public.sujets_examens%rowtype; cle jsonb;
begin
  if auth.uid() is null or not public.eleve_autorise() then raise exception 'Accès élève non autorisé'; end if;
  select * into sujet_row from public.sujets_examens where id=p_sujet and code_acces=p_code_acces and publie=true;
  if not found then raise exception 'Code ou sujet invalide'; end if;
  insert into public.copies_examens(id,sujet,sujet_titre,eleve,eleve_id,reponses,incidents,duree,cree)
  values(p_id,p_sujet,p_sujet_titre,p_eleve,auth.uid(),coalesce(p_reponses,'{}'::jsonb),coalesce(p_incidents,'[]'::jsonb),greatest(0,coalesce(p_duree,0)),now());
  select contenu into cle from public.sujets_examens_corriges where sujet_id=p_sujet;
  return coalesce(cle,'{}'::jsonb);
end; $$;
revoke all on function public.soumettre_copie_exam(text,text,text,text,jsonb,jsonb,jsonb,int) from public;
grant execute on function public.soumettre_copie_exam(text,text,text,text,jsonb,jsonb,jsonb,int) to authenticated;

create or replace function public.terminer_copie_exam(p_id text,p_note numeric,p_methode text)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Session requise'; end if;
  update public.copies_examens set note=greatest(0,least(20,p_note)),methode=p_methode where id=p_id and eleve_id=auth.uid();
  if not found then raise exception 'Copie introuvable ou non autorisée'; end if;
end; $$;
revoke all on function public.terminer_copie_exam(text,numeric,text) from public;
grant execute on function public.terminer_copie_exam(text,numeric,text) to authenticated;

drop policy if exists access_requests_own_read on public.access_requests;
create policy access_requests_own_read on public.access_requests for select using (user_id = auth.uid() or public.est_enseignant());
drop policy if exists access_requests_teacher_all on public.access_requests;
create policy access_requests_teacher_all on public.access_requests for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Profiles : chacun lit son profil ; seuls les champs non privilégiés sont modifiables.
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;
drop policy if exists prof_self_read on public.profiles;
create policy prof_self_read on public.profiles for select using (id = auth.uid() or public.est_enseignant());
drop policy if exists prof_self_write on public.profiles;
create policy prof_self_write on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists prof_self_insert on public.profiles;
create policy prof_self_insert on public.profiles for insert with check (id = auth.uid());

-- Contenus réservés aux comptes élèves approuvés (ou à l’enseignant).
drop policy if exists "published courses" on public.courses;
drop policy if exists courses_read on public.courses;
create policy courses_read on public.courses for select using ((published and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists courses_write on public.courses;
create policy courses_write on public.courses for all using (public.est_enseignant()) with check (public.est_enseignant());

drop policy if exists "published exercises" on public.exercises;
drop policy if exists exercises_read on public.exercises;
create policy exercises_read on public.exercises for select using ((published and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists exercises_write on public.exercises;
create policy exercises_write on public.exercises for all using (public.est_enseignant()) with check (public.est_enseignant());

drop policy if exists "annales publiques" on public.annales;
drop policy if exists annales_read on public.annales;
create policy annales_read on public.annales for select using ((published and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists annales_write on public.annales;
create policy annales_write on public.annales for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Exercices : chaque élève ne voit et n'écrit que ses propres résultats.
drop policy if exists results_own on public.exercise_results;
-- Remove earlier project policy names too; permissive RLS policies are OR-combined.
drop policy if exists "own results insert" on public.exercise_results;
drop policy if exists "own results read" on public.exercise_results;
drop policy if exists "own results update" on public.exercise_results;
create policy results_own on public.exercise_results for all
  using ((student_id = auth.uid() and public.eleve_autorise()) or public.est_enseignant())
  with check ((student_id = auth.uid() and public.eleve_autorise()) or public.est_enseignant());

-- Devoirs : visibles s'ils sont publiés, gestion par l'enseignant.
drop policy if exists "assignments for class" on public.assignments;
drop policy if exists "public bac subjects" on public.assignments;
drop policy if exists assignments_read on public.assignments;
create policy assignments_read on public.assignments for select using ((published and public.eleve_autorise() and (class_id is null or exists (select 1 from public.class_members m where m.class_id=assignments.class_id and m.student_id=auth.uid()))) or public.est_enseignant());
drop policy if exists assignments_write on public.assignments;
create policy assignments_write on public.assignments for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Classes et membres : lecture par l'enseignant et par les élèves concernés.
drop policy if exists classes_read on public.classes;
create policy classes_read on public.classes for select using (public.est_enseignant() or exists (
  select 1 from public.class_members m where m.class_id = classes.id and m.student_id = auth.uid()));
drop policy if exists classes_write on public.classes;
create policy classes_write on public.classes for all using (public.est_enseignant()) with check (public.est_enseignant());

drop policy if exists members_read on public.class_members;
drop policy if exists "own memberships read" on public.class_members;
create policy members_read on public.class_members for select using ((student_id = auth.uid() and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists members_write on public.class_members;
create policy members_write on public.class_members for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Dépôts : l'élève voit et dépose le sien, l'enseignant voit tout.
drop policy if exists submissions_own on public.submissions;
drop policy if exists "own submissions insert" on public.submissions;
drop policy if exists "own submissions read" on public.submissions;
drop policy if exists "own submissions update" on public.submissions;
create policy submissions_own on public.submissions for all
  using ((student_id = auth.uid() and public.eleve_autorise()) or public.est_enseignant())
  with check ((student_id = auth.uid() and public.eleve_autorise()) or public.est_enseignant());

-- Notes et corrections : publiées = visibles par l'élève, gestion par l'enseignant.
drop policy if exists grades_read on public.grades;
drop policy if exists "own published grades" on public.grades;
create policy grades_read on public.grades for select using (public.est_enseignant() or (published and exists (select 1 from public.submissions s where s.id = grades.submission_id and s.student_id = auth.uid() and public.eleve_autorise())));
drop policy if exists grades_write on public.grades;
create policy grades_write on public.grades for all using (public.est_enseignant()) with check (public.est_enseignant());

drop policy if exists "published corrections" on public.corrections;
drop policy if exists corrections_read on public.corrections;
create policy corrections_read on public.corrections for select using ((published and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists corrections_write on public.corrections;
create policy corrections_write on public.corrections for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Sujets importés : les élèves lisent les sujets publiés, l'enseignant publie.
drop policy if exists sujets_read on public.sujets_examens;
create policy sujets_read on public.sujets_examens for select using (public.est_enseignant());
drop policy if exists sujets_write on public.sujets_examens;
create policy sujets_write on public.sujets_examens for all using (public.est_enseignant()) with check (public.est_enseignant());
drop policy if exists sujets_examens_corriges_teacher_only on public.sujets_examens_corriges;
create policy sujets_examens_corriges_teacher_only on public.sujets_examens_corriges for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Copies d'épreuve : dépôt via RPC authentifiée, lecture réservée aux enseignants.
drop policy if exists copies_insert on public.copies_examens;
drop policy if exists copies_read on public.copies_examens;
create policy copies_read on public.copies_examens for select using (public.est_enseignant());

-- =====================================================================
--  Profil créé automatiquement à l'inscription
-- =====================================================================
create or replace function public.nouveau_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;
  insert into public.access_requests (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.nouveau_profil();

-- Rejeu sur une base existante : crée les profils manquants.
insert into public.profiles (id, full_name)
select u.id, coalesce(u.raw_user_meta_data->>'full_name', u.email) from auth.users u
on conflict (id) do nothing;
insert into public.access_requests (user_id)
select p.id from public.profiles p where p.role = 'student'
on conflict (user_id) do nothing;
update public.profiles set approved = true where role = 'teacher';

-- =====================================================================
--  Stockage des copies déposées (bucket « submissions »)
-- =====================================================================
insert into storage.buckets (id, name, public) values ('submissions', 'submissions', false)
on conflict (id) do nothing;

drop policy if exists submissions_files_own on storage.objects;
drop policy if exists "student read own files" on storage.objects;
drop policy if exists "student upload own files" on storage.objects;
create policy submissions_files_own on storage.objects for all
  using (bucket_id = 'submissions' and ((owner = auth.uid() and public.eleve_autorise()) or public.est_enseignant()))
  with check (bucket_id = 'submissions' and ((owner = auth.uid() and public.eleve_autorise()) or public.est_enseignant()));

-- Stockage privé des fichiers de ressources (jusqu’à 20 Mo par fichier).
insert into storage.buckets (id,name,public,file_size_limit)
values ('teaching-resources','teaching-resources',false,20971520)
on conflict (id) do update set public=false,file_size_limit=20971520;
drop policy if exists teaching_resources_files_read on storage.objects;
create policy teaching_resources_files_read on storage.objects for select to authenticated
  using (bucket_id='teaching-resources' and (public.eleve_autorise() or public.est_enseignant()));
drop policy if exists teaching_resources_files_insert on storage.objects;
create policy teaching_resources_files_insert on storage.objects for insert to authenticated
  with check (bucket_id='teaching-resources' and public.est_enseignant());
drop policy if exists teaching_resources_files_update on storage.objects;
create policy teaching_resources_files_update on storage.objects for update to authenticated
  using (bucket_id='teaching-resources' and public.est_enseignant())
  with check (bucket_id='teaching-resources' and public.est_enseignant());
drop policy if exists teaching_resources_files_delete on storage.objects;
create policy teaching_resources_files_delete on storage.objects for delete to authenticated
  using (bucket_id='teaching-resources' and public.est_enseignant());

create or replace function public.admin_storage_usage()
returns table(database_bytes bigint, storage_bytes bigint, file_count bigint)
language plpgsql security definer set search_path=public,storage as $$
begin
  if not public.est_enseignant() then raise exception 'Accès réservé à l’enseignant'; end if;
  return query select pg_database_size(current_database())::bigint,
    coalesce(sum(nullif(o.metadata->>'size','')::bigint),0)::bigint,
    count(*)::bigint from storage.objects o;
end;
$$;
revoke all on function public.admin_storage_usage() from public;
grant execute on function public.admin_storage_usage() to authenticated;

-- =====================================================================
--  Fin. Vérification rapide : les tables doivent apparaître dans
--  Table Editor ; « Authentication → Users » crée un profil à chaque
--  inscription ; pour être enseignant :
--    update public.profiles set role = 'teacher' where full_name ilike '%votre nom%';
-- =====================================================================

-- ---------------------------------------------------------------------
-- 10. Séries d'exercices Terminale
-- ---------------------------------------------------------------------
create table if not exists public.exercise_series (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  module text not null,
  level text not null default 'T' check (level = 'T'),
  exercise_ids jsonb not null default '[]'::jsonb,
  pdf_exercises jsonb not null default '[]'::jsonb,
  pdf_path text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.exercise_series add column if not exists pdf_path text;
alter table public.exercise_series add column if not exists pdf_exercises jsonb not null default '[]'::jsonb;
create table if not exists public.exercise_series_attempts (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.exercise_series(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  selected_ids jsonb not null default '[]'::jsonb,
  answers jsonb not null default '{}'::jsonb,
  incidents jsonb not null default '[]'::jsonb,
  score numeric(5,2),
  max_score numeric(5,2),
  report jsonb,
  submitted_at timestamptz not null default now()
);
alter table public.exercise_series enable row level security;
alter table public.exercise_series_attempts enable row level security;
grant select, insert, update, delete on public.exercise_series to authenticated;
grant select, insert, update, delete on public.exercise_series_attempts to authenticated;
drop policy if exists exercise_series_read on public.exercise_series;
create policy exercise_series_read on public.exercise_series for select using ((published and public.eleve_autorise()) or teacher_id = auth.uid() or public.est_enseignant());
drop policy if exists exercise_series_write on public.exercise_series;
create policy exercise_series_write on public.exercise_series for all using (public.est_enseignant()) with check (public.est_enseignant());
drop policy if exists exercise_series_attempt_read on public.exercise_series_attempts;
create policy exercise_series_attempt_read on public.exercise_series_attempts for select using (student_id = auth.uid() or public.est_enseignant());
drop policy if exists exercise_series_attempt_insert on public.exercise_series_attempts;
create policy exercise_series_attempt_insert on public.exercise_series_attempts for insert with check (student_id = auth.uid() and exists (select 1 from public.exercise_series s where s.id = series_id and s.published));
