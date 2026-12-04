# Base do CNPJ para o buscador de fornecedores

Carga da base aberta do CNPJ (Receita Federal), das sanções (CEIS, CNEP e lista suja do MTE) e da tabela NCM
num Postgres **separado do banco do site**. O buscador (`/preview/buscador-de-fornecedores`) só sai do modo
demonstração quando as duas variáveis abaixo existem.

## O que precisa existir para ir ao ar

1. **Um Postgres só para o CNPJ**, com cerca de 20 GB (Neon, Supabase, RDS, Cloud SQL ou um serviço do Railway com volume).
   NUNCA o banco do site: as tabelas têm milhões de linhas e a carga mensal as recria.
   `psql "$CNPJ_DATABASE_URL" -f etl-cnpj/schema.sql`
2. **A carga**: `pip install -r etl-cnpj/requirements.txt` e
   `python etl-cnpj/carregar_cnpj.py --referencia AAAA-MM --sancoes --ncm` (1 a 3 horas; agendar todo mês).
   Teste rápido: `--ufs SP`. Lista suja do MTE: baixar a planilha do Cadastro de Empregadores, salvar como CSV e rodar com
   `--so-complementos --lista-suja arquivo.csv`. Sem a carga de sanções o buscador mostra "não verificado".
3. **Variáveis no Railway** (valor nunca no chat nem em argumento de linha de comando; use `railway variables --set-from-stdin CHAVE --skip-deploys` e depois um `railway up`):
   - `CNPJ_DATABASE_URL` e, se o provedor exigir, `CNPJ_DATABASE_SSL=1`
   - `ANTHROPIC_API_KEY` (a MIA) e, se quiser trocar, `ANTHROPIC_MODEL` (padrão `claude-haiku-5-5`)
   - `BUSCADOR_SECRET`, string aleatória de 64 caracteres, que assina o token de quem se cadastrou
   - opcionais: `BUSCADOR_PARA` (quem recebe o aviso de cadastro; padrão rodrigo.costa@), `BUSCADOR_WEBHOOK_URL` (CRM),
     `PORTAL_TRANSPARENCIA_KEY` (consulta a CGU online quando a tabela de sanções está vazia), `BUSCADOR_LIMITE_GRATIS` (5) e `BUSCADOR_LIMITE_CADASTRO` (25)
4. **Antes de promover**: testar com a base real (a MIA com a chave de verdade nunca foi chamada neste repositório),
   conferir o custo por busca nova, e decidir o que fazer com o aviso "demonstração".

## Decisões que valem aqui

- **As alíquotas de 2027 vêm de `lib/reforma.ts`**, a mesma tabela da calculadora de custo líquido e da de ICMS. Não há
  alíquota própria do buscador (as variáveis `BUSCADOR_ALIQUOTA_*` só servem a um teste pontual).
- **Leads moram no banco do site** (`leads_buscador`, migração 0025), com aviso por e-mail ao comercial; o Postgres do CNPJ não guarda pessoa.
- **A MIA é chamada por `fetch`**, sem o SDK da Anthropic (o site não o declara). Só o texto do item vai à Anthropic, nunca nome ou e-mail.
- **Contato de empresário individual e de MEI nunca é exibido** (`empresarioIndividual` em `lib/buscador/server/db.ts`).
- **Modo demonstração**: sem `CNPJ_DATABASE_URL` ou `ANTHROPIC_API_KEY` (ou com `BUSCADOR_DEMO=1`), empresas e CNPJs são fictícios, e a tela avisa.
  O e2e roda sempre assim (`BUSCADOR_DEMO=1` no playwright.config.ts).
- Esta pasta veio de `buscador-fornecedores-iagentics` (Downloads, 2026-12-03). O `etl/` original e o `db/schema.sql` estão aqui;
  a tabela `lead` saiu do esquema do CNPJ.
