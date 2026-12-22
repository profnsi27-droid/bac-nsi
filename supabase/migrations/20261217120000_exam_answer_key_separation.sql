-- Base exam tables were not present on the live project; provision them here.
create table if not exists public.sujets_examens (
  id text primary key,
  titre text not null,
  matiere text default 'NSI',
  classe text,
  duree int default 210,
  contenu jsonb not null,
  publie boolean not null default false,
  avec_corrige boolean not null default false,
  cree timestamptz not null default now()
);
create index if not exists sujets_examens_publie_idx on public.sujets_examens(publie);
create table if not exists public.copies_examens (
  id text primary key,
  sujet text not null,
  sujet_titre text,
  eleve jsonb,
  note numeric(4,2),
  methode text,
  reponses jsonb,
  incidents jsonb,
  duree int,
  cree timestamptz not null default now()
);
create index if not exists copies_examens_sujet_idx on public.copies_examens(sujet, cree desc);
grant select, insert, update, delete on public.sujets_examens to authenticated;
grant select, insert on public.copies_examens to authenticated;
create or replace function public.est_enseignant()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher');
$$;
alter table public.sujets_examens enable row level security;
alter table public.copies_examens enable row level security;
drop policy if exists sujets_read on public.sujets_examens;
create policy sujets_read on public.sujets_examens for select using ((publie and public.eleve_autorise()) or public.est_enseignant());
drop policy if exists sujets_write on public.sujets_examens;
create policy sujets_write on public.sujets_examens for all using (public.est_enseignant()) with check (public.est_enseignant());
drop policy if exists copies_insert on public.copies_examens;
create policy copies_insert on public.copies_examens for insert with check (public.eleve_autorise());
drop policy if exists copies_read on public.copies_examens;
create policy copies_read on public.copies_examens for select using (public.est_enseignant());

-- Keep teacher answer keys out of the student-readable exam rows.
create table if not exists public.sujets_examens_corriges (
  sujet_id text primary key references public.sujets_examens(id) on delete cascade,
  contenu jsonb not null,
  modifie timestamptz not null default now()
);
grant select, insert, update, delete on public.sujets_examens_corriges to authenticated;
alter table public.sujets_examens_corriges enable row level security;
drop policy if exists sujets_examens_corriges_teacher_only on public.sujets_examens_corriges;
create policy sujets_examens_corriges_teacher_only on public.sujets_examens_corriges
  for all using (public.est_enseignant()) with check (public.est_enseignant());

-- Migrate existing published subjects: copy answers to the private table and
-- remove every answer-derived field from public JSON before student reads.
do $$
declare r record; q jsonb; private_q jsonb; public_q jsonb; private_questions jsonb; public_questions jsonb;
begin
  for r in select id, contenu from public.sujets_examens loop
    private_questions := '[]'::jsonb;
    public_questions := '[]'::jsonb;
    for q in select value from jsonb_array_elements(coalesce(r.contenu->'questions', '[]'::jsonb)) loop
      private_q := jsonb_build_object('id', q->>'id', 'answer', coalesce(q->'answer', '""'::jsonb), 'keywords', coalesce(q->'keywords', '[]'::jsonb), 'groups', coalesce(q->'groups', '[]'::jsonb));
      private_questions := private_questions || jsonb_build_array(private_q);
      public_q := q - 'answer' - 'keywords' - 'groups';
      public_questions := public_questions || jsonb_build_array(public_q);
    end loop;
    if coalesce((r.contenu->>'avec_corrige')::boolean, false) or exists (
      select 1 from jsonb_array_elements(coalesce(r.contenu->'questions', '[]'::jsonb)) as elem(value) where coalesce(elem.value->>'answer','') <> ''
    ) then
      insert into public.sujets_examens_corriges(sujet_id, contenu)
      values (r.id, jsonb_build_object('questions', private_questions, 'corrige_texte', coalesce(r.contenu->'corrige_texte', '""'::jsonb)))
      on conflict (sujet_id) do nothing;
    end if;
    update public.sujets_examens
      set contenu = (coalesce(r.contenu, '{}'::jsonb) - 'corrige_texte' - 'avec_corrige') || jsonb_build_object('questions', public_questions, 'avec_corrige', false)
      where id = r.id;
  end loop;
end $$;
