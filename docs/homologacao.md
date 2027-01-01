# Homologação persistente na Cloudflare

A homologação mantém um Worker separado (`estarelly-homologacao`), sempre na versão mais recente da `main`, conectado à branch `staging` do Neon via Hyperdrive. Previews de PR continuam na Vercel (ADR 0007).

## Configuração na Cloudflare (já concluída)

- **Hyperdrive:** `estarelly-staging` (ID `fbd526d6e527497e9988afdde7a5cddd`), ligado à branch `staging` do Neon, com cache de consultas desligado.
- **Zero Trust Free:** ativo no team domain `estarelly.cloudflareaccess.com`.
- **Token de CI:** `estarelly-github-actions` com permissão `Workers Scripts Edit` (segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` já existentes no GitHub Actions).
- **Segurança:** o ID do Hyperdrive não é segredo; a connection string nunca entra no repositório nem no Codespace.

## Endereço esperado

- `https://estarelly-homologacao.<subdomínio>.workers.dev`
- Pelo subdomínio `estarelly.workers.dev` já registrado no deploy de teste (ADR 0009), o endereço esperado é `https://estarelly-homologacao.estarelly.workers.dev`.

## Como o deploy acontece

- O workflow [cloudflare-staging-deploy.yml](../.github/workflows/cloudflare-staging-deploy.yml) dispara automaticamente a cada **push na `main`** (merge de PR) e também aceita disparo manual (`workflow_dispatch`) restrito à `main`. Não roda em PR.
- Usa grupo `concurrency: cloudflare-homologacao` (`cancel-in-progress: false`) para não empilhar deploys nem interromper uma publicação em andamento.
- Executa o build OpenNext com `--env staging` e publica com `wrangler deploy --env staging`, usando `env.staging` do [wrangler.jsonc](../wrangler.jsonc):
  - `name`: `estarelly-homologacao`
  - `APP_ENV`: `staging`
  - `HYPERDRIVE`: ID `fbd526d6e527497e9988afdde7a5cddd`
  - `WORKER_SELF_REFERENCE`: `estarelly-homologacao`
  - `ASSETS`: `.open-next/assets`
- Em `APP_ENV=staging` (assim como em `production`), `src/db/client.ts` lê a conexão diretamente do binding `HYPERDRIVE`.

## Passo manual após o primeiro deploy

O Worker só aparece no painel para proteção pelo Access depois da primeira publicação pela `main`.

1. No painel da Cloudflare, abra **Workers & Pages → `estarelly-homologacao` → Settings → Access** (ou **Domains & Routes** / aba **Access** do Worker) e ative a proteção com o Cloudflare Access.
2. Garanta que o método de login **One-time PIN** (código por e-mail) está habilitado no Zero Trust (`estarelly.cloudflareaccess.com`).
3. Crie ou selecione a política permitindo acesso **somente** aos e-mails de Kayo e Clau (ação **Allow**, regra por e-mail exato).
4. Verifique em janela anônima que:
   - Quem não está na lista não acessa o endereço e recebe a tela do Cloudflare Access.
   - Kayo e Clau conseguem entrar usando apenas o código enviado por e-mail, sem conta na Cloudflare.
   - `/produtos` exibe os 9 produtos da branch `staging` do Neon e `/cloudflare-check` retorna `SELECT 1 retornou 1`.
