# ADR 0006 - Driver PostgreSQL: node-postgres (pg) em todos os ambientes

## Status

Aceita

## Contexto

O e-commerce precisa de transacoes interativas (ex.: baixar estoque, criar pedido e itens de forma atomica). O driver `neon-http` executa uma consulta por requisicao e nao suporta transacoes interativas; so lotes nao interativos. O modo WebSocket do driver serverless do Neon suporta transacoes, mas nao conecta a um Postgres local comum. A hospedagem prevista e a Cloudflare Workers, onde o Hyperdrive oferece pool de conexoes sobre TCP e recomenda o `pg`.

## Decisao

Usar `pg` (node-postgres, versao 8.16.3 ou superior) com Drizzle ORM em TCP nos tres ambientes (local, preview e producao). Na Cloudflare, a conexao passa pelo Hyperdrive. O acesso ao banco fica concentrado em `src/db/client.ts`, para que uma troca futura de driver afete um unico arquivo.

## Consequencias

- O mesmo codigo roda no Postgres local, nos branches de preview do Neon e na producao; muda apenas a URL.
- Transacoes interativas funcionam.
- O Hyperdrive nao pode ser combinado com o driver serverless do Neon (HTTP/WebSocket).
- Workers exigem a flag `nodejs_compat` e nao reaproveitam um pool entre requisicoes; criar um cliente por requisicao, com pool local pequeno.
- Plano B, se o Hyperdrive falhar nos testes: `neon-serverless` (WebSocket) apenas nas rotas com transacao, ou um container Node (Render ou Railway) mantendo o mesmo codigo `pg`.
