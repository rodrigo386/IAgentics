import type { CustoRegime, Regime, ResumoTributos } from './types';
import { TRIBUTOS_2027 } from './config';

const r2 = (n: number) => Math.round(n * 100) / 100;

export interface ParametrosTributos {
  aliquotaCbs: number;
  aliquotaIbs: number;
  creditoSimplesPct: number;
}

/**
 * Compara o custo líquido de uma compra de valor total V (o que se paga ao fornecedor,
 * tributos incluídos) conforme o regime do fornecedor, no cenário de 2027.
 *
 * - Regular (ou Simples que recolhe IBS/CBS "por fora"): CBS/IBS são cobrados por fora;
 *   o tributo destacado é V × t / (1 + t) e vira crédito integral.
 * - Simples dentro do DAS: o crédito fica limitado ao que o Simples recolhe de CBS/IBS,
 *   estimado como V × creditoSimplesPct.
 * - descontoEmpate: desconto sobre V que o fornecedor do Simples precisa dar para que
 *   o custo líquido iguale o do fornecedor regular.
 */
export function calcularTributos(
  valor: number,
  p: ParametrosTributos = TRIBUTOS_2027,
): ResumoTributos {
  const V = valor > 0 ? valor : TRIBUTOS_2027.valorPadrao;
  const t = p.aliquotaCbs + p.aliquotaIbs;
  const creditoRegular = (V * t) / (1 + t);
  const liquidoRegular = V - creditoRegular;

  const creditoSimples = V * p.creditoSimplesPct;
  const liquidoSimples = V - creditoSimples;
  // V' (1 - c) = liquidoRegular  =>  desconto = 1 - V'/V
  const precoEmpate = liquidoRegular / (1 - p.creditoSimplesPct);
  const descontoEmpate = Math.max(0, 1 - precoEmpate / V);

  const regular: CustoRegime = {
    credito: r2(creditoRegular),
    custoLiquido: r2(liquidoRegular),
    creditoPerdido: 0,
    descontoEmpate: 0,
  };
  const simples: CustoRegime = {
    credito: r2(creditoSimples),
    custoLiquido: r2(liquidoSimples),
    creditoPerdido: r2(creditoRegular - creditoSimples),
    descontoEmpate: Math.round(descontoEmpate * 10000) / 10000,
  };

  const pct = (n: number) => (n * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
  return {
    ano: 2027,
    valor: V,
    aliquotaCbs: p.aliquotaCbs,
    aliquotaIbs: p.aliquotaIbs,
    regimes: { regular, simples, simplesPorFora: { ...regular } },
    premissas: [
      `CBS ${pct(p.aliquotaCbs)} + IBS ${pct(p.aliquotaIbs)} em 2027 (CBS de referência fixada pela Resolução do Senado nº 61/2026).`,
      'Mesmo preço total cotado pelos fornecedores, tributos incluídos.',
      `Fornecedor do Simples dentro do DAS gera crédito estimado de ${pct(p.creditoSimplesPct)} do valor (parcela de CBS/IBS no DAS).`,
      'Tributação integral: reduções de alíquota por NCM/NBS (ex.: 30% ou 60%) não estão aplicadas.',
    ],
  };
}

export function custoPorRegime(resumo: ResumoTributos, regime: Regime): CustoRegime {
  return regime === 'regular' ? resumo.regimes.regular : resumo.regimes.simples;
}
