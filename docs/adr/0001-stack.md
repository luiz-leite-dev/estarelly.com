# ADR 0001: Stack da aplicação

- Status: aceita
- Data: 2026-12-19

## Contexto

O projeto está evoluindo de uma landing page para um e-commerce leve, econômico
e sustentável para uma equipe pequena. A base atual usa Next.js com App Router,
React e TypeScript. As próximas fases precisam de catálogo persistente, validação
de entradas, autenticação, pagamentos e frete. A stack deve manter essas partes
separadas e permitir deploy com custo baixo.

## Decisão

- Manter Next.js (App Router), React e TypeScript para interface e rotas do
  servidor, com Tailwind CSS e shadcn/ui para estilos e componentes.
- Validar entradas de APIs e formulários com Zod.
- Usar PostgreSQL hospedado no Neon como banco e Drizzle ORM com migrações
  versionadas para acesso aos dados.
- Usar Vitest em testes unitários e de integração e Playwright em testes ponta a
  ponta.
- Preferir Cloudflare para hospedagem comercial. A Vercel pode ser usada apenas
  para prévias.
- Manter credenciais fora do repositório. `.env.example` documenta variáveis sem
  valores; arquivos `.env.local` são locais.
- Escolher a biblioteca de autenticação antes da Fase 2, e confirmar os detalhes
  dos provedores de pagamento, frete e hospedagem antes de implementar essas
  integrações.

## Consequências

- Recursos de domínio ficam em `src/domain/` e integrações externas em
  `src/integrations/`; a interface permanece em `app/`.
- O desenvolvimento local do banco exige uma URL PostgreSQL configurada em
  `DATABASE_URL`; credenciais reais não são necessárias para esta fase.
- Migrações e seeds acompanham a evolução do schema. Operações comerciais não
  podem confiar em preços, totais ou frete enviados pelo cliente.
- Decisões de implementação de autenticação, pagamentos, frete e deploy devem
  registrar requisitos adicionais quando forem tomadas nas respectivas fases.
