# Estarelly — The Medieval Atelier

Landing page construída com Next.js 16.2.12 e App Router.

## Visualizar

Instale as dependências e inicie o servidor de desenvolvimento:

```sh
npm install
npm run dev
```

Depois acesse `http://localhost:3000`.

## Verificar o código

Rode o ESLint com as regras Core Web Vitals do Next.js e a checagem de tipos:

```sh
npm run lint
npm run typecheck
```

## Formatação

Formate os arquivos compatíveis com Prettier:

```sh
npm run format
```

Confira se os arquivos já estão formatados:

```sh
npm run format:check
```

## Estilos e componentes

Tailwind CSS v4 está integrado ao PostCSS. O Preflight fica desativado para preservar a base de `app/globals.css`; os estilos HTML globais ficam na camada `base`, e os tokens semânticos do shadcn/ui usam as cores da marca. O alias `@/*` aponta para a raiz do projeto.

Adicione componentes shadcn/ui com o CLI, por exemplo:

```sh
npx shadcn@latest add button
```

Os componentes gerados ficam em `components/ui/`. A função `cn` também está reexportada em `src/lib/utils.ts`; dependências específicas são adicionadas pelo CLI ao gerar cada componente.

## Testar a home de produção

Rode `npm test` para gerar o build de produção, iniciar o servidor em uma porta livre e verificar que `/` retorna 200 e uma rota inexistente retorna 404. O servidor é encerrado ao final do teste.

## Testes ponta a ponta

Instale o Chromium do Playwright uma vez por ambiente e rode a suite e2e:

```sh
npx playwright install chromium
npm run e2e
```

O Playwright inicia o servidor Next.js durante a suite e o encerra ao terminar. Os testes ficam em `tests/e2e/`.

## Validação ao criar commits

O hook de pre-commit executa ESLint e Prettier nos arquivos staged compatíveis. Correções automáticas são incluídas no commit.

## Estrutura

- `app/page.tsx`: página inicial e conteúdo semântico.
- `app/layout.tsx`: layout raiz e metadados.
- `app/globals.css`: identidade visual, responsividade, movimento 3D e redução de movimento.
- `app/menu.tsx`: menu móvel interativo.
- `public/references/estarelly-logo.png`: logo original usada nas duas faces do medalhão.

## Nota sobre a reconstrução

A moeda utiliza o PNG original da marca nas duas faces para preservar fielmente o lettering. Os cartões de coleção são placeholders gráficos e os canais de contato aguardam os endereços oficiais.
