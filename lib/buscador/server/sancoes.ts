import 'server-only';
import type { Sancoes } from '../types';
import { db } from './db';

const hojeIso = () => new Date().toISOString().slice(0, 10);

/**
 * Checa sanções ativas. Ordem:
 * 1) tabela local `sancao` (CEIS, CNEP e lista suja do MTE carregados pelo ETL) — rápido e sem limite;
 * 2) se a tabela estiver vazia e houver PORTAL_TRANSPARENCIA_KEY, consulta a API da CGU online.
 */
export async function checarSancoes(cnpjs: string[]): Promise<Map<string, Sancoes>> {
  const mapa = new Map<string, Sancoes>();
  if (!cnpjs.length) return mapa;

  const { rows: cont } = await db().query('SELECT EXISTS (SELECT 1 FROM sancao) AS tem');
  if (cont[0].tem) {
    const basicos = [...new Set(cnpjs.map(c => c.slice(0, 8)))];
    const { rows } = await db().query(
      `SELECT cnpj_basico, cadastro, orgao, inicio::text, fim::text FROM sancao
       WHERE cnpj_basico = ANY($1::text[]) AND (fim IS NULL OR fim >= $2::date)`, [basicos, hojeIso()]);
    const porBasico = new Map<string, Sancoes['registros']>();
    for (const r of rows) {
      const l = porBasico.get(r.cnpj_basico) ?? [];
      l.push({ cadastro: r.cadastro, orgao: r.orgao ?? undefined, inicio: r.inicio ?? undefined, fim: r.fim ?? undefined });
      porBasico.set(r.cnpj_basico, l);
    }
    for (const c of cnpjs) {
      const reg = porBasico.get(c.slice(0, 8)) ?? [];
      mapa.set(c, { status: reg.length ? 'sancionado' : 'limpo', registros: reg });
    }
    return mapa;
  }

  const chave = process.env.PORTAL_TRANSPARENCIA_KEY;
  if (!chave) {
    for (const c of cnpjs) mapa.set(c, { status: 'nao_verificado', registros: [] });
    return mapa;
  }

  // API da CGU: ~90 req/min por chave. Consultamos só os CNPJs liberados, em paralelo limitado.
  const consulta = async (cad: 'ceis' | 'cnep', cnpj: string) => {
    const url = `https://api.portaldatransparencia.gov.br/api-de-dados/${cad}?codigoSancionado=${cnpj}&pagina=1`;
    const r = await fetch(url, { headers: { 'chave-api-dados': chave, accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error(`CGU ${r.status}`);
    const lista = (await r.json()) as Array<Record<string, any>>;
    return lista
      .filter(s => !s.dataFimSancao || String(s.dataFimSancao).split('/').reverse().join('-') >= hojeIso())
      .map(s => ({
        cadastro: cad.toUpperCase(),
        orgao: s.orgaoSancionador?.nome,
        inicio: s.dataInicioSancao ? String(s.dataInicioSancao).split('/').reverse().join('-') : undefined,
        fim: s.dataFimSancao ? String(s.dataFimSancao).split('/').reverse().join('-') : undefined,
      }));
  };
  await Promise.all(cnpjs.map(async c => {
    try {
      const reg = [...await consulta('ceis', c), ...await consulta('cnep', c)];
      mapa.set(c, { status: reg.length ? 'sancionado' : 'limpo', registros: reg });
    } catch {
      mapa.set(c, { status: 'nao_verificado', registros: [] });
    }
  }));
  return mapa;
}
