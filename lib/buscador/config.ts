// Parâmetros ajustáveis. Tudo que é estimativa tributária fica aqui, com a fonte ao lado.
import { aliquotasDoAno } from '@/lib/reforma';

const num = (v: string | undefined, padrao: number) => {
  const n = v === undefined || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? n : padrao;
};

const env = typeof process !== 'undefined' && process.env ? process.env : ({} as Record<string, string | undefined>);

/* As alíquotas de 2027 vêm de lib/reforma.ts, a MESMA tabela da calculadora de
   custo líquido e da calculadora de ICMS: três ferramentas com três CBS
   diferentes seriam três respostas para a mesma pergunta. Mudou a referência
   (Resolução do Senado nº 61/2026)? Troque lá. As variáveis abaixo só servem
   para um teste pontual e não ficam no Railway. */
const ALIQUOTAS_2027 = aliquotasDoAno(2027);

export const TRIBUTOS_2027 = {
  /** CBS de 2027 em fração (10,4% = referência de 10,5% menos 0,1 p.p., art. 347). */
  aliquotaCbs: num(env.BUSCADOR_ALIQUOTA_CBS, ALIQUOTAS_2027.cbs / 100),
  /** IBS de 2027 em fração: alíquota de teste de 0,1% no total (art. 344). */
  aliquotaIbs: num(env.BUSCADOR_ALIQUOTA_IBS, ALIQUOTAS_2027.ibs / 100),
  /**
   * Crédito ao comprar de optante do Simples que recolhe IBS/CBS dentro do DAS:
   * limitado ao valor devido no regime (LC 214, art. 47, § 9º). Estimativa média
   * de 1% do valor; a nota do fornecedor traz o percentual real.
   */
  creditoSimplesPct: num(env.BUSCADOR_CREDITO_SIMPLES, 0.01),
  valorPadrao: 10000,
};

export const LIMITES = {
  gratis: num(env.BUSCADOR_LIMITE_GRATIS, 5),
  cadastro: num(env.BUSCADOR_LIMITE_CADASTRO, 25),
  candidatosSql: 400,
};

export const DEMO_FORCADO = env.BUSCADOR_DEMO === '1';
