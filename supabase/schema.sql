create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  appointment_date date not null,
  start_time time without time zone not null,
  duration_minutes integer not null check (duration_minutes between 1 and 720),
  staff_id text,
  created_at timestamptz not null default now()
);

create index if not exists appointments_date_idx
  on public.appointments (appointment_date);

alter table public.appointments enable row level security;

grant select on public.appointments to anon, authenticated;
grant insert, delete on public.appointments to authenticated;

drop policy if exists "Public can read appointment availability" on public.appointments;
create policy "Public can read appointment availability"
  on public.appointments for select
  to anon, authenticated
  using (true);

drop policy if exists "Salon manager can add appointments" on public.appointments;
create policy "Salon manager can add appointments"
  on public.appointments for insert
  to authenticated
  with check ((auth.jwt() ->> 'email') = 'borasoleo@gmail.com');

drop policy if exists "Salon manager can delete appointments" on public.appointments;
create policy "Salon manager can delete appointments"
  on public.appointments for delete
  to authenticated
  using ((auth.jwt() ->> 'email') = 'borasoleo@gmail.com');
