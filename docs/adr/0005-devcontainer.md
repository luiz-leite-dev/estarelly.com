# ADR 0005: Ambiente de desenvolvimento no Codespaces

## Contexto

A Fase 0 do roadmap pede um Dev Container com Node LTS, Playwright e um agente de terminal para padronizar o ambiente de desenvolvimento.

## Decisão

Usar a imagem oficial `mcr.microsoft.com/devcontainers/typescript-node:24`, alinhada ao Node 24 do CI. Instalar Chromium com `npx playwright install --with-deps` usando a versão de Playwright já travada no projeto, em vez de adicionar uma feature comunitária de browser. Instalar o Codex CLI oficial com o pacote npm `@openai/codex`, pois o ambiente precisa disponibilizar um agente no terminal e o CLI não é uma dependência da aplicação.

A autenticação do CLI permanece interativa por usuário; nenhuma credencial é armazenada no repositório.

## Consequências

A criação do Codespace instala dependências npm, Chromium e suas dependências de sistema, o que aumenta o tempo inicial de preparação. Após a criação, o comando `codex` fica disponível no terminal; cada pessoa entra na própria conta.
