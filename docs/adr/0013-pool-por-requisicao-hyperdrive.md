# ADR 0013: Pool de banco por requisição no Hyperdrive

## Contexto

Em 2 de janeiro de 2027, a listagem de produtos da homologação na Cloudflare (`/produtos`) falhava de forma intermitente, caindo no estado de erro "Não conseguimos abrir o catálogo agora". O log de Observability do Worker `estarelly-homologacao` registrou, na mesma hora, 42 sucessos e 45 erros, com a mensagem: "The Workers runtime canceled this request because it detected that your Worker's code had hung and would never generate a response".

A causa estava em `src/db/client.ts`: o `Pool` do `pg` era global de módulo e reutilizado entre requisições. No runtime dos Workers, conexões abertas numa requisição não podem ser reutilizadas em outra; o pool reaproveitava uma conexão morta, a consulta travava e o runtime cancelava a requisição. A documentação da Cloudflare para Hyperdrive com Neon recomenda criar um cliente novo a cada requisição, pois quem mantém o pool real de conexões é o Hyperdrive.

## Decisão

- Nova função `withPool(run)` em `src/db/client.ts` como caminho padrão para consultas em rotas e páginas.
- Em `APP_ENV=staging` ou `production` (Cloudflare com Hyperdrive), cada chamada cria um `Pool` novo, executa as consultas e encerra o pool ao final (`pool.end()` em `finally`).
- Fora da Cloudflare (local e Preview da Vercel, com `DATABASE_URL`), `withPool` reutiliza o pool global, que é o padrão correto nesses ambientes.
- Timeouts explícitos no pool (`connectionTimeoutMillis` de 10s e `query_timeout` de 15s) para uma falha de banco virar erro rápido em vez de travar até o cancelamento do runtime.
- `getPool`/`getDb` permanecem para testes de integração e uso fora de requisição; rotas e páginas devem usar `withPool`.

## Consequências

- A listagem (`app/produtos/page.tsx`) e a rota de status (`app/api/v1/status/route.ts`) passam a usar `withPool`.
- Criar um pool por requisição não abre conexão nova com o Neon a cada acesso: o Hyperdrive mantém as conexões com a origem e reaproveita entre requisições.
- Novos códigos que consultam o banco em requisição (página de produto, carrinho, pedidos) devem usar `withPool` ou uma variante com Drizzle sobre o pool da requisição, nunca o pool global na Cloudflare.
