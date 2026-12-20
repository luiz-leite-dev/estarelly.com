#!/usr/bin/env bash
# Instala o Chrome estável e o MCP do Chrome DevTools e registra o servidor no Codex.
# Idempotente e tolerante a falhas: nunca impede a criação do Codespace.
set -u

CHROME_BIN="/usr/bin/google-chrome"

install_chrome() {
  if command -v google-chrome >/dev/null 2>&1; then
    echo "Chrome já instalado: $(google-chrome --version)"
    return 0
  fi
  if [ "$(uname -m)" != "x86_64" ]; then
    echo "Arquitetura $(uname -m) não suportada pelo .deb do Chrome; pulando."
    return 1
  fi
  local deb="/tmp/google-chrome-stable_current_amd64.deb"
  curl -fsSL -o "$deb" https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb || return 1
  sudo apt-get update -y || return 1
  sudo apt-get install -y "$deb" || return 1
  rm -f "$deb"
  google-chrome --version
}

install_mcp() {
  npm install --global chrome-devtools-mcp@latest
}

register_codex() {
  if ! command -v codex >/dev/null 2>&1; then
    echo "Codex CLI não encontrado; registre o MCP depois com o comando do ADR 0008."
    return 1
  fi
  if codex mcp list 2>/dev/null | grep -q "chrome-devtools"; then
    echo "MCP chrome-devtools já registrado no Codex."
    return 0
  fi
  codex mcp add chrome-devtools -- chrome-devtools-mcp \
    --headless --isolated \
    --executablePath="$CHROME_BIN" \
    --chromeArg=--no-sandbox \
    --chromeArg=--disable-dev-shm-usage
}

install_chrome || echo "AVISO: falha ao instalar o Chrome."
install_mcp || echo "AVISO: falha ao instalar o chrome-devtools-mcp."
register_codex || echo "AVISO: falha ao registrar o MCP no Codex."
exit 0
