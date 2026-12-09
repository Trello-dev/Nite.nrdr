# NITE.NRDR | Next.js + Supabase

Base inicial do NITE.NRDR, produto independente criado por TrelloNRDR, com identidade Retro Futurism.

## Projeto Supabase conectado

- Projeto: `Nite.Nrdr`
- Região: `us-west-2`
- Project ref: `epleqcgfutyotvaxplfj`
- URL: `https://epleqcgfutyotvaxplfj.supabase.co`

A publishable key está no `.env.example`. Ela é própria para uso no cliente. Nunca adicione uma `secret` ou `service_role` key ao frontend.

## Rodar localmente

Requisitos: Node.js 20.9+ e npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra `http://localhost:3000`.

## Banco de dados

O schema inicial já foi aplicado ao projeto Supabase conectado e verificado: `profiles`, `news_posts`, `creator_links` e `user_favorites` existem no schema `public`. O arquivo `supabase/schema.sql` documenta as tabelas, permissões e políticas RLS.

## Estado do login Google

O provedor Google e as credenciais OAuth já foram configurados manualmente no Supabase. A URL local `http://localhost:3000/**` também foi adicionada às Redirect URLs. Ainda falta adicionar o endereço de preview do Codeflow, testar o primeiro login e promover a conta proprietária a administradora.

Depois que o primeiro login funcionar:

1. Em Authentication → Users, copie o UUID da conta que será administradora.
2. Atribua o papel de admin usando o SQL abaixo no SQL Editor. Substitua o UUID.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where id = 'UUID_DA_CONTA_ADMIN';
```

Saia e entre novamente para renovar as claims do token. A autorização usa `app_metadata`, nunca `user_metadata`, pois esta última pode ser alterada pelo usuário.

## Segurança

- A navegação e a consulta da biblioteca são públicas; as operações administrativas são protegidas por RLS.
- As tabelas de conteúdo têm RLS habilitado. Visitantes recebem somente `SELECT`; não possuem privilégios de inserir, editar, excluir ou truncar conteúdo.
- Notícias publicadas, links de criadores e metadados de Assets têm leitura pública. Notícias não publicadas ficam restritas ao administrador.
- Favoritos são privados por usuário.
- Apenas a conta com `app_metadata.role = 'admin'` pode gerenciar notícias, links de criadores e Assets.
- O bucket público `nite-assets` permite download público, mas upload, substituição e exclusão exigem papel `admin`.
- Não compartilhe arquivos `.env.local`, Client Secret do Google ou chaves secret/service_role.

## Estado do produto

**Já preparado:** identidade NITE.NRDR, interface responsiva, navegação desktop/mobile, cliente Supabase browser/server, fluxo OAuth Google e callback, navegação pública, biblioteca compartilhada de Assets e diretório de Criadores com cadastro e remoção administrativos, e central de Notícias com rascunhos, publicação, edição e exclusão. As permissões públicas foram restringidas a leitura e verificadas no banco.

**Pendente:** realizar o primeiro login Google, promover a conta proprietária a admin, concluir o teste do callback no endereço do Codeflow, implementar as demais áreas e finalizar as páginas internas. A interface ainda contém conteúdo demonstrativo.
