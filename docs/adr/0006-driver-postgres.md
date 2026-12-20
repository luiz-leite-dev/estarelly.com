# ADR 0006: Driver PostgreSQL com node-postgres (pg) em todos os ambientes

## Contexto

O e-commerce precisa de transações interativas, por exemplo baixar o estoque e criar o pedido e seus itens de forma atômica. O driver `neon-http` executa uma consulta por requisição e não suporta transações interativas, apenas lotes não interativos. O modo WebSocket do driver serverless do Neon suporta transações, mas não conecta a um Postgres local comum. A hospedagem prevista é a Cloudflare Workers, onde o Hyperdrive oferece pool de conexões sobre TCP e recomenda o `pg`.

## Decisão

Usar `pg` (node-postgres, versão 8.16.3 ou superior) com Drizzle ORM em TCP nos três ambientes: local, preview e produção. Na Cloudflare, a conexão passa pelo Hyperdrive. O acesso ao banco fica concentrado em `src/db/client.ts`, para que uma troca futura de driver afete um único arquivo.

## Consequências

- O mesmo código roda no Postgres local, nos branches de preview do Neon e na produção; muda apenas a URL.
- Transações interativas funcionam.
- O Hyperdrive não pode ser combinado com o driver serverless do Neon (HTTP ou WebSocket).
- Workers exigem a flag `nodejs_compat` e não reaproveitam um pool entre requisições; criar um cliente por requisição, com pool local pequeno.
- Plano B, se o Hyperdrive falhar nos testes: `neon-serverless` (WebSocket) apenas nas rotas com transação, ou um container Node (Render ou Railway) mantendo o mesmo código `pg`.
