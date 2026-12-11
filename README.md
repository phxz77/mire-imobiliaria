# MIRE Imobiliária

Plataforma de compra, venda e aluguel da MIRE, com site público, catálogo, páginas de imóveis e painel administrativo.

Sem Supabase configurado, os dados ficam em `data/db.json` e as imagens em `public/uploads`. Esse modo serve para desenvolver e apresentar a plataforma neste computador. Para publicar, use Supabase.

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação

```bash
npm install
copy .env.example .env.local
npm run dev
```

No PowerShell, a cópia do ambiente é `Copy-Item .env.example .env.local`.

Abra `http://localhost:3000`.

O arquivo `.env.local` desta entrega já vem preenchido para o acesso local. A senha inicial do painel está nesse arquivo, na variável `ADMIN_PASSWORD`. Troque a senha e o `ADMIN_SESSION_SECRET` antes de colocar o site no ar.

## Variáveis

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Endereço público, usado em canonical, sitemap e Open Graph |
| `ADMIN_EMAIL` | E-mail do acesso local e, se quiser, do administrador no Supabase |
| `ADMIN_PASSWORD` | Senha do acesso local. Se contiver `#`, coloque o valor entre aspas. Não commitar o valor real |
| `ADMIN_SESSION_SECRET` | Segredo da sessão, com pelo menos 32 caracteres |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave anônima, usada só no login |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privada. Só no servidor. Nunca em `NEXT_PUBLIC_` |

## Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No SQL Editor, execute `supabase/schema.sql`.
3. Em Authentication, crie o usuário da equipe.
4. Em Authentication → Users, edite o usuário e defina `app_metadata` como `{ "role": "admin" }`.
5. Preencha as três variáveis do Supabase no `.env.local` ou no painel da hospedagem.
6. Reinicie o servidor. A partir daí o site deixa de usar o arquivo local.

O schema cria tipos de imóvel, a localidade de Engenheiro Coelho, RLS e o bucket público `properties`. Leads e anúncios de proprietários não ficam legíveis pela chave anônima. A aplicação grava esses dados no servidor, com a service role, depois de validar o formulário.

Imóveis de demonstração existem apenas no modo local. No painel, use **Remover demonstrações** antes de divulgar o site. Não publique a vitrine de exemplo como se fossem ofertas reais.

## O que a equipe administra

Em `/admin/login`:

- imóveis: criar, editar, excluir, publicar, destacar, definir venda ou aluguel, fotos, características, código e localização
- leads, com status Novo, Em atendimento, Em negociação e Concluído
- pedidos de anúncio enviados por proprietários, sem publicação automática
- textos, contato, banners e imagens institucionais
- cidades atendidas e tipos de imóvel

## Publicação

O projeto é Next.js e pode ser publicado na Vercel ou em outro host Node.

1. Configure as variáveis de produção, incluindo a URL real em `NEXT_PUBLIC_SITE_URL`.
2. Use Supabase. O arquivo `data/db.json` não persiste em hospedagem serverless.
3. Rode `npm run build`.
4. Faça o deploy do repositório.

```bash
npm run build
npm start
```

## Identidade

O guia da marca está em `docs/IDENTIDADE-VISUAL.md`. Os símbolos também estão em `public/brand`.
