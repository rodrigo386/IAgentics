/**
 * Calculadora de ICMS com IBS e CBS na base (2026-12-03).
 *
 * O modelo, escrito para ninguém ter de adivinhar:
 * - `valor` é o da mercadoria SEM tributos.
 * - IBS e CBS são cobrados "por fora": cada um é a alíquota vezes `valor`.
 * - O ICMS é cobrado "por dentro": o imposto compõe a própria base.
 * - Regra "sem": base do ICMS = valor + ICMS  →  ICMS = valor × a / (1 − a).
 * - Regra "com": a base também leva o IBS e a CBS  →
 *   ICMS = valor × (1 + t) × a / (1 − a), com t = (IBS + CBS) / 100.
 *
 * A calculadora NÃO diz qual regra vale: o tema é discutido entre fiscos
 * estaduais e contribuintes, e a página manda confirmar a regra da operação.
 * Só mostra o tamanho da diferença.
 */
export type RegraBase = "com" | "sem";

export type EntradaIcms = { valor: number; icms: number; cbs: number; ibs: number };

export type SaidaIcms = {
  icmsSem: number;
  icmsCom: number;
  diferenca: number;
  diferencaPct: number;
  ibs: number;
  cbs: number;
  totalSem: number;
  totalCom: number;
};

export const ALIQUOTAS_ICMS = [4, 7, 12, 18, 20] as const;

export function entradaValida(e: EntradaIcms): boolean {
  return [e.valor, e.icms, e.cbs, e.ibs].every((n) => Number.isFinite(n) && n >= 0) && e.valor > 0 && e.icms < 100 && e.cbs + e.ibs < 100;
}

const centavos = (n: number) => Math.round(n * 100) / 100;

export function calcularIcms(e: EntradaIcms): SaidaIcms {
  const a = e.icms / 100;
  const t = (e.cbs + e.ibs) / 100;
  const icmsSem = (e.valor * a) / (1 - a);
  const icmsCom = (e.valor * (1 + t) * a) / (1 - a);
  const ibs = (e.valor * e.ibs) / 100;
  const cbs = (e.valor * e.cbs) / 100;
  return {
    icmsSem: centavos(icmsSem),
    icmsCom: centavos(icmsCom),
    diferenca: centavos(icmsCom - icmsSem),
    diferencaPct: icmsSem > 0 ? (icmsCom - icmsSem) / icmsSem : 0,
    ibs: centavos(ibs),
    cbs: centavos(cbs),
    totalSem: centavos(e.valor + ibs + cbs + icmsSem),
    totalCom: centavos(e.valor + ibs + cbs + icmsCom),
  };
}
