# Perguntas e bloqueios

## Banco Postgres local indisponível neste ambiente

O teste de repetição do seed falhou porque o host `postgres` configurado em `.env.local` não resolve neste ambiente de execução (`getaddrinfo ENOTFOUND postgres`). A migração, o seed idempotente e o teste de conexão precisam ser executados no Codespace com o serviço Postgres do `.devcontainer/docker-compose.yml` ativo. Depois, rode `npm run db:migrate`, `npm run db:seed` e `npm run test`.
