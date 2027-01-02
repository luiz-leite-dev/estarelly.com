# Página /links em produção (antes da virada da loja)

Enquanto a loja nova não substitui a Loja Integrada, apenas a página
`/links` responde no domínio de produção, servida pelo Worker
`estarelly-producao`. Todo o resto de `estarelly.com` continua como está
(redirecionando para a Loja Integrada).

## Como funciona

- `env.production` no `wrangler.jsonc` publica o Worker `estarelly-producao`
  com rotas apenas para `estarelly.com/links*`, `www.estarelly.com/links*`
  e os arquivos que a página carrega (`/_next/*`, `/references/*`,
  `/favicon.ico`).
- A variável `STORE_URL` desse ambiente aponta o botão Loja para
  `https://estarelly.lojaintegrada.com.br`. Na homologação e no Preview,
  sem `STORE_URL`, o botão continua para `/produtos`.
- O workflow `.github/workflows/cloudflare-production-deploy.yml` publica o
  Worker a cada merge na `main`, igual ao de homologação.
- O token do GitHub Actions precisa de Workers Scripts Edit e Workers
  Routes Write na zona `estarelly.com` para criar as rotas no deploy.

## Passo manual único (painel da Cloudflare)

Se, após o primeiro deploy, `estarelly.com/links` continuar redirecionando
para a Loja Integrada, a regra de redirecionamento atual tem prioridade
sobre a rota do Worker. Nesse caso, no painel da Cloudflare, em
**Rules → Redirect Rules**, editar a regra que redireciona para
`estarelly.lojaintegrada.com.br` para excluir o caminho `/links`
(condição: caminho da URI não começa com `/links`), sem alterar o restante.

## Conferência

1. Abrir `https://estarelly.com/links` no celular: página de links com
   Loja, Instagram e WhatsApp; Loja abre a Loja Integrada.
2. Abrir `https://estarelly.com` e outra página qualquer: comportamento
   atual preservado.
3. Escanear o QR Code do cartão: cai na página de links.

## Na virada da loja nova (Fase 8)

Remover `STORE_URL` do `env.production` (botão Loja volta para
`/produtos`), ampliar as rotas do Worker para o domínio inteiro e remover
a regra de redirecionamento para a Loja Integrada.
