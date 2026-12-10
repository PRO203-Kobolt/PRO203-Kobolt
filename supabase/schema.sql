-- Et boligprosjekt, for eksempel Fjordtunet.
create table prosjekter (
  id          text primary key,                 -- brukes i URL-en: boligvelger.html?prosjekt=fjordtunet
  navn        text not null,
  sted        text not null,
  bygg        text not null,
  etasjer     smallint not null check (etasjer > 0),
  bilde       text,
  bilde_alt   text,
  beskrivelse text,
  frist       timestamptz not null,             -- valgfristen, formateres i JavaScript
  ko_plass    smallint                          -- eksempel-kønummer i prototypen
);

-- En leilighet. Hører til ett prosjekt.
create table boliger (
  id             bigint generated always as identity primary key,
  prosjekt_id    text not null references prosjekter (id) on delete cascade,
  kode           text not null,                 -- det kjøperen ser, f.eks. '5A' eller 'P101'
  etasje         smallint not null check (etasje > 0),
  plass          smallint not null check (plass between 0 and 3),  -- kolonne i bygningskartet
  rom            smallint not null,
  areal          smallint not null,             -- m²
  pris           integer not null,              -- innkjøpspris i kr
  markedspris    integer,                       -- anslått markedspris i kr
  sol            text not null check (sol in ('morning', 'day', 'evening')),
  utsikt         text,
  balkong        boolean not null default false,
  prisforklaring text,
  status         text not null default 'ledig' check (status in ('ledig', 'reservert', 'solgt')),
  unique (prosjekt_id, kode),
  unique (prosjekt_id, etasje, plass)
);

-- En kjøpers favoritt. Rangering 1-3 settes når kjøperen rangerer.
-- innsendt er tom til kjøperen sender inn ønskelisten.
-- prosjekt_id fylles ut av databasen fra bolig_id (se triggeren under),
-- så frontend trenger ikke sende den.
create table valg (
  id          bigint generated always as identity primary key,
  bruker_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bolig_id    bigint not null references boliger (id) on delete cascade,
  prosjekt_id text not null references prosjekter (id) on delete cascade,
  rangering   smallint check (rangering between 1 and 3),
  innsendt    timestamptz,
  opprettet   timestamptz not null default now(),
  unique (bruker_id, bolig_id),
  -- Rangeringen er unik per bruker i hvert prosjekt. Deferrable, så to boliger
  -- kan bytte plass i én upsert: regelen sjekkes når setningen er ferdig.
  constraint valg_bruker_id_prosjekt_id_rangering_key
    unique (bruker_id, prosjekt_id, rangering) deferrable initially immediate
);

create index valg_bruker_id_idx on valg (bruker_id);
create index valg_prosjekt_id_idx on valg (prosjekt_id);

-- Setter prosjekt_id fra boligen, så den alltid stemmer med bolig_id.
create or replace function public.valg_sett_prosjekt()
returns trigger language plpgsql set search_path = '' as $$
begin
  select b.prosjekt_id into new.prosjekt_id
  from public.boliger b where b.id = new.bolig_id;
  return new;
end;
$$;

create trigger valg_sett_prosjekt
  before insert or update of bolig_id, prosjekt_id on valg
  for each row execute function public.valg_sett_prosjekt();

-- Tilgang via Data API. Prosjektet er satt opp uten automatisk tilgang,
-- så vi gir bare de rettighetene appen faktisk trenger.
grant select on prosjekter, boliger to anon, authenticated;
grant select, insert, update, delete on valg to authenticated;

-- Row level security (backlog-elementet «Sikkerhet: RLS»).
-- Uten dette kan alle med den offentlige nøkkelen lese og endre alt.
alter table prosjekter enable row level security;
alter table boliger    enable row level security;
alter table valg       enable row level security;

create policy "Alle kan lese prosjekter" on prosjekter
  for select to anon, authenticated using (true);

create policy "Alle kan lese boliger" on boliger
  for select to anon, authenticated using (true);

create policy "Kjøpere ser egne valg" on valg
  for select to authenticated using ((select auth.uid()) = bruker_id);

create policy "Kjøpere lager egne valg" on valg
  for insert to authenticated with check ((select auth.uid()) = bruker_id);

create policy "Kjøpere endrer egne valg" on valg
  for update to authenticated
  using ((select auth.uid()) = bruker_id)
  with check ((select auth.uid()) = bruker_id);

create policy "Kjøpere sletter egne valg" on valg
  for delete to authenticated using ((select auth.uid()) = bruker_id);
