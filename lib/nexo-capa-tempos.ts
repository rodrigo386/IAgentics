/**
 * Folha de tempo do filme da capa do Nexo Compras (prévia de 2026-12-03,
 * pedido do Rodrigo: "na hero, um vídeo estilizado do Nexo funcionando ao
 * vivo"). Três atos iguais, um por verbo da manchete ("Peça. Compare.
 * Aprove."). O filme (remotion/nexo-filmes/FilmeCapa.tsx) e a página
 * (CapaFilme, que acende o verbo do ato que está passando) leem daqui.
 */
export const ATO_CAPA = 4.5; // segundos
export const ATOS_CAPA = 3;
export const DURACAO_CAPA = ATO_CAPA * ATOS_CAPA;
export const atoDaCapa = (segundos: number) => Math.min(ATOS_CAPA - 1, Math.max(0, Math.floor(segundos / ATO_CAPA)));
