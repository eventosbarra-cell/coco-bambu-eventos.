# Coco Bambu Recreio — primeira base
Implementado: login por email/senha via Supabase Auth; perfis de coordenação, financeiro, gerente e operação; isolamento de clientes por client_user_id; dashboard mensal e ciclo Bruna; cadastro de leads/eventos; CRM e recuperação; calendário mensal; agenda de compromissos; registro financeiro.

O período de vendas usa sale_date. Loja: primeiro ao último dia do mês. Bruna: dia 21 do mês anterior até dia 20, com seller igual a Bruna. Eventos e leads declinados ficam fora das visões ativas.

## Primeiro acesso
Criar usuário em Supabase Authentication > Users com email e senha individual. A conta administrativa do painel Supabase NÃO é um login automático neste sistema. Após confirmar qual usuário pertence à Bruna, inserir staff_profiles com seu UUID, nome e role coordinator. Não criar autoaprovação ou primeiro usuário administrador automático.
Equipe usa role finance, manager ou operations. Clientes não recebem staff_profiles; vincular seu auth.users UUID em events.client_user_id.

## Executar
Servir index.html, app.js e style.css por HTTPS ou servidor estático. O projeto usa apenas chave publishable; políticas RLS controlam o acesso. Tokens ficam em memória e nova entrada é necessária após recarregar; renovação de sessão ainda pendente.

## Ainda pendente
Hospedagem e URL; primeiro usuário da Bruna; teste navegador e login real de cada perfil; upload/download por categoria e compilado pós-evento; parceiros e contatos; histórico auditável; edição completa dos dados e pratos; calendário semana/dia; compartilhamento revogável por setor; relatórios almoço/jantar e conversão; portal completo do cliente; atualização de senha e renovação de sessão.

## Validação inicial
node --check app.js passou. Migração aplicada ao projeto gpdkdxxpgtivjrwuarae. Security advisors retornou zero alertas. Consulta como authenticated sem identidade retornou zero eventos. Esses checks não substituem testes de permissão por perfil com dados de teste.
