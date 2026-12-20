# ADR 0008: Chrome e MCP do DevTools no devcontainer

## Contexto

Os agentes de IA precisam inspecionar e depurar a aplicação em um navegador real a partir do terminal do Codespaces. Instalações feitas à mão (Chrome, pacote global do npm e `~/.codex/config.toml`) se perdem a cada rebuild do Codespace.

## Decisão

Criar o script `.devcontainer/setup-browser.sh`, chamado ao final do `postCreateCommand`. O script instala o Google Chrome estável a partir do `.deb` oficial, instala globalmente o pacote `chrome-devtools-mcp` e registra o servidor no Codex com `--headless`, `--isolated`, `--executablePath=/usr/bin/google-chrome` e `--chromeArg=--no-sandbox`.

O script é idempotente e sempre termina com sucesso, imprimindo avisos em caso de falha, para que um problema de rede ou de pacote não impeça a criação do Codespace. O Chromium do Playwright continua instalado separadamente para os testes de ponta a ponta.

## Consequências

- A criação do Codespace fica mais lenta, pois baixa o Chrome e o pacote npm.
- O pacote usa `@latest`, então uma versão nova pode alterar o comportamento; se isso causar problemas, travar a versão no script.
- O `.deb` do Chrome só é instalado em arquitetura x86_64.
- Se o script falhar, o registro pode ser refeito manualmente com `bash .devcontainer/setup-browser.sh`.
