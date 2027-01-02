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
- [x] (manual) Criar o projeto no Neon na região `aws-sa-east-1`, com o branch principal (produção) e o branch `staging`, este antes de a produção ter dados reais. Conectar o projeto à integração Neon–Vercel para Preview; configurar URLs pooled e direct também no ambiente de produção da Cloudflare e definir `APP_ENV=production` nesse ambiente. Nenhuma credencial do Neon vai para o Codespace.
- [x] (manual) Criar conta na Cloudflare e token de API, guardado como segredo do GitHub Actions.
- [x] Deploy de teste na Cloudflare: Worker OpenNext `estarelly-cloudflare-test` com binding `HYPERDRIVE` e página `/cloudflare-check` que executa somente `SELECT 1`; workflow `workflow_dispatch` usa `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
  - Critério: workflow publica o Worker e a página remota retorna HTTP 200 com `SELECT 1 retornou 1`; se a publicação ou consulta remota falhar, registrar o resultado em ADR e acionar o plano B do ADR 0007.
- [x] Preview na Vercel com integração Neon–Vercel: a integração cria um branch do Neon a partir de `staging` por PR e remove-o ao fechar o PR; `vercel-build` aplica migração e seed na URL direta antes de compilar.
  - Critério: PR de teste cria e remove o branch e o deploy executa migração, seed e build sem deixar recursos órfãos. Esta integração substitui o workflow de GitHub Actions para previews.
- [x] (manual) Documentar e aprovar o passo de migração em produção após o merge na `main`, sem acesso do agente às credenciais de produção.
- [x] Modelar categorias, produtos, variações (tamanho, cor), imagens e estoque.
  - Critério: testes de integração cobrem criação, leitura e estoque nunca negativo.
- [x] Página de listagem com filtros, ordenação e busca.
- [x] Importar o catálogo ativo da Loja Integrada para a branch `staging` do Neon (9 produtos, SKU preservado como ID atual da Meta, imagens referenciadas do CDN atual).
- [x] Completar o schema com os campos que faltam para a operação sob encomenda e para a migração: prazo de produção por peça, status/disponibilidade, preço promocional, peso/dimensões para frete e ID/URL legados da Loja Integrada. Migração aplicada na `staging`/produção segue o passo (manual) já documentado; o agente entrega migração e testes.
- [ ] Homologação persistente na Cloudflare: Worker de homologação (`env.staging` no Wrangler) ligado à branch `staging` do Neon via Hyperdrive, publicado automaticamente a cada merge na `main` pelo GitHub Actions e protegido pelo Cloudflare Access com login por código de e-mail (somente Kayo e Clau, sem conta na Cloudflare). Previews de PR continuam na Vercel.
  - (manual) Criar a configuração do Hyperdrive apontando para a `staging` do Neon e a aplicação/política do Cloudflare Access com os e-mails de Kayo e Clau, guardando segredos fora do repositório; o agente escreve o `env.staging`, o workflow de deploy e a documentação do passo a passo.
  - Pendente após o merge deste PR (conferir antes de marcar `[x]`): deploy automático verde na `main`, endereço `estarelly-homologacao.estarelly.workers.dev` no ar exibindo os 9 produtos da `staging` e Cloudflare Access ativo com One-time PIN somente para Kayo e Clau (ver `docs/homologacao.md`).
  - Critério: endereço fixo de homologação sempre na versão mais recente da `main`, acessível pela Clau só com o e-mail dela, e inacessível para quem não estiver na lista do Access.
- [x] Página `/links` com botões de Instagram, WhatsApp e loja (destino do QR Code do cartão de Ano Novo e do link da bio).
- [ ] Página `/licenca-estarelly-runas` com o texto da licença privada da fonte Estarelly Runas, sem distribuir nem embutir a fonte no site (marca em curvas/imagem e fonte pública para o texto).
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

- [ ] Segunda carga do catálogo: peças do feed do Instagram ausentes da Loja Integrada; gerar SKU novo para cada peça que entrar. Não bloqueia as fases anteriores: executar no mais tardar antes de a Clau testar a tela de cadastro de novos produtos desta fase ou antes da virada para produção (Fase 8), o que vier primeiro.
  - (manual) Clau preenche a planilha de dados faltantes (preço atual, tecido, cores, tamanhos, prazo, categoria, descrição e fotos originais) e Kayo executa a importação na `staging` do Neon, pois o Codespace não recebe credencial do Neon. O agente prepara o importador, o dry-run e o relatório de divergências.
- [ ] CRUD de produtos, variações, estoque e upload de imagens (Cloudflare R2).
- [ ] Gestão de pedidos: filtros, detalhe, mudança de status, cancelamento.
- [ ] Gestão de entregas: gerar etiqueta e código de rastreio, atualizar status.
- [ ] Painel de vendas: receita, pedidos por período, produtos mais vendidos.
- [ ] Registro de auditoria de ações do administrador.

## Fase 7 — Experiência, SEO e desempenho

- [ ] Metadados, Open Graph, dados estruturados de produto e sitemap.
- [ ] Imagens otimizadas e Lighthouse de desempenho ≥ 90 no mobile.
- [ ] Páginas de política de troca, privacidade (LGPD), termos e contato.
- [ ] Feed do catálogo da Meta gerado pelo Next a partir do Postgres (uma linha por variação, `id` = SKU/ID atual da Meta, `item_group_id` do produto pai, preço em BRL, link e imagem absolutos no domínio próprio).
  - (manual) No Gerenciador de Comércio, trocar a fonte de dados do feed da Loja Integrada para o feed novo mantendo o mesmo catálogo e a mesma loja do Instagram, sem rodar os dois feeds com os mesmos IDs ao mesmo tempo, e conferir os diagnósticos.
- [ ] Avaliações de produtos e prova social (se aprovado pela marca).
- [ ] Animações da marca respeitando movimento reduzido.

## Fase 8 — Lançamento

- [ ] (manual) Configurar variáveis de ambiente e domínio na Cloudflare.
- [ ] Mapa de redirecionamentos das URLs da Loja Integrada para as novas e conferência de `/links` e `/licenca-estarelly-runas` no domínio final.
- [ ] (manual) Conferir a verificação do domínio na Meta (preferir TXT no DNS) e o Pixel/CAPI enviando `content_ids` iguais aos `id` do feed antes de trocar a fonte do catálogo.
- [ ] (manual) Trocar credenciais de sandbox por produção e fazer um pedido real de baixo valor.
- [ ] Rever limites do plano gratuito da Cloudflare (CPU por requisição e consultas diárias do Hyperdrive) e decidir pelo plano pago.
- [ ] Monitoramento de erros (Sentry) e backup do banco.
- [ ] (manual) Revisão humana de segurança em autenticação, pagamentos e permissões.

## Decisões pendentes (responder em `docs/perguntas.md`)

- Redesenho de categorias (proposta implementada, **aguardando aprovação de Kayo e Clau no preview da Vercel** — não é decisão final de marca): 6 categorias sem subcategorias (`vestidos`, `tunicas-e-batas`, `capas-e-hoods`, `coletes-e-juboes`, `conjuntos-e-trajes`, `acessorios`), recategorizando os 9 produtos atuais em Vestidos (4) e Túnicas e Batas (5); as 4 demais ficam vazias e ocultas no filtro até a segunda carga. Aplicação na `staging` do Neon é passo manual do Kayo (`npm run db:seed`) após aprovação.
- Catálogo inicial: 9 produtos ativos importados; peças do feed aguardando a planilha da Clau. Faltam peso/dimensões das embalagens e prazo de produção por peça (categoria do Vestido Merida incluída na proposta acima como Vestidos).
- CEP de origem, dimensões e pesos das embalagens.
- Política de troca e devolução.
- Nota fiscal: emitir manualmente ou integrar (ex.: Bling, Focus NFe).
- Domínio, e-mail de contato e canais oficiais.
