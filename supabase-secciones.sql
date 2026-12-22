-- 5. Secciones (cuartos) y colgadores que la dueña puede crear desde la página.
--    Pegar todo en Supabase > SQL Editor > New query > Run. Se puede correr más de una vez.

create table if not exists public.cuartos (
  clave text primary key,
  titulo text not null,
  orden int not null default 0
);
create table if not exists public.colgadores (
  id uuid primary key default gen_random_uuid(),
  cuarto text not null references public.cuartos(clave) on update cascade,
  nombre text not null,
  detalle text,
  foto text,
  orden int not null default 0,
  creado timestamptz not null default now()
);

-- La ropa ahora apunta al colgador por su id (y puede ser de cualquier cuarto)
alter table public.prendas drop constraint if exists prendas_cuarto_check;
alter table public.prendas alter column colgador drop not null;
alter table public.prendas add column if not exists colgador_id uuid references public.colgadores(id) on delete cascade;

-- Permisos: todos ven; solo la cuenta de la tienda crea, cambia o borra
alter table public.cuartos enable row level security;
alter table public.colgadores enable row level security;
drop policy if exists "ver cuartos" on public.cuartos;
create policy "ver cuartos" on public.cuartos for select using (true);
drop policy if exists "tienda cuartos" on public.cuartos;
create policy "tienda cuartos" on public.cuartos for all to authenticated using (true) with check (true);
drop policy if exists "ver colgadores" on public.colgadores;
create policy "ver colgadores" on public.colgadores for select using (true);
drop policy if exists "tienda colgadores" on public.colgadores;
create policy "tienda colgadores" on public.colgadores for all to authenticated using (true) with check (true);

-- Cuartos iniciales: Mujer, Hombre y Niños
insert into public.cuartos (clave, titulo, orden) values
  ('hombre', 'Cuarto de Hombre', 1), ('mujer', 'Cuarto de Mujer', 2), ('ninos', 'Cuarto de Niños', 3)
on conflict (clave) do update set orden = excluded.orden;

-- Colgadores que ya existían (solo si todavía no hay ninguno)
insert into public.colgadores (cuarto, nombre, detalle, foto, orden)
select * from (values
  ('hombre', 'Poleras', 'Poleras', 'assets/catalogo/hombre/poleras/01.webp', 1),
  ('hombre', 'Chompas', 'Chompas', 'assets/catalogo/hombre/chompa/01.webp', 2),
  ('hombre', 'Canguros', 'Canguros', 'assets/catalogo/hombre/canguros/01.webp', 3),
  ('hombre', 'Pijamas', 'Pijamas', 'assets/catalogo/hombre/pijama/01.webp', 4),
  ('mujer', 'Blusas', 'Blusas', 'assets/catalogo/mujer/blusas/01.webp', 1),
  ('mujer', 'Tops', 'Tops', 'assets/catalogo/mujer/colgador-1/01.webp', 2),
  ('mujer', 'Pantalones', 'Pantalones', 'assets/catalogo/mujer/pantalones/01.webp', 3),
  ('mujer', 'Vestidos', 'Vestidos', 'assets/catalogo/mujer/colgador-2/01.webp', 4),
  ('mujer', 'Zapatos', 'Zapatos', 'assets/catalogo/mujer/zapatos/01.webp', 5),
  ('ninos', 'Ropa de niños', 'Ropa de niños', 'assets/catalogo/ninos/colgador-1/01.webp', 1)
) v(cuarto, nombre, detalle, foto, orden)
where not exists (select 1 from public.colgadores);

-- Las fotos ya subidas pasan a su colgador
update public.prendas p set colgador_id = c.id
from public.colgadores c
where p.colgador_id is null and c.cuarto = p.cuarto and c.orden = p.colgador;
