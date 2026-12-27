/**
 * Onde moram as ferramentas gratuitas de Compras. Nasceram em prévia
 * (/preview/ferramentas, 2026-12-03, pedido do Rodrigo: replicar de forma
 * gratuita o que ainda não tínhamos, com código e texto próprios) e foram
 * promovidas no mesmo dia ("coloque todos os links para ferramentas em
 * /ferramentas"). O endereço da prévia redireciona (next.config.mjs).
 *
 * /ferramentas é o índice de TODAS as ferramentas, inclusive as que têm
 * endereço próprio desde antes (calculadora da Reforma, consulta de NCM e
 * Diagnose): mover essas pediria 301 em páginas já indexadas, e isso não foi
 * decidido. Ferramenta nova entra em `ferramentas.indice.itens`, em
 * `ferramentasHome` (se for destaque) e em SUBROTAS_FERRAMENTAS abaixo.
 */
export const BASE_FERRAMENTAS = "/ferramentas";

export const ROTA_RAIO_X = `${BASE_FERRAMENTAS}/raio-x-do-gasto`;
export const ROTA_ICMS = `${BASE_FERRAMENTAS}/icms-ibs-cbs`;
export const ROTA_RFQ = `${BASE_FERRAMENTAS}/pedido-de-cotacao`;

/** As páginas de segundo nível, na lista fechada que o contador de visitas e o markdown aceitam. */
export const SUBROTAS_FERRAMENTAS = [ROTA_RAIO_X, ROTA_ICMS, ROTA_RFQ] as const;
