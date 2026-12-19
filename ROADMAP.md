# ROADMAP — Estarelly E-commerce

Regra: o agente executa uma tarefa por vez, na ordem, seguindo o `AGENTS.md`. Marque `[x]` apenas com a definição de pronto verde. Dados da marca que faltarem vão para `docs/perguntas.md`.

## Fase 0 — Fundação

- [x] Migrar o projeto para TypeScript (`tsconfig`, arquivos `.tsx`) mantendo a landing page idêntica.
  - Critério: `npm run typecheck` e `npm run build` passam; visual inalterado.
- [x] Adicionar Tailwind CSS e shadcn/ui sem quebrar `globals.css` e a identidade visual atual.
- [x] Criar scripts `lint`, `typecheck`, `test`, `e2e` e configurar ESLint, Vitest e Playwright.
- [ ] Criar workflow do GitHub Actions rodando lint, typecheck, test e build em todo PR.
- [ ] Criar `.devcontainer/devcontainer.json` (Node LTS, Playwright e agente de terminal) para o Codespaces.
- [ ] Criar `.env.example` e `docs/adr/0001-stack.md`.

## Fase 1 — Banco e catálogo

- [ ] Configurar Drizzle + PostgreSQL (Neon) com migrações e seed de desenvolvimento.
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

- [ ] Integrar cotação do Melhor Envio (sandbox) com CEP de origem configurável.
- [ ] Exibir opções de frete, prazo e valor no carrinho e no checkout.
- [ ] Guardar a cotação escolhida no pedido.
  - Critério: falha da API do frete não derruba o checkout e mostra mensagem clara.

## Fase 5 — Pedidos e pagamentos

- [ ] Máquina de estados do pedido: criado, aguardando pagamento, pago, separado, enviado, entregue, cancelado.
- [ ] Checkout (endereço, frete, pagamento) em poucos passos.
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

- [ ] Configurar hospedagem em Cloudflare e variáveis de ambiente (manual).
- [ ] Trocar credenciais de sandbox por produção (manual) e fazer um pedido real de baixo valor.
- [ ] Monitoramento de erros (Sentry) e backup do banco.
- [ ] Revisão humana de segurança em autenticação, pagamentos e permissões.

## Decisões pendentes (responder em `docs/perguntas.md`)

- Catálogo inicial: produtos, preços, fotos e variações reais.
- CEP de origem, dimensões e pesos das embalagens.
- Política de troca e devolução.
- Nota fiscal: emitir manualmente ou integrar (ex.: Bling, Focus NFe).
- Domínio, e-mail de contato e canais oficiais.
