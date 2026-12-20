# ADR 0007 - Ambientes e hospedagem

## Status

Aceita

## Contexto

O projeto precisa ser barato, ter producao sem hibernacao e permitir que agentes de IA desenvolvam e testem sem risco para dados reais. A Vercel Hobby nao permite uso comercial, portanto nao serve para a loja em producao.

## Decisao

Tres ambientes:

| Ambiente | Aplicacao                                              | Banco                                                         | Segredos                               |
| -------- | ------------------------------------------------------ | ------------------------------------------------------------- | -------------------------------------- |
| Local    | Codespace                                              | Postgres em container                                         | Segredos do Codespaces (somente local) |
| Preview  | Deploy de preview por PR                               | Branch do Neon criado a partir de `staging` (dados ficticios) | Segredos do GitHub Actions             |
| Producao | Cloudflare Workers (adaptador OpenNext) com Hyperdrive | Branch principal do Neon                                      | Segredos do provedor e do CI de deploy |

Regras:

- Branches de preview nunca derivam da producao, para nao copiar dados pessoais de clientes (LGPD).
- Branches de preview sao apagados ao fechar o PR.
- App usa a URL pooled (`DATABASE_URL`); migracoes e seed usam a URL direta (`DATABASE_URL_UNPOOLED`).
- Migracoes em producao rodam em passo manual, aprovado por humano, apos o merge na `main`.
- Credenciais de producao nunca ficam no Codespace.
- Antes de qualquer funcionalidade de loja, fazer um deploy de teste (uma pagina e uma consulta ao banco) na Cloudflare.

## Consequencias

- Custo inicial proximo de zero, mas com limites do plano gratuito da Cloudflare (CPU curta por requisicao e limite diario de consultas no Hyperdrive); revisar antes do lancamento e considerar o plano pago.
- O adaptador do Next.js para Workers (OpenNext ou vinext) e a parte menos madura da stack; o deploy de teste existe para reduzir esse risco.
- Plano B de hospedagem: container Node (Render ou Railway pagos) com o mesmo codigo `pg`.
