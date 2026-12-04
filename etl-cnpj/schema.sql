-- Esquema do Postgres para o Buscador de Fornecedores IAgentics.
-- Carga: etl/carregar_cnpj.py (base aberta do CNPJ da Receita Federal).
-- Só estabelecimentos ATIVOS (situação cadastral 02) são carregados: ~25 mi de linhas, ~15–20 GB com índices.

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gin;

CREATE TABLE IF NOT EXISTS base_info (
  chave text PRIMARY KEY,
  valor text NOT NULL
);  -- ex.: ('referencia', '2026-11')

CREATE TABLE IF NOT EXISTS cnae (
  codigo text PRIMARY KEY,          -- subclasse, 7 dígitos
  descricao text NOT NULL
);

CREATE TABLE IF NOT EXISTS municipio (
  codigo integer PRIMARY KEY,       -- código TOM da Receita (não é o código IBGE)
  nome text NOT NULL,
  nome_norm text NOT NULL           -- maiúsculas, sem acento
);
CREATE INDEX IF NOT EXISTS municipio_nome_norm ON municipio (nome_norm);

CREATE TABLE IF NOT EXISTS empresa (
  cnpj_basico text PRIMARY KEY,     -- 8 dígitos
  razao_social text NOT NULL,
  natureza_juridica smallint,       -- 2135 = empresário individual (inclui MEI)
  capital_social numeric(18,2),
  porte text                        -- 00 não informado · 01 ME · 03 EPP · 05 demais
);

CREATE TABLE IF NOT EXISTS simples (
  cnpj_basico text PRIMARY KEY,
  opcao_simples boolean NOT NULL,
  opcao_mei boolean NOT NULL
);

CREATE TABLE IF NOT EXISTS estabelecimento (
  cnpj text PRIMARY KEY,            -- 14 dígitos
  cnpj_basico text NOT NULL,
  matriz boolean NOT NULL,
  nome_fantasia text,
  data_inicio date,
  cnae_principal text NOT NULL,
  cnaes_secundarios text[] NOT NULL DEFAULT '{}',
  uf text NOT NULL,
  municipio_codigo integer,
  telefone text,
  email text
);
CREATE INDEX IF NOT EXISTS estabelecimento_uf_cnae ON estabelecimento (uf, cnae_principal);
CREATE INDEX IF NOT EXISTS estabelecimento_uf_cnaes_sec ON estabelecimento USING gin (uf, cnaes_secundarios);
CREATE INDEX IF NOT EXISTS estabelecimento_basico ON estabelecimento (cnpj_basico);

-- Sanções: CEIS, CNEP (Portal da Transparência/CGU) e Cadastro de Empregadores do MTE ("lista suja")
CREATE TABLE IF NOT EXISTS sancao (
  cnpj_basico text NOT NULL,
  cadastro text NOT NULL,           -- CEIS | CNEP | Lista suja MTE
  orgao text,
  inicio date,
  fim date
);
CREATE INDEX IF NOT EXISTS sancao_basico ON sancao (cnpj_basico);

-- Opcional: tabela NCM para validar o código sugerido pela MIA
CREATE TABLE IF NOT EXISTS ncm (
  codigo text PRIMARY KEY,          -- 8 dígitos
  descricao text NOT NULL
);

-- Cache da classificação feita pela MIA (evita pagar duas vezes pelo mesmo texto)
CREATE TABLE IF NOT EXISTS cache_classificacao (
  chave text PRIMARY KEY,
  resultado jsonb NOT NULL,
  criado_em timestamptz NOT NULL DEFAULT now()
);
