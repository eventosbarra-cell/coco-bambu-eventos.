-- Aplicado no Supabase pela migração crm_linhas (22/12/2026). Dados de clientes nunca entram neste arquivo.
create table public.crm_linhas(
 aba text not null check(aba in ('Clientes','Eventos','Pagamentos','Leads','Contratos','Vendas','CRM')),
 linha integer not null check(linha between 1 and 5000),
 dados jsonb not null default '{}' check(jsonb_typeof(dados)='object'),
 pendente boolean not null default true,
 atualizado_em timestamptz not null default now(),
 atualizado_por uuid default auth.uid(),
 primary key(aba,linha));
alter table public.crm_linhas enable row level security;
revoke all on public.crm_linhas from anon,authenticated;
grant select,insert,update on public.crm_linhas to authenticated;
-- Políticas crm_ler, crm_criar e crm_mudar: só staff_profiles ativo com role coordinator.
-- Função crm_gravar(ops): confere os valores que a tela tinha e grava tudo ou nada; roda com as permissões de quem chama.
