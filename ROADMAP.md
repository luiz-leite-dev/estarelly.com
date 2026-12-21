# ROADMAP — Estarelly E-commerce

Regra: o agente executa uma tarefa por vez, na ordem, seguindo o `AGENTS.md`. Marque `[x]` apenas com a definição de pronto verde. Dados da marca que faltarem vão para `docs/perguntas.md`. Tarefas marcadas como (manual) são feitas pelo responsável humano; o agente apenas documenta o passo a passo.

## Fase 0 — Fundação

- [x] Migrar o projeto para TypeScript (`tsconfig`, arquivos `.tsx`) mantendo a landing page idêntica.
  - Critério: `npm run typecheck` e `npm run build` passam; visual inalterado.
- [x] Adicionar Tailwind CSS e shadcn/ui sem quebrar `globals.css` e a identidade visual atual.
- [x] Criar scripts `lint`, `typecheck`, `test`, `e2e` e configurar ESLint, Vitest e Playwright.
- [x] Criar workflow do GitHub Actions rodando lint, typecheck, test e build em todo PR.
- [x] Criar `.devcontainer/devcontainer.json` (Node LTS, Playwright e agente de terminal) para o Codespaces.
- [x] Criar `.env.example` e `docs/adr/0001-stack.md`.

## Fase 1 — Ambientes, banco e catálogo

Decisões: `docs/adr/0006-driver-postgres.md` e `docs/adr/0007-ambientes-e-hospedagem.md`.

- [x] Banco local: adicionar Postgres ao ambiente do Codespace (Docker Compose ou serviço do devcontainer), configurar `.env.local` para ele e criar `src/db/client.ts` usando `pg` com Drizzle.
  - Critério: `npm run test` e `npm run build` passam com o Postgres local; nenhuma credencial real em arquivos.
- [x] Configurar Drizzle com `drizzle.config.ts` lendo `DATABASE_URL_UNPOOLED`, primeira migração versionada e seed de desenvolvimento que recusa rodar em produção.
  - Critério: migração e seed aplicam do zero no Postgres local e podem ser repetidos; teste de integração cobre a conexão.
- [ ] (manual) Criar o projeto no Neon na região `aws-sa-east-1`, com o branch principal (produção) e o branch `staging`, este antes de a produção ter dados reais. Conectar o projeto à integração Neon–Vercel para Preview; configurar URLs pooled e direct também no ambiente de produção da Cloudflare e definir `APP_ENV=production` nesse ambiente. Nenhuma credencial do Neon vai para o Codespace.
- [ ] (manual) Criar conta na Cloudflare e token de API, guardado como segredo do GitHub Actions.
- [ ] Deploy de teste na Cloudflare: Worker OpenNext `estarelly-cloudflare-test` com binding `HYPERDRIVE` e página `/cloudflare-check` que executa somente `SELECT 1`; workflow `workflow_dispatch` usa `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
  - Critério: workflow publica o Worker e a página remota retorna HTTP 200 com `SELECT 1 retornou 1`; se a publicação ou consulta remota falhar, registrar o resultado em ADR e acionar o plano B do ADR 0007. A compilação OpenNext e a consulta local pelo runtime Wrangler já foram verificadas; falta executar o workflow após ele estar disponível na branch padrão.
- [ ] Preview na Vercel com integração Neon–Vercel: a integração cria um branch do Neon a partir de `staging` por PR e remove-o ao fechar o PR; `vercel-build` aplica migração e seed na URL direta antes de compilar.
  - Critério: PR de teste cria e remove o branch e o deploy executa migração, seed e build sem deixar recursos órfãos. Esta integração substitui o workflow de GitHub Actions para previews.
- [ ] (manual) Documentar e aprovar o passo de migração em produção após o merge na `main`, sem acesso do agente às credenciais de produção.
- [ ] Modelar categorias, produtos, variações (tamanho, cor), imagens e estoque.
  - Critério: testes de integração cobrem criação, leitura e estoque nunca negativo.
- [ ] Página de listagem com filtros, ordenação e busca.
- [ ] Página de produto com galeria, variações e disponibilidade.
  - Critério: navegação por teclado e rótulos acessíveis; Lighthouse de acessibilidade ≥ 95.

## Fase 2 — Autenticação

- [ ] Cadastro, login e logout de clientes (e-mail e senha).
- [ ] Recuperação de senha por e-mail.
- [ ] Perfis `ADMIN` e `CUSTOMER` com proteção de rotas no servidor.
  - Critério: teste e2e prova que cliente não acessa `/admin`.
- [ ] Área “Minha conta” com dados e endereços.

## Fase 3 — Carrinho e favoritos

- [ ] Carrinho de visitante (cookie) e persistente para cliente logado.
- [ ] Mesclar o carrinho anônimo ao fazer login.
- [ ] Favoritar e desfavoritar produtos, com lista em “Minha conta”.
- [ ] Revalidar preço e estoque no servidor a cada alteração do carrinho.

## Fase 4 — Frete

- [ ] (manual) Criar conta no Melhor Envio e token de sandbox.
- [ ] Integrar cotação do Melhor Envio (sandbox) com CEP de origem configurável.
- [ ] Exibir opções de frete, prazo e valor no carrinho e no checkout.
- [ ] Guardar a cotação escolhida no pedido.
  - Critério: falha da API do frete não derruba o checkout e mostra mensagem clara.

## Fase 5 — Pedidos e pagamentos

- [ ] (manual) Criar conta no Mercado Pago com credenciais de teste e escolher o serviço de e-mail transacional.
- [ ] Máquina de estados do pedido: criado, aguardando pagamento, pago, separado, enviado, entregue, cancelado.
- [ ] Checkout (endereço, frete, pagamento) em poucos passos, com transação atômica de estoque e pedido.
- [ ] Pagamento por PIX (QR code e copia e cola) via Mercado Pago, com expiração.
- [ ] Pagamento por cartão de crédito com componentes do Mercado Pago, sem tocar em dados do cartão.
- [ ] Webhook de pagamento com validação de assinatura e idempotência.
  - Critério: webhook repetido não duplica efeito; teste cobre pago, recusado e expirado.
- [ ] E-mails transacionais (confirmação, pagamento, envio).
- [ ] Histórico de pedidos do cliente.

## Fase 6 — Painel administrativo

- [ ] CRUD de produtos, variações, estoque e upload de imagens (Cloudflare R2).
- [ ] Gestão de pedidos: filtros, detalhe, mudança de status, cancelamento.
- [ ] Gestão de entregas: gerar etiqueta e código de rastreio, atualizar status.
- [ ] Painel de vendas: receita, pedidos por período, produtos mais vendidos.
- [ ] Registro de auditoria de ações do administrador.

## Fase 7 — Experiência, SEO e desempenho

- [ ] Metadados, Open Graph, dados estruturados de produto e sitemap.
- [ ] Imagens otimizadas e Lighthouse de desempenho ≥ 90 no mobile.
- [ ] Páginas de política de troca, privacidade (LGPD), termos e contato.
- [ ] Avaliações de produtos e prova social (se aprovado pela marca).
- [ ] Animações da marca respeitando movimento reduzido.

## Fase 8 — Lançamento

- [ ] (manual) Configurar variáveis de ambiente e domínio na Cloudflare.
- [ ] (manual) Trocar credenciais de sandbox por produção e fazer um pedido real de baixo valor.
- [ ] Rever limites do plano gratuito da Cloudflare (CPU por requisição e consultas diárias do Hyperdrive) e decidir pelo plano pago.
- [ ] Monitoramento de erros (Sentry) e backup do banco.
- [ ] Revisão humana de segurança em autenticação, pagamentos e permissões.

## Decisões pendentes (responder em `docs/perguntas.md`)

- Catálogo inicial: produtos, preços, fotos e variações reais.
- CEP de origem, dimensões e pesos das embalagens.
- Política de troca e devolução.
- Nota fiscal: emitir manualmente ou integrar (ex.: Bling, Focus NFe).
- Domínio, e-mail de contato e canais oficiais.
