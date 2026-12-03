-- Buchfabrik – Datenmodell v0.1 (PostgreSQL)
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

create table books (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  working_title text,
  subtitle text,
  style_profile_id uuid references style_profiles(id),
  current_phase int not null default 0,
  target_words int,
  structure_preset text,          -- z. B. '8x8'
  publishing_mode text check (publishing_mode in ('isbn_eigen','isbn_dienstleister','selbstverlag_ohne_isbn')),
  created_at timestamptz not null default now()
);

-- Ergebnisse je Phase (Idee, Zielgruppe, Nutzen ...) mit Freigabe-Gate
create table phase_results (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  book_id uuid not null references books(id) on delete cascade,
  phase int not null,
  data jsonb not null,
  status text not null default 'entwurf' check (status in ('entwurf','in_pruefung','freigegeben')),
  approved_by uuid references users(id),
  approved_at timestamptz,
  unique (book_id, phase)
);

create table chapters (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  book_id uuid not null references books(id) on delete cascade,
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
  book_id uuid not null references books(id) on delete cascade,
  url text, title text, author text, published date,
  reliability text check (reliability in ('hoch','mittel','niedrig')),
  excerpt text
);

create table facts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  book_id uuid not null references books(id) on delete cascade,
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
  book_id uuid references books(id) on delete cascade,
  agent_role text not null,
  input jsonb, output jsonb,
  tokens_in int, tokens_out int,
  created_at timestamptz not null default now()
);

-- Row-Level Security (Beispiel für books; analog für alle Tabellen mit tenant_id)
alter table books enable row level security;
create policy tenant_isolation on books
  using (tenant_id = current_setting('app.tenant_id')::uuid);
