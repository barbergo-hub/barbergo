create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  rol text not null check (rol in ('cliente', 'barbero')),
  nombre text,
  telefono text,
  departamento text,
  ciudad text default 'Neiva',
  created_at timestamptz default now()
);

create table if not exists public.servicios (
  id uuid primary key default gen_random_uuid(),
  barbero_id uuid not null references public.profiles(id) on delete cascade,
  nombre text not null,
  precio integer not null check (precio > 0),
  duracion_min integer not null check (duracion_min > 0)
);

create table if not exists public.reservas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.profiles(id) on delete cascade,
  barbero_id uuid not null references public.profiles(id) on delete cascade,
  servicio_id uuid not null references public.servicios(id) on delete restrict,
  fecha date not null,
  hora text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada', 'completada')),
  direccion text not null,
  created_at timestamptz default now()
);

create table if not exists public.calificaciones (
  id uuid primary key default gen_random_uuid(),
  reserva_id uuid unique not null references public.reservas(id) on delete cascade,
  cliente_id uuid not null references public.profiles(id) on delete cascade,
  barbero_id uuid not null references public.profiles(id) on delete cascade,
  puntuacion integer not null check (puntuacion between 1 and 5),
  comentario text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.servicios enable row level security;
alter table public.reservas enable row level security;
alter table public.calificaciones enable row level security;

create policy "perfil propio" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "servicios visibles" on public.servicios
  for select using (true);

create policy "barbero gestiona servicios" on public.servicios
  for all using (auth.uid() = barbero_id) with check (auth.uid() = barbero_id);

create policy "reservas para participantes" on public.reservas
  for select using (auth.uid() = cliente_id or auth.uid() = barbero_id);

create policy "cliente crea reserva" on public.reservas
  for insert with check (auth.uid() = cliente_id);

create policy "barbero actualiza estado" on public.reservas
  for update using (auth.uid() = barbero_id);

create policy "calificaciones visibles" on public.calificaciones
  for select using (true);

create policy "cliente califica su reserva" on public.calificaciones
  for insert with check (auth.uid() = cliente_id);
