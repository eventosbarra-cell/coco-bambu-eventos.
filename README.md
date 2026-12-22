# Gestão de eventos - Coco Bambu Recreio

Site interno com login: funil, calendário, vendas, pagamentos e ficha do cliente.

- `index.html`, `app.js`, `logo.png`: o site, publicado pelo GitHub Pages.
- `database/crm_linhas.sql`: tabela e função usadas pelo site no Supabase.
- `antigo/`: primeira versão do site, guardada para consulta.

Este repositório é público. Nunca coloque aqui dados de clientes, senhas ou chaves secretas. A chave em `app.js` é a chave pública do Supabase: quem protege os dados são o login e as regras de acesso (RLS).

Só enxerga os eventos quem tem usuário em Supabase Authentication e está em `staff_profiles` como `coordinator` ativo.

O dia a dia usa um link secreto (`#chave=...`), conferido no banco por `crm_ler_link` e `crm_gravar_link`. A chave nunca é escrita neste repositório. Dados de contrato (CPF, RG) não passam por esse link.
