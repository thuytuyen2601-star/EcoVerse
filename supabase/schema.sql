-- ECO-LAB: schema draft for a later Supabase backend.
-- Apply seed.sql and policies.sql after this schema. Review RLS with test accounts before production.
create extension if not exists pgcrypto;

create type public.user_role as enum ('admin','teacher','student');
create type public.content_status as enum ('available','in-progress','planned');
create type public.data_status as enum ('TEXTBOOK','EMPIRICAL','ASSUMED','CALCULATED','UNVERIFIED');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid not null references public.profiles(id),
  school_year text,
  created_at timestamptz not null default now()
);

create table public.class_members (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(class_id, student_id)
);

create table public.modules (
  id text primary key check (id in ('A','B','C','D')),
  title text not null,
  description text not null default '',
  status public.content_status not null default 'planned',
  sort_order integer not null default 0
);

create table public.lessons (
  id text primary key,
  module_id text not null references public.modules(id),
  title text not null,
  subtitle text not null default '',
  status public.content_status not null default 'planned',
  config jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0
);

create table public.simulation_configs (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references public.lessons(id) on delete cascade,
  version integer not null default 1,
  config jsonb not null default '{}'::jsonb,
  data_status public.data_status not null default 'ASSUMED',
  notes text,
  created_at timestamptz not null default now(),
  unique(lesson_id, version)
);

create table public.data_sources (
  id uuid primary key default gen_random_uuid(),
  citation text not null,
  source_type text,
  url text,
  accessed_at date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.ecosystems (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  description text,
  data_status public.data_status not null default 'UNVERIFIED',
  source_id uuid references public.data_sources(id)
);

create table public.species (
  id uuid primary key default gen_random_uuid(),
  scientific_name text not null,
  vietnamese_name text,
  taxon_group text,
  ecosystem_id uuid references public.ecosystems(id),
  description text,
  data_status public.data_status not null default 'UNVERIFIED',
  source_id uuid references public.data_sources(id)
);

create table public.ecological_factors (
  id uuid primary key default gen_random_uuid(),
  factor_key text not null unique,
  name text not null,
  unit text,
  description text
);

create table public.ecological_interactions (
  id uuid primary key default gen_random_uuid(),
  ecosystem_id uuid references public.ecosystems(id) on delete cascade,
  species_a_id uuid not null references public.species(id) on delete cascade,
  species_b_id uuid not null references public.species(id) on delete cascade,
  interaction_type text not null check (interaction_type in ('mutualism','cooperation','commensalism','competition','parasitism','predation','amensalism')),
  effect_on_a smallint check (effect_on_a in (-1,0,1)),
  effect_on_b smallint check (effect_on_b in (-1,0,1)),
  data_status public.data_status not null default 'UNVERIFIED',
  source_id uuid references public.data_sources(id),
  evidence_note text,
  created_at timestamptz not null default now()
);

create table public.parameters (
  id uuid primary key default gen_random_uuid(),
  lesson_id text references public.lessons(id),
  species_id uuid references public.species(id),
  factor_id uuid references public.ecological_factors(id),
  parameter_key text not null,
  value_numeric double precision,
  value_text text,
  unit text,
  data_status public.data_status not null,
  source_id uuid references public.data_sources(id),
  study_location text,
  study_conditions jsonb not null default '{}'::jsonb,
  life_stage text,
  validity_scope text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references public.lessons(id) on delete cascade,
  step_order integer not null,
  title text not null,
  prompt text not null,
  hint text,
  knowledge_summary text,
  unique(lesson_id, step_order)
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id text references public.lessons(id),
  prompt text not null,
  question_type text not null default 'short_answer',
  options jsonb,
  difficulty text,
  data_status public.data_status not null default 'TEXTBOOK'
);

create table public.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  answer_key jsonb not null,
  grading_notes text,
  updated_at timestamptz not null default now()
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  class_id uuid references public.classes(id) on delete set null,
  lesson_id text not null references public.lessons(id),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  score numeric,
  metadata jsonb not null default '{}'::jsonb
);

create table public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  question_id uuid references public.questions(id) on delete set null,
  answer_text text,
  answer_json jsonb,
  created_at timestamptz not null default now(),
  check (task_id is not null or question_id is not null)
);

create table public.simulation_events (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  event_type text not null,
  ecological_time numeric,
  animation_time numeric,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Enable RLS. Policies are defined separately in policies.sql.
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.simulation_configs enable row level security;
alter table public.data_sources enable row level security;
alter table public.ecosystems enable row level security;
alter table public.species enable row level security;
alter table public.ecological_interactions enable row level security;
alter table public.ecological_factors enable row level security;
alter table public.parameters enable row level security;
alter table public.tasks enable row level security;
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.simulation_events enable row level security;

-- =====================================================================
-- Giai đoạn 5: lưu trữ lâu dài, đồng bộ nhiều thiết bị, lịch sử phiên bản,
-- sao lưu và chia sẻ. Bốn bảng dưới đây nâng tổng số bảng lên 22.
-- =====================================================================

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.workspace_versions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default '',
  author text not null default '',
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table public.workspace_backups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  checksum text not null,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  unit_id text not null,
  token text not null unique,
  visibility text not null default 'link' check (visibility in ('public','link','invited')),
  permission text not null default 'view' check (permission in ('view','copy','edit')),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index workspaces_updated_idx on public.workspaces (updated_at desc);
create index workspace_versions_owner_idx on public.workspace_versions (owner_id, created_at desc);
create index workspace_backups_owner_idx on public.workspace_backups (owner_id, created_at desc);
create index share_links_token_idx on public.share_links (token);
