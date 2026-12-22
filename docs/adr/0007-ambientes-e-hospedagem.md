# ADR 0007: Ambientes e hospedagem

## Contexto

O projeto precisa ser barato, ter produção sem hibernação e permitir que agentes de IA desenvolvam e testem sem risco para dados reais. A Vercel Hobby não permite uso comercial, portanto não serve para a loja em produção.

## Decisão

Três ambientes, com o Neon usado somente em preview e produção. O Vercel é usado exclusivamente para previews; a produção comercial permanece na Cloudflare.

| Ambiente | Aplicação                                              | Banco                                                                                | Segredos                                                              |
| -------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| Local    | Codespace                                              | Postgres em container, sem Neon                                                      | `.env.local` com URL do Postgres local; nenhuma credencial do Neon    |
| Preview  | Vercel Preview ligado ao GitHub                        | Branch efêmero do Neon, gerenciado pela integração Neon–Vercel a partir de `staging` | Integração Neon–Vercel; URLs de conexão injetadas no ambiente Preview |
| Produção | Cloudflare Workers (adaptador OpenNext) com Hyperdrive | Branch principal do Neon                                                             | Strings de conexão no provedor de hospedagem e no CI de deploy        |

Regras:

- A região do projeto Neon é `aws-sa-east-1`.
- O branch `staging` contém apenas dados fictícios do seed e é criado antes de a produção receber dados reais.
- Branches de preview nunca derivam da produção, para não copiar dados pessoais de clientes (LGPD).
- A integração Neon–Vercel cria e remove os branches de preview conforme o ciclo de vida do deploy/PR; ela substitui o workflow de GitHub Actions que gerenciaria esses branches.
- O `vercel.json` define `npm run vercel-build`, que executa `db:migrate` e `db:seed` somente quando `VERCEL_ENV=preview`, antes de `next build`.
- O seed bloqueia produção usando `APP_ENV=production`. O `NODE_ENV` não identifica o ambiente de aplicação, pois o Vercel usa `NODE_ENV=production` também durante builds de preview.
- O ambiente de produção da Cloudflare deve definir `APP_ENV=production`; essa variável não é derivada de `NODE_ENV`.
- O app usa a URL pooled (`DATABASE_URL`); migrações e seed usam a URL direta (`DATABASE_URL_UNPOOLED`).
- Migrações em produção rodam em passo manual, aprovado por humano, após o merge na `main`.
- O agente não tem acesso aos segredos do ambiente GitHub `production`, incluindo a credencial `DATABASE_URL_UNPOOLED` usada pelo workflow manual de migração.
- Credenciais do Neon e de produção nunca ficam no Codespace.
- Antes de qualquer funcionalidade de loja, fazer um deploy de teste (uma página e uma consulta ao banco) na Cloudflare.

## Consequências

- Custo inicial próximo de zero, mas com limites do plano gratuito da Cloudflare (CPU curta por requisição e limite diário de consultas no Hyperdrive); revisar antes do lançamento e considerar o plano pago.
- O adaptador do Next.js para Workers (OpenNext ou vinext) é a parte menos madura da stack; o deploy de teste existe para reduzir esse risco. O build dedicado a previews na Vercel não altera o alvo de produção.
- Plano B de hospedagem: container Node (Render ou Railway pagos) com o mesmo código `pg`.

## Resultado dos testes de preview

- O build de preview aplicou as migrações e o seed antes do `next build` (commit `11cbd72`).
- O branch efêmero do Neon foi criado a partir de `staging` e removido ao fechar o PR de teste `test/preview-lifecycle`.
- Os branches `staging` e `production` permaneceram intactos.
