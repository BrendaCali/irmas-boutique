-- Configuración de Supabase para el catálogo de Irma's Boutique.
-- Pegar todo en Supabase > SQL Editor > New query > Run.

-- 1. Tabla con la ropa de cada colgador
create table if not exists public.prendas (
  id uuid primary key default gen_random_uuid(),
  cuarto text not null check (cuarto in ('mujer', 'hombre')),
  colgador int not null check (colgador > 0),
  foto text not null,
  ruta text not null,
  nombre text,
  talla text,
  precio text,
  creado timestamptz not null default now()
);

alter table public.prendas enable row level security;

-- Cualquiera puede ver el catálogo; solo la cuenta de la tienda puede subir o borrar
drop policy if exists "ver catalogo" on public.prendas;
create policy "ver catalogo" on public.prendas for select using (true);
drop policy if exists "tienda sube" on public.prendas;
create policy "tienda sube" on public.prendas for insert to authenticated with check (true);
drop policy if exists "tienda borra" on public.prendas;
create policy "tienda borra" on public.prendas for delete to authenticated using (true);

-- 2. Lugar público para las fotos
insert into storage.buckets (id, name, public) values ('ropa', 'ropa', true)
on conflict (id) do nothing;

drop policy if exists "tienda sube fotos" on storage.objects;
create policy "tienda sube fotos" on storage.objects for insert to authenticated with check (bucket_id = 'ropa');
drop policy if exists "tienda borra fotos" on storage.objects;
create policy "tienda borra fotos" on storage.objects for delete to authenticated using (bucket_id = 'ropa');

-- 3. La tienda puede editar la descripción (nombre, talla, precio) de cada foto
drop policy if exists "tienda edita" on public.prendas;
create policy "tienda edita" on public.prendas for update to authenticated using (true) with check (true);

-- 4. Datos de la tienda que la señora puede cambiar desde la página
--    (grupos de WhatsApp, número, cuentas de TikTok y fechas de live)
create table if not exists public.ajustes (
  id int primary key default 1 check (id = 1),
  datos jsonb not null default '{}'
);
insert into public.ajustes (id) values (1) on conflict (id) do nothing;
alter table public.ajustes enable row level security;
drop policy if exists "ver ajustes" on public.ajustes;
create policy "ver ajustes" on public.ajustes for select using (true);
drop policy if exists "tienda cambia ajustes" on public.ajustes;
create policy "tienda cambia ajustes" on public.ajustes for update to authenticated using (true) with check (true);
