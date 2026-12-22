-- Numeric subject code used by the student access form.
alter table public.sujets_examens add column if not exists code_acces text;
create unique index if not exists sujets_examens_code_acces_uidx
  on public.sujets_examens(code_acces) where code_acces is not null;
