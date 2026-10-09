begin;
insert into auth.users(id,email,aud,role) values('00000000-0000-4000-8000-000000000101','operations-test@example.invalid','authenticated','authenticated'),('00000000-0000-4000-8000-000000000102','client-test@example.invalid','authenticated','authenticated'),('00000000-0000-4000-8000-000000000103','outsider-test@example.invalid','authenticated','authenticated');
insert into public.staff_profiles(user_id,name,role) values('00000000-0000-4000-8000-000000000101','Operação teste','operations');
set local role authenticated;
select set_config('request.jwt.claim.sub','6f4a86e5-e5ce-473b-9684-0e98822efee6',true);
insert into public.events(id,client_name,client_user_id) values('00000000-0000-4000-8000-000000000201','Teste temporário','00000000-0000-4000-8000-000000000102');
insert into public.event_documents(event_id,category,name,storage_path,uploaded_by,visible_to_client) select '00000000-0000-4000-8000-000000000201',c,c,'00000000-0000-4000-8000-000000000201/'||c||'/test.pdf','6f4a86e5-e5ce-473b-9684-0e98822efee6',c='cardapio' from unnest(array['os_operacional','os_maitre','cardapio','placa','pagamento','contrato','pos_evento']) c;
insert into public.event_finances(event_id,total) values('00000000-0000-4000-8000-000000000201',100);
insert into public.event_partners(event_id,name,service,contact) values('00000000-0000-4000-8000-000000000201','Teste','Som','123');
update public.events set stage='contrato_assinado' where id='00000000-0000-4000-8000-000000000201';
do $$ begin if (select count(*) from public.event_history where event_id='00000000-0000-4000-8000-000000000201') <> 2 then raise exception 'History test failed'; end if; end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000101',true);
do $$ begin
 if (select count(*) from public.event_documents where event_id='00000000-0000-4000-8000-000000000201')<>5 then raise exception 'Operations docs test failed'; end if;
 if exists(select 1 from public.event_finances where event_id='00000000-0000-4000-8000-000000000201') then raise exception 'Finance leaked'; end if;
 begin insert into public.events(client_name) values('Forbidden'); raise exception 'Operations insert allowed'; exception when insufficient_privilege then null; end;
end $$;
insert into public.event_documents(event_id,category,name,storage_path,uploaded_by) values('00000000-0000-4000-8000-000000000201','pos_evento','Compilado','00000000-0000-4000-8000-000000000201/pos_evento/compiled.pdf','00000000-0000-4000-8000-000000000101');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000102',true);
do $$ begin
 if (select count(*) from public.event_documents where event_id='00000000-0000-4000-8000-000000000201')<>1 then raise exception 'Client document isolation failed'; end if;
 if (select count(*) from public.events where id='00000000-0000-4000-8000-000000000201')<>1 then raise exception 'Client event missing'; end if;
 begin perform public.link_event_client('00000000-0000-4000-8000-000000000201','client-test@example.invalid'); raise exception 'Client elevated privileges'; exception when raise_exception then if SQLERRM<>'Acesso não autorizado' then raise; end if; end;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000103',true);
do $$ begin if exists(select 1 from public.events where id='00000000-0000-4000-8000-000000000201') then raise exception 'Outsider event leaked'; end if; end $$;
select 'PASS: history, coordinator, operations upload, finance isolation, client docs and outsider isolation' as tests;
rollback;