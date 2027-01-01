# ADR 0012: Campos operacionais e legados do catálogo

## Contexto

O modelo inicial de catálogo (ADR 0010) cobre categorias, produtos, variações, imagens e estoque, mas não possui os campos necessários para a operação sob encomenda, cálculo de frete, promoções e migração da Loja Integrada (ADR 0011). Os valores reais de prazo de produção, peso e dimensões das embalagens ainda não foram confirmados pela marca, portanto nenhum valor fictício pode ser preenchido como padrão.

## Decisão

Adicionar em `app.products`, por meio da migração `0003_catalog_operational_fields`, os seguintes campos:

- `production_lead_time_days` (`integer`, anulável): prazo de produção por peça em dias úteis, com `CHECK` garantindo valor não negativo quando informado. Permanece `NULL` enquanto a marca não confirmar o prazo de cada peça.
- `status` (`text`, `NOT NULL`, padrão `'made_to_order'`): disponibilidade do produto, restrita por `CHECK` a `'made_to_order'` (sob encomenda), `'in_stock'` (pronta entrega) ou `'inactive'` (inativo), com índice para filtragem. Optou-se por `text` com `CHECK` em vez de `ENUM` do PostgreSQL para facilitar evoluções futuras sem as restrições de `ALTER TYPE` em transações.
- `sale_price` (`numeric(12, 2)`, anulável): preço promocional em reais, mantido como string decimal no Drizzle como `price`, com `CHECK` garantindo valor não negativo e menor ou igual a `price`.
- `weight_grams` (`integer`, anulável) e `height_cm`, `width_cm`, `length_cm` (`numeric(8, 2)`, anuláveis): peso e dimensões da embalagem para cotação de frete (Melhor Envio), todos com `CHECK` exigindo valor positivo quando informados. O peso em gramas inteiras evita arredondamentos de ponto flutuante e as dimensões decimais em centímetros preservam medidas exatas.
- `legacy_store_id` (`text`, anulável) e `legacy_url` (`text`, anulável): identificador e URL legados da Loja Integrada para rastreabilidade da migração e redirecionamentos futuros (Fase 8). Ambos têm índice único (que permite múltiplos `NULL` no PostgreSQL) e `CHECK` rejeitando strings vazias ou compostas apenas por espaços.

Campos ainda não incluídos nesta tarefa (`published_at`, destaque editorial e `meta_content_id`) permanecem fora do escopo e serão avaliados nas tarefas correspondentes.

## Consequências

- A migração é aditiva e compatível com os produtos já importados na branch `staging` do Neon: todas as colunas novas são anuláveis, exceto `status`, que recebe o padrão `'made_to_order'` sem reescrever a tabela no PostgreSQL 11+.
- A aplicação da migração em `staging` e produção continua seguindo o passo manual documentado em `docs/runbooks/migracao-producao.md`.
- Consultas existentes em `app/produtos/page.tsx` e no importador continuam funcionando sem alterações imediatas. O preenchimento desses campos na importação e sua exibição na listagem/página de produto ficam preparados para as próximas tarefas.
