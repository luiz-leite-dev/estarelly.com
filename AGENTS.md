# AGENTS.md

## Contexto do projeto

Estarelly é uma marca de moda com o conceito “The Medieval Atelier”. Hoje o repositório é uma landing page; o objetivo é evoluí-lo para um e-commerce completo, leve e barato, seguindo o `ROADMAP.md`. O conteúdo público é em português brasileiro e combina referências medievais e românticas com uma apresentação contemporânea.

## Como trabalhar (fluxo obrigatório)

1. Leia `ROADMAP.md` e escolha a primeira tarefa não concluída da fase atual. Nunca pule fases. Tarefas marcadas como (manual) são do responsável humano: não as execute; documente o passo a passo e pare.
2. Trabalhe em um branch por tarefa: `feat/<fase>-<tarefa>`. Nunca faça commit direto na `main`.
3. Escreva primeiro os testes dos critérios de aceite, depois a implementação.
4. Rode a definição de pronto (abaixo). Só marque `[x]` no roadmap com tudo verde.
5. Abra um PR pequeno, com descrição do que mudou e como testar.
6. Após abrir ou atualizar o PR, verifique os checks do GitHub:
   `gh pr checks --watch`. Se algum falhar, leia os logs
   (`gh run view <run_id> --log`), corrija, faça push e verifique de novo.
   Se `gh pr checks` retornar "no checks reported", confirme com
   `gh pr view --json statusCheckRollup --jq '.statusCheckRollup | length'`
   e aguarde o CI registrar os checks antes de concluir.
7. Se uma decisão arquitetural for tomada, registre em `docs/adr/NNNN-titulo.md` (contexto, decisão, consequências), continuando a numeração existente.
8. Se algo estiver ambíguo ou depender de dado da marca, pare e registre a dúvida em `docs/perguntas.md`; não invente.

## Definição de pronto

Uma tarefa só está pronta quando, sem erros:

- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`
- `npm run e2e` (quando a tarefa afeta um fluxo de usuário)

Toda rota HTTP criada ou alterada deve ter um teste E2E que faça uma requisição ao servidor em execução e, quando a rota depender do banco, valide seu comportamento contra o banco de dados real do ambiente de teste. Não substitua essas dependências por mocks.

Se um script ainda não existir, criá-lo faz parte do roadmap.

## Stack-alvo

- Front e back: Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui; animações com Framer Motion, respeitando `prefers-reduced-motion`.
- Validação: Zod em toda entrada de API e formulário.
- Banco: PostgreSQL com Drizzle ORM e migrações versionadas. Em desenvolvimento, Postgres em container no Codespace; o Neon (plano gratuito) é usado somente em preview e produção.
- Driver: `pg` (node-postgres) em TCP em todos os ambientes, concentrado em `src/db/client.ts` (ADR 0006). Não use `neon-http`: ele não suporta transações interativas.
- Autenticação: Better Auth ou Auth.js, com perfis `ADMIN` e `CUSTOMER`.
- Testes: Vitest (unidade e integração) e Playwright (ponta a ponta).
- Pagamentos: Mercado Pago (PIX e cartão). Frete: Melhor Envio.
- Hospedagem: Cloudflare Workers com Hyperdrive (ADR 0007). A Vercel Hobby não permite uso comercial, então serve apenas para prévias.
- Antes de adicionar qualquer dependência fora desta lista, justifique em um ADR e verifique se o que já existe resolve.

## Ambientes e segredos

- Local: Postgres em container no Codespace, configurado por `.env.local`. O Codespace não recebe nenhuma credencial do Neon nem de produção.
- Preview: um branch do Neon por PR, criado a partir de `staging` (dados fictícios) pelo GitHub Actions e apagado ao fechar o PR. Nunca crie branches de preview a partir da produção.
- Produção: branch principal do Neon. O agente nunca recebe credenciais de produção.
- O app usa `DATABASE_URL` (pooled no Neon). Migrações e seed usam `DATABASE_URL_UNPOOLED` (direct no Neon); no ambiente local, as duas apontam para o Postgres local.
- Migrações em produção são um passo manual, aprovado por humano, após o merge na `main`.
- Seeds e scripts destrutivos devem recusar rodar quando detectarem ambiente de produção.
- Se uma variável de ambiente necessária não existir, pare e registre em `docs/perguntas.md`; não invente valores.

## Navegadores

- Para inspecionar, depurar ou conferir visualmente uma página, use o MCP `chrome-devtools`, que usa o Google Chrome instalado no sistema (`/usr/bin/google-chrome`, ADR 0008).
- Testes de ponta a ponta usam o Chromium do Playwright, por meio de `npm run e2e`. Não troque o navegador do Playwright nem configure `channel: 'chrome'` sem um ADR.
- Não baixe nem instale outros navegadores. Se o MCP `chrome-devtools` não estiver disponível, pare e avise o responsável em vez de usar o Playwright como substituto para inspeção.

## Regras de marca e acessibilidade

- Preserve a identidade visual e o tom editorial da marca ao alterar conteúdo ou estilos.
- Mantenha a experiência responsiva em telas pequenas e grandes.
- Respeite acessibilidade: navegação por teclado, links de salto, rótulos acessíveis e movimento reduzido.
- Mantenha o idioma do documento em português brasileiro, salvo decisão explícita de internacionalização.
- Escreva toda a documentação e os comentários em português com a acentuação correta, em arquivos UTF-8 (README, ADRs, roadmap, PRs e `.env.example`). Nunca remova acentos para "evitar problemas de codificação".
- Preserve a semântica e a coerência dos destinos de navegação ao editar seções e links internos.
- Não apresente como fatos dados de produtos, práticas do atelier, imagens ou contatos que não tenham sido fornecidos ou confirmados pela marca.
- Trate textos, imagens e canais marcados como provisórios como pendentes de confirmação; remova os avisos só quando o conteúdo definitivo existir.

## Segurança (inegociável)

- Nunca grave segredos, chaves ou tokens no repositório. Use variáveis de ambiente e mantenha `.env.example` sem valores reais.
- Nunca armazene número, CVV ou validade de cartão. A captura é feita pelos componentes do Mercado Pago.
- Webhooks de pagamento: validar assinatura, ser idempotentes e confirmar o status consultando a API do gateway.
- Preços, totais e frete são sempre calculados no servidor, nunca confiados ao cliente.
- Toda rota e ação de administração exige verificação de perfil `ADMIN` no servidor.
- Senhas com hash forte (a biblioteca de autenticação cuida disso); nunca registrar dados pessoais em logs.
- Respeitar a LGPD: coletar o mínimo e prever exclusão de conta.
- Código de pagamento, autenticação e permissões deve ser sinalizado no PR como “revisão humana obrigatória”.

## Organização

Consulte os arquivos existentes antes de alterar a estrutura. A página, o layout, os estilos globais e os componentes ficam sob `app/`; recursos públicos ficam sob `public/`. Lógica de domínio (carrinho, pedidos, pagamentos, frete) fica em `src/domain/` e integrações externas em `src/integrations/`, sem misturar com componentes de interface. Atualize README e ADRs quando uma mudança alterar instruções de uso ou decisões estruturais.

## Limites para o agente

- Não apague testes para fazê-los passar.
- Não desative regras de lint ou checagem de tipos sem justificar no PR.
- Não faça deploy em produção nem altere configurações de DNS, pagamentos ou segredos; isso é manual.
- Commits pequenos, em português, no formato `tipo: descrição` (feat, fix, docs, test, chore).
