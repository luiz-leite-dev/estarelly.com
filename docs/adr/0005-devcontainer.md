# ADR 0005: Ambiente de desenvolvimento no Codespaces

## Contexto

A Fase 0 do roadmap pede um Dev Container com Node LTS, Playwright e um agente de terminal para padronizar o ambiente de desenvolvimento. A Fase 1 acrescenta um Postgres local, que precisa estar acessível a partir do Codespace sem credenciais do Neon.

## Decisão

Usar Docker Compose (`.devcontainer/docker-compose.yml`) com dois serviços: `app`, baseado na imagem oficial `mcr.microsoft.com/devcontainers/typescript-node:24`, alinhada ao Node 24 do CI, e `postgres`, baseado em `postgres:17-alpine`, com volume nomeado e healthcheck. O `.env.local` aponta para o host `postgres`, que só resolve dentro da rede do Compose.

O `devcontainer.json` usa `dockerComposeFile` e `service` e não declara `image`: a imagem do serviço `app` fica somente no Compose, pois a especificação de dev containers não exige `image` em configurações baseadas em Compose. Declarar as duas fontes ao mesmo tempo coincidiu, neste projeto, com a criação de um container único, sem o Postgres, e o host `postgres` deixou de resolver.

Instalar Chromium com `npx playwright install --with-deps` usando a versão de Playwright já travada no projeto, em vez de adicionar uma feature comunitária de browser. Instalar o Codex CLI oficial com o pacote npm `@openai/codex`, pois o ambiente precisa disponibilizar um agente no terminal e o CLI não é uma dependência da aplicação. O Chrome e o MCP do DevTools seguem o ADR 0008.

A autenticação do CLI permanece interativa por usuário; nenhuma credencial é armazenada no repositório.

## Consequências

A criação do Codespace instala dependências npm, Chromium e suas dependências de sistema, o que aumenta o tempo inicial de preparação. Após a criação, o comando `codex` fica disponível no terminal; cada pessoa entra na própria conta.

Mudanças no `devcontainer.json` ou no `docker-compose.yml` exigem **Codespaces: Rebuild Container**. Um Codespace criado antes do Compose não tem o serviço `postgres` e precisa ser reconstruído. Se o host `postgres` não resolver, confira no log de criação se houve `docker compose up` e o download de `postgres:17-alpine`.
