alter table public.events add column shift text not null default 'A definir' check(shift in ('Almoço','Jantar','A definir'));
create table public.event_documents(id uuid primary key default gen_random_uuid(),event_id uuid not null references public.events(id),category text not null check(category in ('os_operacional','os_maitre','cardapio','placa','pagamento','contrato','pos_evento')),name text not null,storage_path text not null unique,visible_to_client boolean not null default false,uploaded_by uuid not null references auth.users(id),created_at timestamptz not null default now());
alter table public.event_documents enable row level security;
revoke all on public.event_documents from anon,authenticated;
grant select,insert,update,delete on public.event_documents to authenticated;
create policy docs_read on public.event_documents for select to authenticated using(
 exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and (role in ('coordinator','manager') or (role='finance' and category in ('pagamento','contrato','pos_evento')) or (role='operations' and category in ('os_operacional','os_maitre','cardapio','placa','pos_evento'))))
 or (visible_to_client and exists(select 1 from public.events where id=event_id and client_user_id=(select auth.uid()))));
create policy docs_insert on public.event_documents for insert to authenticated with check(uploaded_by=(select auth.uid()) and exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and (role='coordinator' or (role='finance' and category='pagamento' and not visible_to_client) or (role='operations' and category='pos_evento' and not visible_to_client))) and storage_path like event_id::text||'/'||category||'/%');
create policy docs_update on public.event_documents for update to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator')) with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
create policy docs_delete on public.event_documents for delete to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
insert into storage.buckets(id,name,public,file_size_limit) values('event-documents','event-documents',false,20971520);
create policy event_storage_upload on storage.objects for insert to authenticated with check(bucket_id='event-documents' and exists(select 1 from public.events where id::text=(storage.foldername(name))[1]) and exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and (role='coordinator' or (role='finance' and (storage.foldername(name))[2]='pagamento') or (role='operations' and (storage.foldername(name))[2]='pos_evento'))));
create policy event_storage_read on storage.objects for select to authenticated using(bucket_id='event-documents' and exists(select 1 from public.event_documents where storage_path=name));
create policy event_storage_delete on storage.objects for delete to authenticated using(bucket_id='event-documents' and exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
create table public.event_partners(id uuid primary key default gen_random_uuid(),event_id uuid not null references public.events(id),name text not null,service text not null,contact text not null);
create table public.event_steps(id uuid primary key default gen_random_uuid(),event_id uuid not null references public.events(id),title text not null,due_date date,done boolean not null default false);
create table public.event_history(id uuid primary key default gen_random_uuid(),event_id uuid not null references public.events(id),stage text not null,description text not null,actor_id uuid references auth.users(id),created_at timestamptz not null default now());
alter table public.event_partners enable row level security;
alter table public.event_steps enable row level security;
alter table public.event_history enable row level security;
revoke all on public.event_partners,public.event_steps,public.event_history from anon,authenticated;
grant select,insert,update,delete on public.event_partners,public.event_steps to authenticated;
grant select,insert on public.event_history to authenticated;
create policy partner_read on public.event_partners for select to authenticated using(exists(select 1 from public.events where id=event_id));
create policy partner_write on public.event_partners for all to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator')) with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
create policy step_read on public.event_steps for select to authenticated using(exists(select 1 from public.events where id=event_id));
create policy step_write on public.event_steps for all to authenticated using(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator')) with check(exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
create policy history_read on public.event_history for select to authenticated using(exists(select 1 from public.events where id=event_id));
create policy history_insert on public.event_history for insert to authenticated with check(actor_id=(select auth.uid()) and exists(select 1 from public.staff_profiles where user_id=(select auth.uid()) and active and role='coordinator'));
create function public.track_event_stage() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if TG_OP='INSERT' then insert into public.event_history(event_id,stage,description,actor_id) values(new.id,new.stage,'Evento cadastrado',auth.uid());
 elsif new.stage is distinct from old.stage then insert into public.event_history(event_id,stage,description,actor_id) values(new.id,new.stage,'Etapa atualizada',auth.uid()); end if;
 return new;
end; $$;
revoke all on function public.track_event_stage() from public,anon,authenticated;
create trigger track_event_stage after insert or update on public.events for each row execute function public.track_event_stage();
create index documents_event_idx on public.event_documents(event_id);
create index documents_uploader_idx on public.event_documents(uploaded_by);
create index partners_event_idx on public.event_partners(event_id);
create index steps_event_idx on public.event_steps(event_id);
create index history_event_idx on public.event_history(event_id);
create index history_actor_idx on public.event_history(actor_id);

create schema if not exists event_private;
revoke all on schema event_private from public,anon;
grant usage on schema event_private to authenticated;
create function event_private.link_event_client(target_event uuid,client_email text) returns void language plpgsql security definer set search_path='' as $$
declare client_id uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.staff_profiles where user_id=auth.uid() and active and role='coordinator') then raise exception 'Acesso não autorizado'; end if;
 select id into client_id from auth.users where lower(email)=lower(trim(client_email));
 if client_id is null then raise exception 'Crie primeiro o login do cliente em Supabase > Authentication > Users, com este e-mail.'; end if;
 if exists(select 1 from public.staff_profiles where user_id=client_id) then raise exception 'Este usuário pertence à equipe, não ao cliente.'; end if;
 update public.events set client_user_id=client_id where id=target_event;
 if not found then raise exception 'Evento não encontrado'; end if;
end; $$;
revoke all on function event_private.link_event_client(uuid,text) from public,anon;
grant execute on function event_private.link_event_client(uuid,text) to authenticated;
create function public.link_event_client(target_event uuid,client_email text) returns void language sql security invoker set search_path='' as $$ select event_private.link_event_client(target_event,client_email); $$;
revoke all on function public.link_event_client(uuid,text) from public,anon;
grant execute on function public.link_event_client(uuid,text) to authenticated;