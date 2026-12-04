/**
 * Onde moram as ferramentas gratuitas de Compras (2026-12-03, pedido do
 * Rodrigo: "replicar para pormos no site o que não temos ainda de forma
 * gratuita", a partir das ferramentas de compras que a Optaris publica; as
 * nossas são versões próprias, com código e texto próprios). PRÉVIA até a
 * aprovação. Aprovadas: troque BASE_FERRAMENTAS para "/ferramentas", mova as
 * rotas para app/(pt)/ferramentas, tire o noindex, ponha canonical, entre no
 * sitemap, no contador de visitas, no markdown e no llms.txt, e acrescente os
 * itens a `ferramentasHome` e ao `pacoteReforma` (o do ICMS).
 */
export const BASE_FERRAMENTAS = "/preview/ferramentas";

export const ROTA_RAIO_X = `${BASE_FERRAMENTAS}/raio-x-do-gasto`;
export const ROTA_ICMS = `${BASE_FERRAMENTAS}/icms-ibs-cbs`;
export const ROTA_RFQ = `${BASE_FERRAMENTAS}/pedido-de-cotacao`;
