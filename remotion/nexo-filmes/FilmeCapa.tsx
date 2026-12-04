import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { ATO_CAPA, DURACAO_CAPA } from "@/lib/nexo-capa-tempos";
import { FONTE, MONO, entrada, prog } from "../nexo-kit/kit";

/**
 * Filme da capa das páginas do Nexo (2026-12-03). Não é gravação de tela:
 * são capturas REAIS (homologação, dados de demonstração) com o que dá a
 * sensação de uso DESENHADO por cima: o cursor, o clique, o texto digitado,
 * as marcações e os avisos. Três atos, um por verbo da manchete
 * (lib/nexo-capa-tempos.ts). Mudo, em laço: o cursor termina onde começa e a
 * primeira tela volta no fim. A câmera só se aproxima em trechos curtos
 * (movimento no quadro inteiro pesa no arquivo).
 *
 * Cada página tem o seu ROTEIRO (as telas, o caminho do cursor, a câmera e
 * as marcações), em coordenadas do quadro de 1600×900.
 */
export type Roteiro = {
  /** Rótulo dos avisos ("MIA" em Compras, "IA" em Gestão de Ativos). */
  rotulo: string;
  /** A primeira tela é a base; as outras entram em fusão no segundo `entra`. */
  telas: { src: string; topo: number; altura: number; entra: number }[];
  /** [segundo, x, y]: entre dois pontos o cursor desliza. Termina onde começa. */
  caminho: [number, number, number][];
  cliques: [number, number, number][];
  /** [início da ida, início da volta, origem x, origem y]. */
  camera: [number, number, number, number][];
  aneis: { de: number; ate: number; x: number; y: number; w: number; h: number; raio: number; pulsa?: boolean }[];
  digitado?: { de: number; ate: number; x: number; y: number; w: number; h: number; texto: string; ini: number; dur: number };
  marcas: { de: number; ate: number; x: number; y: number; lado: number }[];
  avisos: { texto: string; de: number; ate: number }[];
};

const L = 1600;
const A = 900;
const FUNDO = "#eef2fb";
const VIOLETA = "#7607e8";
const TINTA = "#141a33";
const ZOOM = 0.32;
const FUSAO = 0.3;
const suave = (t: number, ini: number, dur: number) => entrada(prog(t, ini, dur));
/** Aparece em `de` e some junto com a fusão da tela seguinte. */
const janela = (t: number, de: number, ate: number) => (t < de || t >= ate ? 0 : suave(t, de, 0.25) * (1 - prog(t, ate - FUSAO, FUSAO)));

function cursorEm(caminho: Roteiro["caminho"], t: number) {
  for (let i = 0; i < caminho.length - 1; i++) {
    const [t0, x0, y0] = caminho[i];
    const [t1, x1, y1] = caminho[i + 1];
    if (t <= t1) {
      const u = entrada(prog(t, t0, t1 - t0));
      return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u };
    }
  }
  const [, x, y] = caminho[caminho.length - 1];
  return { x, y };
}

export function FilmeCapa({ roteiro: r }: { roteiro: Roteiro }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const c = cursorEm(r.caminho, t);

  let escala = 1;
  let origem = "50% 50%";
  for (const [ida, volta, ox, oy] of r.camera) {
    if (t >= ida - 0.1 && t <= volta + 0.7) {
      escala = 1 + ZOOM * (suave(t, ida, 0.6) - suave(t, volta, 0.6));
      origem = `${ox}px ${oy}px`;
    }
  }

  const tela = (i: number, opacidade: number, chave: string) => {
    const s = r.telas[i];
    return opacidade <= 0 ? null : <Img key={chave} src={s.src} style={{ position: "absolute", left: 0, top: s.topo, width: L, height: s.altura, opacity: opacidade }} />;
  };
  const d = r.digitado;
  const od = d ? janela(t, d.de, d.ate) : 0;

  return (
    <AbsoluteFill style={{ background: FUNDO, fontFamily: FONTE }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: L, height: A, scale: String(escala), transformOrigin: origem }}>
        {r.telas.map((s, i) => tela(i, i === 0 ? 1 : prog(t, s.entra, FUSAO), `t${i}`))}
        {/* A volta ao começo, para o laço fechar sem salto. */}
        {tela(0, prog(t, DURACAO_CAPA - FUSAO, FUSAO), "volta")}

        {d && od > 0 ? (
          <div style={{ position: "absolute", left: d.x, top: d.y, width: d.w, height: d.h, background: "#fff", borderRadius: 8, boxShadow: `0 0 0 2px ${VIOLETA}`, display: "flex", alignItems: "center", paddingLeft: 10, fontSize: 13, color: TINTA, opacity: od }}>
            {d.texto.slice(0, Math.round(prog(t, d.ini, d.dur) * d.texto.length))}
            <span style={{ width: 1.5, height: 16, marginLeft: 1, background: TINTA, opacity: Math.floor(t * 2.5) % 2 ? 0 : 1 }} />
          </div>
        ) : null}
        {r.aneis.map((a) => {
          const o = janela(t, a.de, a.ate);
          if (o <= 0) return null;
          const halo = a.pulsa ? `, 0 0 0 ${10 + 6 * Math.sin((t - a.de) * 4)}px rgba(118,7,232,0.18)` : "";
          return <div key={`${a.de}-${a.x}`} style={{ position: "absolute", left: a.x, top: a.y, width: a.w, height: a.h, borderRadius: a.raio, boxShadow: `0 0 0 3px ${VIOLETA}${halo}`, opacity: o }} />;
        })}
        {r.marcas.map((m) => {
          const o = janela(t, m.de, m.ate);
          if (o <= 0) return null;
          return (
            <div key={m.de} style={{ position: "absolute", left: m.x, top: m.y, width: m.lado, height: m.lado, borderRadius: 4, background: VIOLETA, display: "flex", alignItems: "center", justifyContent: "center", opacity: o, scale: String(suave(t, m.de, 0.25)) }}>
              <svg width="11" height="11" viewBox="0 0 12 12"><path d="M2 6.5 5 9l5-6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          );
        })}

        {r.cliques.map(([quando, x, y]) => {
          const u = prog(t, quando, 0.5);
          if (u <= 0 || u >= 1) return null;
          const raio = 14 + 46 * entrada(u);
          return <div key={quando} style={{ position: "absolute", left: x - raio, top: y - raio, width: 2 * raio, height: 2 * raio, borderRadius: "50%", background: "rgba(118,7,232,0.28)", boxShadow: `0 0 0 2px rgba(118,7,232,${0.7 * (1 - u)})`, opacity: 1 - u }} />;
        })}
        <svg width="34" height="34" viewBox="0 0 24 24" style={{ position: "absolute", left: c.x - 5, top: c.y - 3, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))" }}>
          <path d="M4 2.5v17l4.6-4.3 3 6.6 2.7-1.2-3-6.5h6.4z" fill={TINTA} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>

      {r.avisos.map((a) => {
        const u = suave(t, a.de, 0.35) * (1 - prog(t, a.ate - 0.25, 0.25));
        if (t < a.de || u <= 0) return null;
        return (
          <div key={a.de} style={{ position: "absolute", left: 56, bottom: 52, display: "flex", alignItems: "center", gap: 18, background: VIOLETA, color: "#fff", padding: "20px 30px", borderRadius: 999, fontSize: 38, fontWeight: 500, letterSpacing: "-0.01em", opacity: u, translate: `0 ${(1 - u) * 24}px`, boxShadow: "0 24px 60px -18px rgba(118,7,232,0.7)" }}>
            <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.14em", opacity: 0.8 }}>{r.rotulo}</span>
            {a.texto}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

const D = DURACAO_CAPA;
const T = ATO_CAPA;

/** Nexo Compras: a requisição é escrita, a proposta entra no mapa e o vencedor segue para aprovação. */
export function roteiroCompras(telas: { requisicao: string; propostas: string; mapa: string; selecao: string }, avisos: readonly string[], digitado: string): Roteiro {
  return {
    rotulo: "MIA",
    telas: [
      { src: telas.requisicao, topo: -40, altura: 1000, entra: 0 },
      { src: telas.propostas, topo: -90, altura: 1000, entra: T - 0.3 },
      { src: telas.mapa, topo: -90, altura: 1000, entra: 5.75 },
      { src: telas.selecao, topo: -90, altura: 1000, entra: 2 * T - 0.3 },
    ],
    caminho: [[0, 1428, 490], [0.9, 430, 394], [2.5, 430, 394], [3.2, 1152, 551], [4.6, 1152, 551], [5.5, 1104, 126], [6.3, 1104, 126], [7.0, 1180, 300], [9.1, 1180, 300], [9.9, 276, 316], [11.1, 276, 316], [11.9, 1428, 490], [D, 1428, 490]],
    cliques: [[3.3, 1152, 551], [5.6, 1104, 126], [10.0, 276, 316], [12.0, 1428, 490]],
    camera: [[0.3, 3.5, 800, 380], [4.7, 8.0, 1600, 40], [9.1, 10.5, 0, 240]],
    digitado: { de: 0.9, ate: T, x: 291, y: 376, w: 338, h: 32, texto: digitado, ini: 1.0, dur: 1.4 },
    aneis: [
      { de: 6.3, ate: 2 * T, x: 808, y: 241, w: 766, h: 66, raio: 6, pulsa: true },
      { de: 10.05, ate: D, x: 53, y: 298, w: 243, h: 135, raio: 10 },
    ],
    marcas: [{ de: 10.05, ate: D, x: 268, y: 308, lado: 17 }],
    avisos: [
      { texto: avisos[0], de: 3.4, ate: T - 0.1 },
      { texto: avisos[1], de: 6.5, ate: 2 * T - 0.1 },
      { texto: avisos[2], de: 12.1, ate: D - 0.1 },
    ],
  };
}

/** Nexo Gestão de Ativos: o inventário por centro de custo, o leasing que vence e o recolhimento atrasado.
 *  As capturas têm 1076 px de largura; no quadro ficam com 1600 (×1,487). */
export function roteiroAtivos(telas: { custo: string; leasing: string; desligamento: string }, avisos: readonly string[]): Roteiro {
  return {
    rotulo: "IA",
    telas: [
      { src: telas.custo, topo: 0, altura: 953, entra: 0 },
      { src: telas.leasing, topo: 40, altura: 766, entra: T - 0.3 },
      { src: telas.desligamento, topo: 0, altura: 953, entra: 2 * T - 0.3 },
    ],
    caminho: [[0, 480, 462], [1.0, 420, 300], [2.4, 420, 300], [3.2, 1437, 70], [4.7, 1437, 70], [5.7, 1405, 378], [9.1, 1405, 378], [10.1, 480, 462], [D, 480, 462]],
    cliques: [[1.1, 420, 300], [5.8, 1405, 378], [10.2, 480, 462]],
    camera: [[0.3, 3.6, 0, 150], [4.8, 8.0, 1600, 330], [9.2, 12.4, 0, 470]],
    aneis: [
      { de: 1.2, ate: T, x: 30, y: 208, w: 762, h: 197, raio: 14 },
      { de: 3.3, ate: T, x: 1286, y: 10, w: 304, h: 106, raio: 14, pulsa: true },
      { de: 5.9, ate: 2 * T, x: 30, y: 345, w: 1543, h: 60, raio: 6, pulsa: true },
      { de: 10.3, ate: D, x: 30, y: 431, w: 1543, h: 64, raio: 6, pulsa: true },
    ],
    marcas: [],
    avisos: [
      { texto: avisos[0], de: 1.5, ate: T - 0.1 },
      { texto: avisos[1], de: 6.1, ate: 2 * T - 0.1 },
      { texto: avisos[2], de: 10.5, ate: D - 0.1 },
    ],
  };
}
