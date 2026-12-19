# ADR 0002: Formatação com Prettier

## Contexto

O projeto não tinha formatador, configuração ou script para manter a formatação consistente. A tarefa atual solicita a configuração do Prettier e a formatação dos arquivos existentes.

## Decisão

Adicionar o Prettier como dependência de desenvolvimento local, em versão exata, e usar uma configuração compartilhada em `.prettierrc.json`. As opções de aspas simples e ausência de ponto e vírgula preservam o estilo JavaScript já usado no projeto. Os scripts `format` e `format:check` permitem formatar e verificar a formatação.

## Consequências

Os arquivos compatíveis podem receber alterações extensas de whitespace; essas mudanças não devem alterar o comportamento do site. Artefatos gerados e dependências ficam fora da formatação. Atualizações do Prettier devem ser intencionais para manter resultados reproduzíveis.
