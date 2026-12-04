import type { MotivoScore, Porte, Regime } from './types';

export interface EntradaScore {
  aderenciaPrincipal: boolean;   // o CNAE aderente é o principal da empresa
  relevancia: number;            // relevância do CNAE para o produto (0..1, da MIA)
  municipioPedido: boolean;      // o usuário filtrou município
  mesmoMunicipio: boolean;
  anos: number;
  capitalSocial: number;
  porte: Porte;
  matriz: boolean;
  regime: Regime;
  sancionado: boolean;
}

/**
 * Score de aderência 0–100, explicável. Pesos:
 *  aderência da atividade 40 · localização 15 · maturidade 15 · capacidade 10 ·
 *  eficiência tributária 10 · matriz 5 · situação limpa 5.
 * Fornecedor com sanção ativa tem o score limitado a 15.
 */
export function calcularScore(e: EntradaScore): { score: number; motivos: MotivoScore[] } {
  const motivos: MotivoScore[] = [];
  const rel = Math.min(1, Math.max(0, e.relevancia));

  const ativ = Math.round((e.aderenciaPrincipal ? 40 : 22) * rel);
  motivos.push({
    texto: e.aderenciaPrincipal ? 'Atividade principal aderente ao item' : 'Atividade secundária aderente ao item',
    pontos: ativ,
  });

  let loc = 12;
  let locTxt = 'No estado escolhido';
  if (e.municipioPedido) {
    loc = e.mesmoMunicipio ? 15 : 7;
    locTxt = e.mesmoMunicipio ? 'No município escolhido' : 'Outro município do estado';
  }
  motivos.push({ texto: locTxt, pontos: loc });

  const anos = Math.max(0, e.anos);
  const mat = Math.round((Math.min(anos, 15) / 15) * 15);
  motivos.push({ texto: `${Math.floor(anos)} ${Math.floor(anos) === 1 ? 'ano' : 'anos'} de empresa`, pontos: mat });

  // capital social em escala log: R$10 mil ≈ 1, R$100 mil ≈ 4, R$1 mi ≈ 7, R$10 mi+ = 10
  const cap = e.capitalSocial > 0 ? Math.min(10, Math.max(0, Math.round((Math.log10(e.capitalSocial) - 3.7) * 3))) : 0;
  const capPorte = Math.min(10, cap + (e.porte === 'DEMAIS' ? 2 : 0));
  motivos.push({ texto: 'Capacidade (capital social e porte)', pontos: capPorte });

  const trib = e.regime === 'regular' ? 10 : e.regime === 'simples' ? 3 : 0;
  motivos.push({
    texto: e.regime === 'regular' ? 'Regime regular: crédito integral de CBS/IBS' : 'Simples/MEI: crédito de CBS/IBS reduzido',
    pontos: trib,
  });

  if (e.matriz) motivos.push({ texto: 'Estabelecimento matriz', pontos: 5 });

  if (!e.sancionado) motivos.push({ texto: 'Sem sanções no CEIS/CNEP', pontos: 5 });

  let score = motivos.reduce((s, m) => s + m.pontos, 0);
  if (e.sancionado) {
    score = Math.min(score, 15);
    motivos.push({ texto: 'Sanção ativa em cadastro federal: score limitado a 15', pontos: 0 });
  }
  return { score: Math.max(0, Math.min(100, score)), motivos };
}
