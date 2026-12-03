/**
 * A folha de tempo dos filmes de passo a passo do Nexo (remotion/nexo-filmes,
 * 2026-12-03). Mora aqui, fora do Remotion, porque a página também precisa
 * dela: o passo do fluxo acende pelo tempo do vídeo e clicar no passo leva o
 * vídeo ao capítulo (`inicio` em content.ts). O teste confere os dois.
 */
export const FPS = 30;
export const ABERTURA = 3;
export const CAPITULO = 7;
export const FECHO = 2.5;
export const inicioDoCapitulo = (i: number) => ABERTURA + i * CAPITULO;
export const duracaoDoFilme = (capitulos: number) => ABERTURA + capitulos * CAPITULO + FECHO;
