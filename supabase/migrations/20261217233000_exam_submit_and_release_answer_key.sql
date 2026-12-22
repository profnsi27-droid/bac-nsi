-- Atomically persist a student's final submission, then release the answer key
-- to that student only. This is the free server-side route for remote exams.
alter table public.copies_examens add column if not exists eleve_id uuid references auth.users(id) on delete set null;
drop policy if exists copies_insert on public.copies_examens;
revoke insert, update, delete on public.copies_examens from authenticated;
grant select on public.copies_examens to authenticated;

drop policy if exists sujets_read on public.sujets_examens;
create policy sujets_read on public.sujets_examens for select using (public.est_enseignant());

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

create or replace function public.soumettre_copie_exam(
  p_id text, p_sujet text, p_code_acces text, p_sujet_titre text,
  p_eleve jsonb, p_reponses jsonb, p_incidents jsonb, p_duree int
) returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare sujet_row public.sujets_examens%rowtype; cle jsonb;
begin
  if auth.uid() is null or not public.eleve_autorise() then raise exception 'Accès élève non autorisé'; end if;
  select * into sujet_row from public.sujets_examens where id=p_sujet and code_acces=p_code_acces and publie=true;
  if not found then raise exception 'Code ou sujet invalide'; end if;
  insert into public.copies_examens(id,sujet,sujet_titre,eleve,eleve_id,reponses,incidents,duree,cree)
  values(p_id,p_sujet,p_sujet_titre,p_eleve,auth.uid(),coalesce(p_reponses,'{}'::jsonb),coalesce(p_incidents,'[]'::jsonb),greatest(0,coalesce(p_duree,0)),now());
  select contenu into cle from public.sujets_examens_corriges where sujet_id=p_sujet;
  return coalesce(cle,'{}'::jsonb);
end;
$$;
revoke all on function public.soumettre_copie_exam(text,text,text,text,jsonb,jsonb,jsonb,int) from public;
grant execute on function public.soumettre_copie_exam(text,text,text,text,jsonb,jsonb,jsonb,int) to authenticated;

create or replace function public.terminer_copie_exam(p_id text,p_note numeric,p_methode text)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'Session requise'; end if;
  update public.copies_examens set note=greatest(0,least(20,p_note)),methode=p_methode
    where id=p_id and eleve_id=auth.uid();
  if not found then raise exception 'Copie introuvable ou non autorisée'; end if;
end;
$$;
revoke all on function public.terminer_copie_exam(text,numeric,text) from public;
grant execute on function public.terminer_copie_exam(text,numeric,text) to authenticated;
