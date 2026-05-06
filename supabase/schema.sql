-- =====================================================================
-- PetLuxe — Schema completo (Supabase / Postgres)
-- Idempotente: pode ser executado múltiplas vezes.
-- =====================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------- Helpers ----------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Profiles (1-1 com auth.users) ------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  avatar_url text,
  role text not null default 'staff' check (role in ('admin','vet','staff','reception')),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-cria profile quando usuário é criado
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'staff')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Tutores ----------------------------------------------------

create table if not exists public.tutors (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  email text,
  phone text not null,
  document text,
  birth_date date,
  address_street text,
  address_number text,
  address_complement text,
  address_district text,
  address_city text,
  address_state text,
  address_zip text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tutors_full_name on public.tutors (full_name);
create index if not exists idx_tutors_phone on public.tutors (phone);

drop trigger if exists trg_tutors_updated on public.tutors;
create trigger trg_tutors_updated before update on public.tutors
  for each row execute function public.set_updated_at();

-- ---------- Pets -------------------------------------------------------

create table if not exists public.pets (
  id uuid primary key default uuid_generate_v4(),
  tutor_id uuid not null references public.tutors(id) on delete cascade,
  name text not null,
  species text not null check (species in ('dog','cat','bird','rabbit','rodent','reptile','other')),
  breed text,
  sex text check (sex in ('male','female','unknown')),
  birth_date date,
  weight_kg numeric(6,2),
  color text,
  microchip text,
  neutered boolean default false,
  allergies text,
  observations text,
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pets_tutor on public.pets (tutor_id);
create index if not exists idx_pets_name on public.pets (name);

drop trigger if exists trg_pets_updated on public.pets;
create trigger trg_pets_updated before update on public.pets
  for each row execute function public.set_updated_at();

-- ---------- Agendamentos ----------------------------------------------

create table if not exists public.appointments (
  id uuid primary key default uuid_generate_v4(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  vet_id uuid references public.profiles(id) on delete set null,
  scheduled_at timestamptz not null,
  duration_minutes int not null default 30 check (duration_minutes between 5 and 480),
  type text not null check (type in ('consulta','retorno','vacina','exame','cirurgia','banho_tosa','emergencia')),
  status text not null default 'agendado' check (status in ('agendado','confirmado','em_atendimento','concluido','cancelado','faltou')),
  reason text,
  notes text,
  price numeric(10,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_scheduled on public.appointments (scheduled_at);
create index if not exists idx_appointments_pet on public.appointments (pet_id);
create index if not exists idx_appointments_vet on public.appointments (vet_id);
create index if not exists idx_appointments_status on public.appointments (status);

drop trigger if exists trg_appointments_updated on public.appointments;
create trigger trg_appointments_updated before update on public.appointments
  for each row execute function public.set_updated_at();

-- ---------- Prontuários (Medical records) -----------------------------

create table if not exists public.medical_records (
  id uuid primary key default uuid_generate_v4(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  vet_id uuid references public.profiles(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  occurred_at timestamptz not null default now(),
  anamnesis text,
  symptoms text,
  diagnosis text,
  treatment text,
  prescription text,
  weight_kg numeric(6,2),
  temperature numeric(4,1),
  heart_rate int,
  respiratory_rate int,
  attachments jsonb default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_records_pet on public.medical_records (pet_id);
create index if not exists idx_records_occurred on public.medical_records (occurred_at desc);

drop trigger if exists trg_records_updated on public.medical_records;
create trigger trg_records_updated before update on public.medical_records
  for each row execute function public.set_updated_at();

-- ---------- Vacinas ----------------------------------------------------

create table if not exists public.vaccines (
  id uuid primary key default uuid_generate_v4(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  vet_id uuid references public.profiles(id) on delete set null,
  name text not null,
  manufacturer text,
  batch text,
  applied_at date not null,
  next_dose_at date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_vaccines_pet on public.vaccines (pet_id);
create index if not exists idx_vaccines_next on public.vaccines (next_dose_at);

drop trigger if exists trg_vaccines_updated on public.vaccines;
create trigger trg_vaccines_updated before update on public.vaccines
  for each row execute function public.set_updated_at();

-- ---------- Estoque ----------------------------------------------------

create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  sku text unique,
  category text not null check (category in ('medicamento','vacina','alimento','acessorio','higiene','servico','outro')),
  unit text not null default 'un',
  cost_price numeric(10,2),
  sale_price numeric(10,2) not null default 0,
  stock_qty numeric(10,2) not null default 0,
  stock_min numeric(10,2) not null default 0,
  expires_at date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_name on public.products (name);
create index if not exists idx_products_category on public.products (category);

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products
  for each row execute function public.set_updated_at();

create table if not exists public.stock_movements (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  movement_type text not null check (movement_type in ('entrada','saida','ajuste','perda')),
  quantity numeric(10,2) not null,
  reason text,
  unit_cost numeric(10,2),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_movements_product on public.stock_movements (product_id);

-- Atualiza estoque automaticamente
create or replace function public.apply_stock_movement()
returns trigger
language plpgsql
as $$
declare
  delta numeric(10,2);
begin
  delta := case new.movement_type
    when 'entrada' then new.quantity
    when 'saida' then -new.quantity
    when 'perda' then -new.quantity
    when 'ajuste' then new.quantity
  end;

  update public.products
  set stock_qty = stock_qty + delta
  where id = new.product_id;

  return new;
end;
$$;

drop trigger if exists trg_apply_stock_movement on public.stock_movements;
create trigger trg_apply_stock_movement
  after insert on public.stock_movements
  for each row execute function public.apply_stock_movement();

-- ---------- Configurações da clínica (singleton) ----------------------

create table if not exists public.clinic_settings (
  id smallint primary key default 1 check (id = 1),
  name text not null default 'Minha Clínica',
  legal_name text,
  cnpj text,
  vet_council text,
  phone text,
  email text,
  address text,
  city text,
  state text,
  zip text,
  logo_url text,
  primary_color text,
  receipt_footer text,
  prescription_footer text,
  whatsapp_provider text check (whatsapp_provider in ('zapi','evolution','none')),
  whatsapp_endpoint text,
  whatsapp_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_clinic_settings_updated on public.clinic_settings;
create trigger trg_clinic_settings_updated before update on public.clinic_settings
  for each row execute function public.set_updated_at();

-- Garante que existe sempre exatamente 1 linha
insert into public.clinic_settings (id) values (1)
  on conflict (id) do nothing;

-- ---------- Aplicações (medicações/procedimentos aplicados in-clinic) -

create table if not exists public.applications (
  id uuid primary key default uuid_generate_v4(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  medical_record_id uuid references public.medical_records(id) on delete set null,
  vet_id uuid references public.profiles(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  type text not null check (type in ('vermifugo','antipulgas','antibiotico','anti_inflamatorio','soro','medicacao','procedimento','outro')),
  name text not null,
  dose text,
  batch text,
  applied_at timestamptz not null default now(),
  next_application_at date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_applications_pet on public.applications (pet_id);
create index if not exists idx_applications_record on public.applications (medical_record_id);
create index if not exists idx_applications_next on public.applications (next_application_at);

drop trigger if exists trg_applications_updated on public.applications;
create trigger trg_applications_updated before update on public.applications
  for each row execute function public.set_updated_at();

-- ---------- Receituário (prescrições com itens) -----------------------

create table if not exists public.prescriptions (
  id uuid primary key default uuid_generate_v4(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  medical_record_id uuid references public.medical_records(id) on delete cascade,
  vet_id uuid references public.profiles(id) on delete set null,
  issued_at timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_prescriptions_pet on public.prescriptions (pet_id);
create index if not exists idx_prescriptions_record on public.prescriptions (medical_record_id);

drop trigger if exists trg_prescriptions_updated on public.prescriptions;
create trigger trg_prescriptions_updated before update on public.prescriptions
  for each row execute function public.set_updated_at();

create table if not exists public.prescription_items (
  id uuid primary key default uuid_generate_v4(),
  prescription_id uuid not null references public.prescriptions(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  description text not null,
  dosage text,
  frequency text,
  duration text,
  quantity numeric(10,2),
  instructions text
);

create index if not exists idx_prescription_items_prescription on public.prescription_items (prescription_id);

-- ---------- Catálogo de Serviços (Pet Shop & Clínica) -----------------

create table if not exists public.services (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category text not null check (category in ('banho','tosa','consulta','exame','cirurgia','vacina','hospedagem','adestramento','outro')),
  description text,
  duration_minutes int not null default 30,
  price numeric(10,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_category on public.services (category);

drop trigger if exists trg_services_updated on public.services;
create trigger trg_services_updated before update on public.services
  for each row execute function public.set_updated_at();

-- ---------- Financeiro / PDV ------------------------------------------
-- Invoices funcionam como Vendas (PDV) e Faturas:
--   - Venda avulsa de pet shop: tutor_id pode ser null, usar walk_in_customer.
--   - Atendimento clínico: vincular tutor_id + appointment_id.

create table if not exists public.invoices (
  id uuid primary key default uuid_generate_v4(),
  tutor_id uuid references public.tutors(id) on delete restrict,
  pet_id uuid references public.pets(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  walk_in_customer text,
  channel text not null default 'clinica' check (channel in ('clinica','petshop','online')),
  issued_at timestamptz not null default now(),
  due_at date,
  paid_at timestamptz,
  total numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  status text not null default 'aberta' check (status in ('aberta','paga','vencida','cancelada')),
  payment_method text check (payment_method in ('pix','dinheiro','debito','credito','transferencia','outro')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_invoice_customer check (tutor_id is not null or walk_in_customer is not null)
);

create index if not exists idx_invoices_tutor on public.invoices (tutor_id);
create index if not exists idx_invoices_status on public.invoices (status);
create index if not exists idx_invoices_due on public.invoices (due_at);

drop trigger if exists trg_invoices_updated on public.invoices;
create trigger trg_invoices_updated before update on public.invoices
  for each row execute function public.set_updated_at();

create table if not exists public.invoice_items (
  id uuid primary key default uuid_generate_v4(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(10,2) not null default 0,
  total numeric(10,2) generated always as (quantity * unit_price) stored
);

create index if not exists idx_invoice_items_invoice on public.invoice_items (invoice_id);

-- ---------- Row Level Security ----------------------------------------
-- Modelo simples para MVP: qualquer usuário autenticado da clínica acessa.
-- Em produção, refine por role (admin/vet/staff/reception).

alter table public.clinic_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.tutors enable row level security;
alter table public.pets enable row level security;
alter table public.appointments enable row level security;
alter table public.medical_records enable row level security;
alter table public.vaccines enable row level security;
alter table public.applications enable row level security;
alter table public.prescriptions enable row level security;
alter table public.prescription_items enable row level security;
alter table public.products enable row level security;
alter table public.stock_movements enable row level security;
alter table public.services enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;

-- Profiles: usuário lê todos, edita o próprio.
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles
  for select to authenticated using (true);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Tabelas operacionais: leitura/escrita para autenticados.
do $$
declare
  t text;
  tables text[] := array[
    'clinic_settings',
    'tutors','pets','appointments','medical_records','vaccines',
    'applications','prescriptions','prescription_items',
    'products','stock_movements','services','invoices','invoice_items'
  ];
begin
  foreach t in array tables loop
    execute format('drop policy if exists "%1$s_authenticated_all" on public.%1$s;', t);
    execute format(
      'create policy "%1$s_authenticated_all" on public.%1$s for all to authenticated using (true) with check (true);',
      t
    );
  end loop;
end$$;

-- ---------- Views úteis para Dashboard --------------------------------

create or replace view public.v_appointments_full as
select
  a.id,
  a.scheduled_at,
  a.duration_minutes,
  a.type,
  a.status,
  a.reason,
  a.price,
  p.id as pet_id,
  p.name as pet_name,
  p.species as pet_species,
  p.photo_url as pet_photo_url,
  t.id as tutor_id,
  t.full_name as tutor_name,
  t.phone as tutor_phone,
  pr.id as vet_id,
  pr.full_name as vet_name
from public.appointments a
join public.pets p on p.id = a.pet_id
join public.tutors t on t.id = p.tutor_id
left join public.profiles pr on pr.id = a.vet_id;

-- =====================================================================
-- Storage buckets (criar via UI Supabase ou SQL editor com permissão):
--   - 'pet-photos' (público, leitura) para fotos de pets
--   - 'attachments' (privado) para anexos de prontuário
-- =====================================================================
