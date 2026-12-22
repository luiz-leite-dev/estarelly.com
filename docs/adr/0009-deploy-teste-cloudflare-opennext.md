# ADR 0009: Deploy de teste na Cloudflare com OpenNext

## Contexto

A Fase 1 do roadmap exige validar uma página Next.js em um Worker Cloudflare e uma consulta PostgreSQL através do Hyperdrive. O projeto já usa `pg` e Next.js 16.2.12. O teste não deve precisar de credenciais do Neon no repositório, Codespace ou workflow.

## Decisão

- Usar `@opennextjs/cloudflare` 1.20.2, compatível com o Next.js atual, e Wrangler 4.176.1.
- Publicar um Worker de teste chamado `estarelly-cloudflare-test`, configurado em `wrangler.jsonc` com `nodejs_compat`, o binding `HYPERDRIVE` de ID `d1965b9cc4144df0abcdfc17d7dd07b2` e `APP_ENV=production`.
- A página `/cloudflare-check` obtém `env.HYPERDRIVE.connectionString` e usa `pg` para executar somente `SELECT 1`.
- O workflow manual publica o Worker com `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` armazenados nos segredos do GitHub. Não usa credenciais do Neon.
- Declarar `pg-cloudflare` 1.4.1 diretamente e incluir seus arquivos `dist` e `esm` em `outputFileTracingIncludes`. O tracing padrão do Next.js não copia os arquivos da condição `workerd` do pacote opcional, o que faz o bundle OpenNext falhar. A correção segue a [orientação de troubleshooting do OpenNext](https://opennext.js.org/cloudflare/troubleshooting) e o workaround confirmado no [issue do projeto](https://github.com/opennextjs/opennextjs-cloudflare/issues/1214).

## Consequências e resultado

- O build OpenNext foi concluído e uma requisição ao Worker local pelo Wrangler retornou HTTP 200 com `SELECT 1 retornou 1`, usando o Postgres local.
- `wrangler deploy --dry-run` também validou o bundle e reconheceu o binding `HYPERDRIVE` e `APP_ENV=production`, sem publicar ou conectar ao banco remoto.
- O deploy remoto foi concluído com sucesso pelo workflow [Deploy de teste na Cloudflare, execução 51191749672](https://github.com/luiz-leite-dev/estarelly.com/actions/runs/51191749672), em 22/12/2026. O Worker `estarelly-cloudflare-test` foi publicado com o binding `HYPERDRIVE`.
- A URL `https://estarelly-cloudflare-test.estarelly.workers.dev/cloudflare-check` respondeu HTTP 200 e exibiu `SELECT 1 retornou 1`, confirmando a consulta pelo Hyperdrive.
- As tentativas anteriores falharam antes desta execução bem-sucedida; após configurar `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` apenas para satisfazer a checagem local do Wrangler, o deploy e a consulta remota passaram. O plano B do ADR 0007 não foi acionado.
