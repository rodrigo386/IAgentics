import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { ATO_CAPA, DURACAO_CAPA } from "@/lib/nexo-capa-tempos";
import { FONTE, MONO, entrada, prog } from "../nexo-kit/kit";

/**
 * Filme da capa do Nexo Compras (prévia de 2026-12-03). Não é gravação de
 * tela: são quatro capturas REAIS (homologação, dados de demonstração) com o
 * que dá a sensação de uso DESENHADO por cima: o cursor, o clique, o texto
 * digitado, a marcação e os avisos da MIA. Três atos, um por verbo da
 * manchete (lib/nexo-capa-tempos.ts). Mudo, em laço: o cursor termina onde
 * começa. A câmera só se aproxima em trechos curtos (movimento no quadro
 * inteiro pesa no arquivo).
 */
export type PropsCapa = { telas: { requisicao: string; propostas: string; mapa: string; selecao: string }; avisos: readonly string[]; digitado: string };

const L = 1600;
const A = 900;
const FUNDO = "#eef2fb";
const VIOLETA = "#7607e8";
const suave = (t: number, ini: number, dur: number) => entrada(prog(t, ini, dur));

/* O recorte de cada captura (1600×1000) dentro do quadro de 1600×900. */
const TOPO = { requisicao: -40, cotacao: -90 };

/* Caminho do cursor: [segundo, x, y]. Entre dois pontos ele desliza. */
const CAMINHO: [number, number, number][] = [
  [0, 1428, 490],
  [0.9, 430, 394],
  [2.5, 430, 394],
  [3.2, 1152, 551],
  [4.6, 1152, 551],
  [5.5, 1104, 126],
  [6.3, 1104, 126],
  [7.0, 1180, 300],
  [9.1, 1180, 300],
  [9.9, 276, 316],
  [11.1, 276, 316],
  [11.9, 1428, 490],
  [DURACAO_CAPA, 1428, 490],
];
const CLIQUES: [number, number, number][] = [
  [3.3, 1152, 551],
  [5.6, 1104, 126],
  [10.0, 276, 316],
  [12.0, 1428, 490],
];

function cursorEm(t: number) {
  for (let i = 0; i < CAMINHO.length - 1; i++) {
    const [t0, x0, y0] = CAMINHO[i];
    const [t1, x1, y1] = CAMINHO[i + 1];
    if (t <= t1) {
      const u = entrada(prog(t, t0, t1 - t0));
      return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u };
    }
  }
  const [, x, y] = CAMINHO[CAMINHO.length - 1];
  return { x, y };
}

/* A câmera: [início da ida, início da volta, origem x, origem y]. */
const CAMERA: [number, number, number, number][] = [
  [0.3, 3.5, 800, 380],
  [4.7, 8.0, 1600, 40],
  [9.1, 10.5, 0, 240],
];
const ZOOM = 0.32;

export function FilmeCapa({ telas, avisos, digitado }: PropsCapa) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = cursorEm(t);

  let escala = 1;
  let origem = "50% 50%";
  for (const [ida, volta, ox, oy] of CAMERA) {
    if (t >= ida - 0.1 && t <= volta + 0.7) {
      escala = 1 + ZOOM * (suave(t, ida, 0.6) - suave(t, volta, 0.6));
      origem = `${ox}px ${oy}px`;
    }
  }

  const letras = Math.round(prog(t, 1.0, 1.4) * digitado.length);
  const aviso = (n: number, ini: number, fim: number) => {
    const u = suave(t, ini, 0.35) * (1 - prog(t, fim - 0.25, 0.25));
    if (u <= 0) return null;
    return (
      <div style={{ position: "absolute", left: 56, bottom: 52, display: "flex", alignItems: "center", gap: 18, background: VIOLETA, color: "#fff", padding: "20px 30px", borderRadius: 999, fontSize: 38, fontWeight: 500, letterSpacing: "-0.01em", opacity: u, translate: `0 ${(1 - u) * 24}px`, boxShadow: "0 24px 60px -18px rgba(118,7,232,0.7)" }}>
        <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", opacity: 0.8 }}>MIA</span>
        {avisos[n]}
      </div>
    );
  };
  const tela = (src: string, topo: number, opacidade: number) => (opacidade <= 0 ? null : <Img src={src} style={{ position: "absolute", left: 0, top: topo, width: L, height: 1000, opacity: opacidade }} />);

  return (
    <AbsoluteFill style={{ background: FUNDO, fontFamily: FONTE }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: L, height: A, scale: String(escala), transformOrigin: origem }}>
        {/* Ato 1, "Peça": a requisição sendo escrita. */}
        {tela(telas.requisicao, TOPO.requisicao, 1)}
        {t >= 0.9 && t < ATO_CAPA ? (
          <div style={{ position: "absolute", left: 291, top: 376, width: 338, height: 32, background: "#fff", borderRadius: 8, boxShadow: `0 0 0 2px ${VIOLETA}`, display: "flex", alignItems: "center", paddingLeft: 10, fontSize: 13, color: "#141a33" }}>
            {digitado.slice(0, letras)}
            <span style={{ width: 1.5, height: 16, marginLeft: 1, background: "#141a33", opacity: Math.floor(t * 2.5) % 2 ? 0 : 1 }} />
          </div>
        ) : null}

        {/* Ato 2, "Compare": as propostas e o mapa comparativo. */}
        {tela(telas.propostas, TOPO.cotacao, prog(t, ATO_CAPA - 0.3, 0.3))}
        {tela(telas.mapa, TOPO.cotacao, prog(t, 5.75, 0.35))}
        {t >= 6.3 && t < 2 * ATO_CAPA ? (
          <div style={{ position: "absolute", left: 808, top: 241, width: 766, height: 66, borderRadius: 6, boxShadow: `0 0 0 3px ${VIOLETA}, 0 0 0 ${10 + 6 * Math.sin((t - 6.3) * 4)}px rgba(118,7,232,0.18)`, opacity: suave(t, 6.3, 0.3) }} />
        ) : null}

        {/* Ato 3, "Aprove": o vencedor marcado e o envio para aprovação. */}
        {tela(telas.selecao, TOPO.cotacao, prog(t, 2 * ATO_CAPA - 0.3, 0.3))}
        {t >= 10.05 && t < DURACAO_CAPA ? (
          <>
            <div style={{ position: "absolute", left: 53, top: 298, width: 243, height: 135, borderRadius: 10, boxShadow: `0 0 0 2.5px ${VIOLETA}`, opacity: suave(t, 10.05, 0.25) }} />
            <div style={{ position: "absolute", left: 268, top: 308, width: 17, height: 17, borderRadius: 4, background: VIOLETA, display: "flex", alignItems: "center", justifyContent: "center", scale: String(suave(t, 10.05, 0.25)) }}>
              <svg width="11" height="11" viewBox="0 0 12 12"><path d="M2 6.5 5 9l5-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </>
        ) : null}

        {/* A volta ao começo, para o laço fechar sem salto. */}
        {tela(telas.requisicao, TOPO.requisicao, prog(t, DURACAO_CAPA - 0.3, 0.3))}

        {/* Os cliques e o cursor. */}
        {CLIQUES.map(([quando, x, y]) => {
          const u = prog(t, quando, 0.5);
          if (u <= 0 || u >= 1) return null;
          const r = 14 + 46 * entrada(u);
          return <div key={quando} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "rgba(118,7,232,0.28)", boxShadow: `0 0 0 2px rgba(118,7,232,${0.7 * (1 - u)})`, opacity: 1 - u }} />;
        })}
        <svg width="34" height="34" viewBox="0 0 24 24" style={{ position: "absolute", left: c.x - 5, top: c.y - 3, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))" }}>
          <path d="M4 2.5v17l4.6-4.3 3 6.6 2.7-1.2-3-6.5h6.4z" fill="#141a33" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>

      {aviso(0, 3.4, ATO_CAPA - 0.1)}
      {aviso(1, 6.5, 2 * ATO_CAPA - 0.1)}
      {aviso(2, 12.1, DURACAO_CAPA - 0.1)}
    </AbsoluteFill>
  );
}
