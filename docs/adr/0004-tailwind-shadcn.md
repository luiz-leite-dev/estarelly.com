# ADR 0004: Tailwind CSS e shadcn/ui

## Contexto

A Fase 0 do roadmap pede Tailwind CSS e shadcn/ui, preservando a landing page e as regras existentes em `app/globals.css`.

## Decisão

Usar Tailwind CSS v4 pelo plugin oficial de PostCSS e configurar shadcn/ui com componentes TypeScript, alias `@/*` na raiz e tema por variáveis CSS mapeadas às cores da Estarelly. O Preflight fica desativado. Os estilos HTML globais ficam na camada `base`, permitindo que utilitários de componentes prevaleçam; os seletores editoriais da landing page permanecem como estão.

## Consequências

O CSS existente continua sendo a fonte dos estilos da landing page. Novos componentes podem ser adicionados pelo CLI do shadcn/ui e compartilhar os tokens da marca. O Tailwind v4 exige navegadores modernos conforme sua documentação de compatibilidade.
