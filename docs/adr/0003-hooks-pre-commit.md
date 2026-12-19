# ADR 0003: Validação de arquivos staged no pre-commit

## Contexto

O projeto já tinha ESLint e Prettier, mas não tinha hook de pre-commit. Não havia uma ferramenta instalada para executar essas verificações automaticamente nos arquivos staged.

## Decisão

Usar Husky 9.1.7 para instalar o hook Git e lint-staged 17.7.0 para executar tarefas apenas nos arquivos staged. Em arquivos JavaScript e TypeScript, rodar ESLint com correções automáticas e depois Prettier em sequência. Em CSS, JSON e Markdown, rodar Prettier.

## Consequências

As correções aplicadas pelas ferramentas são adicionadas ao commit pelo lint-staged. O ESLint e o Prettier não escrevem simultaneamente nos mesmos arquivos. O hook exige as dependências de desenvolvimento instaladas no clone.
