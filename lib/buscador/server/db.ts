import 'server-only';
import { Pool } from 'pg';
import type { Candidato } from '../ranking';
import type { Porte, Regime } from '../types';

let pool: Pool | null = null;

export function temBanco(): boolean {
  return !!process.env.CNPJ_DATABASE_URL;
}

export function db(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.CNPJ_DATABASE_URL,
      max: 10,
      statement_timeout: 15000,
      ssl: process.env.CNPJ_DATABASE_SSL === '1' ? { rejectUnauthorized: false } : undefined,
    });
  }
  return pool;
}

const PORTE: Record<string, Porte> = { '01': 'ME', '03': 'EPP', '05': 'DEMAIS' };

const SQL_CANDIDATOS = `
WITH alvo AS (
  (SELECT cnpj FROM estabelecimento WHERE uf = $1 AND cnae_principal = ANY($2::text[]) LIMIT 4000)
  UNION
  (SELECT cnpj FROM estabelecimento WHERE uf = $1 AND cnaes_secundarios && $2::text[] LIMIT 4000)
)
SELECT e.cnpj, e.matriz, e.nome_fantasia, e.data_inicio::text AS abertura, e.cnae_principal,
       e.cnaes_secundarios, e.uf, m.nome AS municipio, e.telefone, e.email,
       emp.razao_social, emp.natureza_juridica, emp.capital_social::float8 AS capital, emp.porte,
       coalesce(s.opcao_simples, false) AS simples, coalesce(s.opcao_mei, false) AS mei,
       (e.cnae_principal = ANY($2::text[])) AS pri,
       (m.nome_norm = $3) AS mesmo_mun
FROM alvo
JOIN estabelecimento e USING (cnpj)
JOIN empresa emp ON emp.cnpj_basico = e.cnpj_basico
LEFT JOIN simples s ON s.cnpj_basico = e.cnpj_basico
LEFT JOIN municipio m ON m.codigo = e.municipio_codigo
WHERE ($4::boolean OR coalesce(emp.porte, '00') <> '01')
ORDER BY pri DESC, mesmo_mun DESC NULLS LAST, emp.capital_social DESC NULLS LAST
LIMIT $5`;

export async function buscarCandidatos(p: {
  uf: string; cnaes: string[]; municipioNorm: string; incluirMicro: boolean; limite: number;
}): Promise<Candidato[]> {
  const { rows } = await db().query(SQL_CANDIDATOS, [p.uf, p.cnaes, p.municipioNorm || null, p.incluirMicro, p.limite]);
  return rows.map((r): Candidato => {
    const regime: Regime = r.mei ? 'mei' : r.simples ? 'simples' : 'regular';
    return {
      cnpj: r.cnpj,
      razaoSocial: r.razao_social,
      nomeFantasia: r.nome_fantasia ?? undefined,
      municipio: titulo(r.municipio ?? ''),
      uf: r.uf,
      matriz: r.matriz,
      cnaePrincipal: r.cnae_principal,
      cnaesSecundarios: r.cnaes_secundarios ?? [],
      abertura: r.abertura ?? '2000-01-01',
      capitalSocial: Number(r.capital ?? 0),
      porte: PORTE[r.porte] ?? 'NI',
      regime,
      empresarioIndividual: r.natureza_juridica === 2135 || r.mei,
      telefone: r.telefone ?? undefined,
      email: r.email ?? undefined,
    };
  });
}

let cacheCnae: Map<string, string> | null = null;
export async function tabelaCnae(): Promise<Map<string, string>> {
  if (!cacheCnae) {
    const { rows } = await db().query('SELECT codigo, descricao FROM cnae ORDER BY codigo');
    cacheCnae = new Map(rows.map(r => [r.codigo, r.descricao]));
  }
  return cacheCnae;
}

export async function referenciaBase(): Promise<string> {
  const { rows } = await db().query("SELECT valor FROM base_info WHERE chave = 'referencia'");
  return rows[0]?.valor ?? '';
}

export async function municipiosDaUf(uf: string): Promise<string[]> {
  const { rows } = await db().query(
    `SELECT DISTINCT m.nome FROM municipio m
     WHERE EXISTS (SELECT 1 FROM estabelecimento e WHERE e.municipio_codigo = m.codigo AND e.uf = $1 LIMIT 1)
     ORDER BY m.nome`, [uf]);
  return rows.map(r => titulo(r.nome));
}

export async function ncmDescricao(codigo: string): Promise<string | null | undefined> {
  const { rows } = await db().query('SELECT descricao FROM ncm WHERE codigo = $1', [codigo]);
  if (rows[0]) return rows[0].descricao;
  const { rows: c } = await db().query('SELECT count(*)::int AS n FROM ncm');
  return c[0].n > 0 ? null : undefined;   // null = tabela carregada e código inexistente; undefined = sem tabela
}

const MINUSCULAS = new Set(['DE', 'DA', 'DO', 'DAS', 'DOS', 'E']);
export function titulo(s: string): string {
  if (s !== s.toUpperCase()) return s;   // já veio com acentos e caixa corretos (IBGE)
  return s.toLowerCase().split(' ').map((p, i) =>
    i > 0 && MINUSCULAS.has(p.toUpperCase()) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}
