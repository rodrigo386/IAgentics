# Deploy e migrações

Como publicar o site no Railway e mudar o banco de produção. Para conferir antes e depois, use a skill `verify`.

## Deploy

- Só pelo script: o build é local e sobe como `next-build/`. Deploy a partir do GitHub falha sempre (`mv: cannot stat 'next-build'`). O upload leva a árvore de trabalho, inclusive o que não foi commitado.
- `next-build/` não pode entrar em `.gitignore`, `.dockerignore` nem `.railwayignore`: derruba o deploy, e o erro só aparece nos buildLogs.
- O `.railwayignore` substitui o `.gitignore` no upload: o que não pode subir precisa estar nele.
- A imagem instala com `npm ci --omit=dev`: o que o servidor usa ligado precisa estar em `dependencies`. Por isso o config do Next é `next.config.mjs`. Em `.ts`, o `next start` baixava do npm o TypeScript e todas as devDependencies a cada partida, falhava na primeira e, com o npm fora do ar, não ligava (corrigido em 2026-12-27). Partida boa mostra só `Ready` em `railway logs`; `Installing` ali quer dizer que o problema voltou.
- O Railway testa a home (`/`) antes de trocar de versão e só troca se ela responder 2xx em até 5 minutos. Depois continua testando, e reinicia o servidor se ele parar de responder. A configuração fica no painel (Healthcheck, ligado em 2026-12-27) e vale para os deploys feitos a partir dali. Se a home passar a redirecionar ou pedir senha, o deploy falha e a versão anterior segue no ar. Não aponte o teste para página que consulta o banco: uma queda dele reiniciaria o site.
- Mudar variável de ambiente dispara um deploy que falha, e o container antigo segue no ar. Use `railway variables --set-from-stdin CHAVE --skip-deploys` e depois o script.
- `Failed to snapshot repository` é transitório: aparece em `configErrors` (GraphQL), com buildLogs vazio. Tente de novo com intervalo.
- Para confirmar versão nova, compare `.next/BUILD_ID` local com o do container (`railway ssh`): hash de chunk não muda se o arquivo não mudou.
- `scripts/publicar-agendado.sh` ainda faz `cd` para a pasta antiga em `~/Documents`. Corrija o caminho antes de rodar ou agendar: ele faz commit, push e deploy.

## Migrações

- Aditiva (coluna ou tabela nova): aplique em produção antes do deploy, porque o código novo depende dela e o `migrar.mjs` do container antigo não conhece o `.sql` novo.
- Destrutiva: faça o deploy primeiro e o `DROP` depois, senão o container antigo responde 500.
- Em produção, mande o SQL em texto puro pelo stdin do `railway ssh`, numa transação, idempotente, e registre em `drizzle.__drizzle_migrations` (`hash` = sha256 do arquivo, `created_at` = `when` do journal).
- Migração manual precisa de entrada em `drizzle/meta/_journal.json`, ou é ignorada em silêncio.
- Faltam snapshots em `drizzle/meta` de `0010` em diante: não rode `db:gerar` antes de regenerá-los, porque ele tentaria recriar tabelas existentes.
