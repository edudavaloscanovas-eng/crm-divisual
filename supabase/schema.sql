-- ============================================================
-- CRM Aurum – Schema
-- Ejecutar en el SQL Editor de Supabase (supabase.com/dashboard)
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- ENUMS
-- ────────────────────────────────────────────────────────────
create type contact_status as enum ('lead', 'prospect', 'customer');
create type deal_stage     as enum ('lead', 'qualified', 'discovery', 'proposal', 'negotiation', 'won');
create type activity_type  as enum ('call', 'meet', 'email_in', 'email_out', 'note', 'stage', 'task');

-- ────────────────────────────────────────────────────────────
-- PROFILES  (se crea automáticamente al registrar usuario)
-- ────────────────────────────────────────────────────────────
create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  role       text not null default 'Sales Rep',
  initials   text not null default '',
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Usuarios ven su propio perfil"
  on profiles for select using (auth.uid() = id);

create policy "Usuarios editan su propio perfil"
  on profiles for update using (auth.uid() = id);

-- Trigger: crear perfil vacío al registrar usuario
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, name, role, initials)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    'Sales Rep',
    upper(left(coalesce(new.raw_user_meta_data->>'name', new.email), 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ────────────────────────────────────────────────────────────
-- COMPANIES
-- ────────────────────────────────────────────────────────────
create table companies (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  industry   text,
  website    text,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table companies enable row level security;

create policy "CRUD propio – companies"
  on companies for all using (auth.uid() = user_id);

create index idx_companies_user on companies(user_id);

-- ────────────────────────────────────────────────────────────
-- CONTACTS
-- ────────────────────────────────────────────────────────────
create table contacts (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  title         text,
  company_id    uuid references companies(id) on delete set null,
  company       text,
  status        contact_status not null default 'lead',
  email         text,
  phone         text,
  value         numeric(12,2) not null default 0,
  owner_id      uuid references auth.users(id) on delete set null,
  source        text,
  industry      text,
  last_activity timestamptz,
  tags          text[] not null default '{}',
  user_id       uuid not null references auth.users(id) on delete cascade,
  created_at    timestamptz not null default now()
);

alter table contacts enable row level security;

create policy "CRUD propio – contacts"
  on contacts for all using (auth.uid() = user_id);

create index idx_contacts_user    on contacts(user_id);
create index idx_contacts_status  on contacts(status);
create index idx_contacts_company on contacts(company_id);

-- ────────────────────────────────────────────────────────────
-- DEALS
-- ────────────────────────────────────────────────────────────
create table deals (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  contact_id    uuid references contacts(id) on delete set null,
  company_id    uuid references companies(id) on delete set null,
  company       text,
  value         numeric(12,2) not null default 0,
  stage         deal_stage not null default 'lead',
  close_date    date,
  owner_id      uuid references auth.users(id) on delete set null,
  service       text,
  probability   smallint not null default 10 check (probability between 0 and 100),
  days_in_stage smallint not null default 0,
  notes         text,
  user_id       uuid not null references auth.users(id) on delete cascade,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table deals enable row level security;

create policy "CRUD propio – deals"
  on deals for all using (auth.uid() = user_id);

create index idx_deals_user  on deals(user_id);
create index idx_deals_stage on deals(stage);

-- Trigger: actualizar updated_at
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger deals_updated_at
  before update on deals
  for each row execute procedure set_updated_at();

-- ────────────────────────────────────────────────────────────
-- ACTIVITIES
-- ────────────────────────────────────────────────────────────
create table activities (
  id              uuid primary key default gen_random_uuid(),
  type            activity_type not null,
  contact_id      uuid references contacts(id) on delete cascade,
  deal_id         uuid references deals(id) on delete cascade,
  title           text not null,
  body            text,
  scheduled_at    timestamptz,
  done            boolean not null default false,
  created_by_id   uuid references auth.users(id) on delete set null,
  created_by_name text,
  user_id         uuid not null references auth.users(id) on delete cascade,
  created_at      timestamptz not null default now()
);

alter table activities enable row level security;

create policy "CRUD propio – activities"
  on activities for all using (auth.uid() = user_id);

create index idx_activities_user    on activities(user_id);
create index idx_activities_contact on activities(contact_id);
create index idx_activities_deal    on activities(deal_id);
