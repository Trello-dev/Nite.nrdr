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

## Login Google ainda precisa de configuração manual

1. No Supabase Dashboard, abra Authentication → Sign In / Providers → Google e habilite o provedor.
2. Crie as credenciais OAuth no Google Cloud Console e informe o Client ID e Client Secret no Supabase. Não coloque o Client Secret no código.
3. Em Authentication → URL Configuration, configure `http://localhost:3000` como Site URL e adicione `http://localhost:3000/auth/callback` em Redirect URLs. Na publicação, inclua também o domínio real.
4. Faça login pela primeira vez com a conta que será administradora.
5. Em Authentication → Users, copie o UUID dessa conta e atribua o papel de admin usando o SQL abaixo no SQL Editor. Substitua o UUID.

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

**Já preparado:** identidade NITE.NRDR, interface responsiva, navegação desktop/mobile, cliente Supabase browser/server, fluxo OAuth Google e callback, navegação pública, biblioteca compartilhada de Assets e diretório de Criadores com cadastro e remoção administrativos. As permissões públicas foram restringidas a leitura e verificadas no banco.

**Pendente:** realizar o primeiro login Google, promover a conta proprietária a admin, concluir o teste do callback no endereço do Codeflow, implementar gerenciamento administrativo de notícias e demais áreas e finalizar as páginas internas. A interface ainda contém conteúdo demonstrativo.
