# ADR 0010: Modelo inicial do catálogo

## Contexto

A Fase 1 precisa modelar categorias, produtos, variações, imagens e estoque. O catálogo real, incluindo nomes, preços, fotos, tamanhos e cores, ainda depende de confirmação da marca e não deve ser inventado no seed.

## Decisão

- Usar as tabelas `app.categories`, `app.products`, `app.product_variants` e `app.product_images`.
- Cada produto pertence a uma categoria. Categorias e produtos têm `slug` único para identificação estável em URLs futuras.
- Guardar o preço base do produto em reais como `numeric(12,2)`. O Drizzle lê e escreve esse valor como string decimal para preservar exatidão; o banco rejeita preços negativos.
- Representar cada variação como um SKU do produto, com tamanho e cor opcionais. O estoque é um inteiro não negativo, iniciado em zero, validado por uma restrição no banco.
- Guardar imagens no nível do produto por `storage_key`, texto alternativo e posição. A chave não depende de um provedor; a integração com R2 será feita na tarefa de upload.
- Exigir texto alternativo em toda imagem cadastrada. Excluir um produto remove suas variações e imagens; uma categoria com produtos não pode ser removida.
- Não inserir produtos no seed até a marca fornecer o catálogo real.

## Consequências

- A criação, leitura e restrição contra estoque negativo são verificadas com PostgreSQL real nos testes de integração.
- Todas as variações usam o preço base do produto neste modelo inicial.
- O catálogo fica armazenado no schema `app`, mantendo a migração versionada e os dados do catálogo separados do schema público.
