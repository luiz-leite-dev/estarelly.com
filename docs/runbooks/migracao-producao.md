# Runbook: migração do banco de produção

## Quando executar

Execute após o merge na `main` de um PR que inclua migrações Drizzle revisadas. Não execute antes do merge. O workflow aplica somente as migrações; não executa seed.

## Como disparar

1. No GitHub, abra **Actions** e selecione **Migração de produção**.
2. Clique em **Run workflow**, selecione a branch `main` e confirme.
3. Confira que a execução está associada à `main`. O job é ignorado em qualquer outra branch.

## Como aprovar

O job usa o ambiente GitHub `production`. Quando esse ambiente exigir aprovação, um responsável autorizado deve revisar a execução e clicar em **Review deployments** e **Approve and deploy**. Aprove somente depois de confirmar que o PR com as migrações foi integrado à `main` e que a execução aponta para o workflow esperado.

## Como conferir o resultado

1. Abra os detalhes da execução em **Actions**.
2. Confirme que o job **Aplicar migrações** terminou com sucesso.
3. Nos logs do passo **Aplicar migrações**, confirme que `npm run db:migrate` terminou sem erro e que o Drizzle aplicou as migrações pendentes, ou informou que não havia migrações pendentes.
4. Registre a URL da execução no PR que introduziu as migrações.

O workflow não executa `db:seed` e não altera dados de catálogo por seed.

## Primeira execução

Em 22/12/2026, a primeira execução do workflow de migração em produção foi aprovada e concluída com sucesso. A execução [51201510835](https://github.com/luiz-leite-dev/estarelly.com/actions/runs/51201510835) aplicou a migração `0000_initial`, que cria o schema `app`.

## Se a execução falhar

1. Não aprove nem inicie outra execução até entender a falha.
2. Salve a URL da execução e leia o log completo do passo que falhou.
3. Peça ao responsável pela produção para confirmar o estado das migrações no banco antes de qualquer nova tentativa, especialmente se o erro ocorreu durante a aplicação de uma migração.
4. Corrija a causa em um PR revisado. Depois do merge, dispare uma nova execução pela `main`.
5. Não execute `db:seed`, comandos SQL manuais ou alterações diretas no banco como tentativa de recuperação. Se for necessária uma intervenção ou restauração, ela deve ser conduzida pelo responsável humano pela produção.
