alter table public.events drop constraint events_stage_check;
alter table public.events add constraint events_stage_check check(stage in ('interesse_recebido','proposta_enviada','visita_reuniao','ficha_preenchida','aguardando_contrato','contrato_assinado','finalizado','declinado'));
alter table public.events alter column stage set default 'interesse_recebido';
grant insert(client_name,event_date,guests,event_type) on public.events to anon;
create policy public_interest_submission on public.events for insert to anon with check(stage='interesse_recebido' and client_user_id is null and event_time is null and package is null and next_step is null and declined_reason is null and cardinality(dishes)=0 and guests between 1 and 10000 and length(trim(client_name)) between 2 and 200 and length(trim(event_type)) between 2 and 100 and event_date is not null);
create schema if not exists event_private;
create function event_private.track_event_stage() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then
  if TG_OP<>'INSERT' or new.stage<>'interesse_recebido' then raise exception 'Acesso não autorizado'; end if;
 else
  if not exists(select 1 from public.staff_profiles where user_id=auth.uid() and active and role='coordinator') then raise exception 'Acesso não autorizado'; end if;
 end if;
 if TG_OP='INSERT' then insert into public.event_history(event_id,stage,description,actor_id) values(new.id,new.stage,'Interesse recebido / evento cadastrado',auth.uid());
 elsif new.stage is distinct from old.stage then insert into public.event_history(event_id,stage,description,actor_id) values(new.id,new.stage,'Etapa atualizada',auth.uid()); end if;
 return new;
end; $$;
revoke all on function event_private.track_event_stage() from public,anon,authenticated;
drop trigger track_event_stage on public.events;
create trigger track_event_stage after insert or update on public.events for each row execute function event_private.track_event_stage();
drop function public.track_event_stage();
