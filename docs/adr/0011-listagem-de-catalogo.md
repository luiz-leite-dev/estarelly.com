# ADR 0011: Listagem server-rendered do catálogo

## Contexto

A página de listagem precisa oferecer busca, filtro por categoria e ordenação sem criar uma API pública separada. Os dados do catálogo estão no schema `app` e os parâmetros chegam pela URL do navegador.

## Decisão

- Implementar `/produtos` como página server-rendered do App Router, consultando o PostgreSQL pelo cliente centralizado.
- Validar os parâmetros `q`, `category` e `sort` com Zod. A busca cobre nome e descrição; a categoria usa o slug; a ordenação aceita somente opções fixas de data, nome e preço.
- Usar consultas SQL parametrizadas para os valores de busca e categoria e manter a expressão de ordenação em uma lista fechada no servidor.
- Renderizar o preço em reais a partir do valor decimal `numeric(12,2)` e manter uma mensagem vazia quando não houver produtos correspondentes.

## Consequências

- A busca e os filtros não dependem de JavaScript no cliente para enviar o formulário GET.
- Os testes E2E usam o servidor em execução e linhas temporárias no PostgreSQL local, verificando busca, categoria e ordem de preço sem mocks.
