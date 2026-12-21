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
- O deploy remoto ainda não foi executado: o GitHub só permite disparar `workflow_dispatch` quando o arquivo do workflow existe na branch padrão, e esta alteração está em revisão no PR. Portanto, a conectividade remota ainda não tem resultado.
- A tarefa permanece aberta no roadmap até a execução do workflow e a verificação da página remota. Não houve falha de deploy remoto; o plano B do ADR 0007 não foi acionado. Se o deploy ou a consulta remota falhar, registrar a falha e acionar o plano B (container Node em Render ou Railway) previsto no ADR 0007.
