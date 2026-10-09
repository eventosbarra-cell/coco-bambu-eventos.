create table public.staff_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 name text not null, role text not null check(role in ('coordinator','finance','manager','operations')), active boolean not null default true);
alter table public.staff_profiles enable row level security;
revoke all on public.staff_profiles from anon, authenticated;
grant select on public.staff_profiles to authenticated;
create policy own_profile on public.staff_profiles for select to authenticated using(user_id=(select auth.uid()));

create table public.events(
 id uuid primary key default gen_random_uuid(), client_name text not null, client_user_id uuid references auth.users(id),
 event_type text not null default 'Evento', event_date date, event_time time, guests integer not null default 0 check(guests>=0),
 room text not null default 'A definir', package text, dishes text[] not null default '{}',
 stage text not null default 'proposta_enviada' check(stage in ('proposta_enviada','visita_reuniao','ficha_preenchida','aguardando_contrato','contrato_assinado','finalizado','declinado')),
 declined_reason text, next_step text, created_at timestamptz not null default now());
alter table public.events enable row level security;
revoke all on public.events from anon,authenticated;
grant select,insert,update on public.events to authenticated;
create policy read_events on public.events for select to authenticated using (
client_user_id=(select auth.uid()) or exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active));
create policy create_events on public.events for insert to authenticated with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
create policy update_events on public.events for update to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator')) with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));

create table public.event_finances(
 event_id uuid primary key references public.events(id), sale_date date, seller text not null default 'Bruna',
 total numeric(12,2) not null default 0 check(total>=0), paid numeric(12,2) not null default 0 check(paid>=0), tip numeric(12,2) not null default 0 check(tip>=0));
alter table public.event_finances enable row level security;
revoke all on public.event_finances from anon,authenticated;
grant select,insert,update on public.event_finances to authenticated;
create policy read_finances on public.event_finances for select to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role in ('coordinator','finance','manager')) or exists(select 1 from public.events where id=event_id and client_user_id=(select auth.uid())));
create policy insert_finances on public.event_finances for insert to authenticated with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role in ('coordinator','finance')));
create policy update_finances on public.event_finances for update to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role in ('coordinator','finance'))) with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role in ('coordinator','finance')));

create table public.appointments(id uuid primary key default gen_random_uuid(),title text not null,starts_at timestamptz not null,ends_at timestamptz not null,owner_id uuid not null references auth.users(id),notes text,check(ends_at>starts_at));
alter table public.appointments enable row level security;
revoke all on public.appointments from anon,authenticated;
grant select,insert,update,delete on public.appointments to authenticated;
create policy read_appointments on public.appointments for select to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active));
create policy own_appointments on public.appointments for all to authenticated using(owner_id=(select auth.uid()) and exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active)) with check(owner_id=(select auth.uid()) and exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active));
create index events_client_user_idx on public.events(client_user_id);
create index events_date_idx on public.events(event_date);
create index appointments_owner_idx on public.appointments(owner_id);
