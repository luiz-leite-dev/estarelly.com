# ADR 0011: Listagem do catálogo

## Contexto

A vitrine `/produtos` atende um catálogo pequeno de peças sob encomenda, com tráfego majoritariamente móvel. O catálogo usa as tabelas existentes em `app`; preço, categoria, variações e imagens são consultados no servidor. A interface precisa oferecer busca e refinamento sem uma API separada e manter links compartilháveis.

## Decisão

- A rota `/produtos` permanece um Server Component dinâmico e consulta PostgreSQL pelo cliente centralizado. O servidor entrega à vitrine os produtos, categorias, preços, imagens e variações já existentes no banco.
- `ProductListing` é um Client Component restrito às interações: busca, filtros, ordenação, drawer móvel e favoritos. Busca e filtros são aplicados no catálogo carregado no navegador; parâmetros em `useSearchParams` são a fonte de estado compartilhável e são preservados ao atualizar cada controle.
- A busca normaliza acentos e caixa, procura termos completos e usa um mapa pequeno de sinônimos ligado a peças existentes, incluindo capa e manto. Não amplia termos com base em descrições genéricas.
- Os controles usam apenas dados disponíveis: categoria, tamanho e cor derivados do catálogo, faixa sobre `price` e ordenação por preço, data de cadastro ou nome. Sem consulta, a opção padrão é apresentada como “Nome (A–Z)”. A ordem “Data de cadastro” usa `created_at`; importações com datas iguais não têm uma ordem de novidade confiável.
- Favoritos são locais ao navegador, sem conta. Ao exibir favoritos, a listagem elimina IDs repetidos e os que não pertencem ao catálogo carregado.
- Os cards exibem “Feito sob encomenda”. O componente aceita `production_lead_time_days` opcional, mas a rota só o informa quando o schema oferecer o campo; nenhum prazo é presumido.
- Imagens reservam proporção 3:4 e recebem prioridade apenas nos dois primeiros cards. Os filtros ficam em drawer acessível no celular e em painel inline em telas maiores.
- A faixa de preço invertida exibe um aviso e deixa de restringir resultados até que os valores sejam corrigidos. Os campos atualizam a URL ao perder foco, evitando uma navegação a cada tecla.
- Não há validação Zod de query no servidor nem formulário GET: a filtragem atual é no cliente e os parâmetros são lidos pela API de navegação do Next.js.

## Dados pendentes

Não criar migração nesta decisão. A evolução do schema deve considerar, no mínimo:

- `production_lead_time_days`: prazo de produção;
- status/disponibilidade: sob encomenda, pronta entrega ou inativo;
- `sale_price`: preço promocional;
- `published_at` e/ou destaque editorial: data de publicação e critério confiável para “Novidades” e relevância;
- peso e dimensões para cálculo de frete;
- IDs e URLs legados da Loja Integrada;
- `meta_content_id`.

Enquanto esses dados não existirem, a listagem não os simula. Em particular, a ordenação de cadastro não representa publicação ou destaque, e a ordenação de relevância só prioriza correspondências de nome quando existe busca.

## Consequências

- A listagem não precisa de uma rota de API pública ou dependência de Zod para seus filtros.
- A URL restaura busca, filtros e ordenação, enquanto favoritos persistem localmente e são intersectados com os produtos atuais.
- E2E da listagem usa o servidor em execução e registros temporários no PostgreSQL local, sem mocks dos dados da rota.
- A implementação não altera schema, checkout ou página de produto. Os campos pendentes exigem uma decisão e migração futura antes de oferecer prazos, preço promocional, disponibilidade granular, frete ou ordenação editorial confiável.
