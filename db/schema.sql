-- Buchfabrik – Datenmodell v0.2 (PostgreSQL)
-- Hierarchie: Mandant → Projekt (Themenwelt + Wissensbasis) → Produkte (Buch, Workbook, Kartenspiel, Kalender ...)
-- Mandantenfähigkeit: jede fachliche Tabelle trägt tenant_id, Row-Level Security erzwingt die Trennung.

create table tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'starter',          -- Tarif
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  display_name text
);

create table memberships (
  tenant_id uuid references tenants(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  role text not null check (role in ('inhaber','autor','lektor','leser')),
  primary key (tenant_id, user_id)
);

create table style_profiles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  settings jsonb not null,        -- Ansprache, Tonalität, Satzlänge, Humor ...
  samples text[] default '{}',    -- eigene Textproben
  banned_phrases text[] default '{}'
);

-- Wer ist der Mandant? (Onboarding durch den Mandanten-Lotsen)
create table tenant_profiles (
  tenant_id uuid primary key references tenants(id) on delete cascade,
  who_am_i text,                  -- Person / Unternehmen, Rolle, Expertise
  offer text,                     -- was ich anbiete
  goals jsonb,                    -- Ziele (Sichtbarkeit, Leads, Umsatz, Expertenstatus ...)
  target_groups jsonb,            -- grundsätzliche Zielgruppen
  website text
);

-- Markenpaket: Farben, Schriften, Logos, Fotos, Signaturelemente (z. B. „Lotsentipp“), Regeln
create table brand_kits (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  colors jsonb,                   -- [{name:'Dunkelblau', hex:'#0D1B2A', rolle:'Text'}]
  fonts jsonb,
  assets jsonb,                   -- Verweise auf Logos und Originalfotos
  signature_elements jsonb,       -- wiederkehrende Elemente
  rules text[]                    -- verbindliche Gestaltungsregeln
);

-- Projekt = Themenwelt, z. B. „8×8-ResonanzSystem“
create table projects (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  idea text,
  modules jsonb,                  -- z. B. 8 Resonanz-Elemente (Anker … Hafen)
  brand_kit_id uuid references brand_kits(id),
  created_at timestamptz not null default now()
);

-- Wissensbasis des Projekts: einmal erarbeitet, in allen Produkten wiederverwendet
create table knowledge_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  module text,                    -- z. B. '03 Sextant'
  kind text not null check (kind in ('kernaussage','geschichte','modell','uebung','zitat','statistik','affirmation','prompt','frage','fallbeispiel','flipchart')),
  content text not null,
  source_id uuid,                 -- Beleg (siehe sources)
  tags text[] default '{}'
);

-- Produkt = ein konkretes Erzeugnis des Projekts
create table products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  product_type text not null,     -- siehe config/produkttypen.json
  format_id text,                 -- siehe config/formate.json
  module text,                    -- optional: zu welchem Modul es gehört
  working_title text,
  subtitle text,
  structure jsonb,                -- z. B. {kapitel:8, seitenJeKapitel:8}
  style_profile_id uuid references style_profiles(id),
  current_phase int not null default 0,
  list_price numeric,
  publishing_mode text check (publishing_mode in ('isbn_eigen','isbn_dienstleister','selbstverlag_ohne_isbn','digital')),
  created_at timestamptz not null default now()
);

-- Mehrautorenbücher: Beiträge und Autoren je Produkt
create table contributors (
  product_id uuid references products(id) on delete cascade,
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid references users(id),
  name text not null,
  contribution text,
  rights_granted boolean default false,
  primary key (product_id, name)
);

-- Wettbewerbs- und Titelrecherche
create table market_checks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  kind text check (kind in ('wettbewerb','titel','marke')),
  query text,
  findings jsonb,                 -- Treffer mit Quelle, Preis, Umfang, Risiko
  risk text check (risk in ('gering','mittel','hoch')),
  checked_at timestamptz default now()
);

-- Vermarktung: Maßnahmen je Produkt
create table marketing_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  channel text,                   -- amazon, shop, newsletter, linkedin, presse ...
  kind text,                      -- klappentext, post, mail, landingpage ...
  content text,
  scheduled_for date,
  status text default 'entwurf'
);

-- Ergebnisse je Phase (Idee, Zielgruppe, Nutzen ...) mit Freigabe-Gate
create table phase_results (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  phase int not null,
  data jsonb not null,
  status text not null default 'entwurf' check (status in ('entwurf','in_pruefung','freigegeben')),
  approved_by uuid references users(id),
  approved_at timestamptz,
  unique (product_id, phase)
);

create table chapters (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  position int not null,
  title text not null,
  core_message text,              -- Kernaussage in einem Satz
  pattern_id text,                -- Kapitelmuster
  blocks text[] default '{}'      -- gewählte Bausteine
);

create table sections (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  chapter_id uuid not null references chapters(id) on delete cascade,
  position int not null,
  title text,
  block_type text,
  target_words int
);

-- jede Textfassung bleibt erhalten
create table section_versions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  section_id uuid not null references sections(id) on delete cascade,
  version int not null,
  content text not null,
  author_kind text not null check (author_kind in ('mensch','agent')),
  agent_role text,
  naturalness_score numeric,      -- Stilwächter
  created_at timestamptz not null default now()
);

-- Faktenbank: jede Behauptung hängt an einer Quelle
create table sources (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  url text, title text, author text, published date,
  reliability text check (reliability in ('hoch','mittel','niedrig')),
  excerpt text
);

create table facts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  statement text not null,
  source_id uuid references sources(id),
  verified boolean default false
);

-- Lektoratsanmerkungen aller Agenten
create table review_notes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  section_version_id uuid not null references section_versions(id) on delete cascade,
  agent_role text not null,       -- inhaltslektor, korrektor, faktenpruefer ...
  severity text check (severity in ('hinweis','wichtig','kritisch')),
  quote text, comment text, suggestion text,
  status text default 'offen' check (status in ('offen','uebernommen','abgelehnt'))
);

-- Protokoll aller Agentenläufe (Kosten, Nachvollziehbarkeit)
create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  agent_role text not null,
  input jsonb, output jsonb,
  tokens_in int, tokens_out int,
  created_at timestamptz not null default now()
);

-- Row-Level Security (Beispiel für products; analog für alle Tabellen mit tenant_id)
alter table products enable row level security;
create policy tenant_isolation on products
  using (tenant_id = current_setting('app.tenant_id')::uuid);
