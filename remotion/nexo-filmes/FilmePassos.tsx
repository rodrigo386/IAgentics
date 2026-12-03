import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { ABERTURA, CAPITULO, duracaoDoFilme, inicioDoCapitulo } from "@/lib/nexo-filme-tempos";
import { C, FONTE, MONO, entrada, prog, surge } from "../nexo-kit/kit";

/**
 * Filme "passo a passo" dos produtos do Nexo (2026-12-03, pedido do Rodrigo:
 * "atualizar os vídeos com as telas atuais, criar vídeo para gestão de
 * ativos"). Um capítulo por tela: a tela entra numa janela e o nome do passo
 * fica escrito embaixo. Mudo, em laço. A tela fica PARADA dentro do capítulo:
 * um avanço lento no quadro inteiro levou o arquivo de Compras a 24 MB.
 *
 * A folha de tempo mora em lib/nexo-filme-tempos.ts, porque a página também
 * usa (`inicio` de cada passo em content.ts; o teste confere).
 */
export { FPS, duracaoDoFilme } from "@/lib/nexo-filme-tempos";

export type Capitulo = { nome: string; tela: string };
export type PropsFilme = { produto: string; frase: string; capitulos: Capitulo[]; icone: string };

const FUNDO = "#131723";
const LARGURA_TELA = 1480;
const ALTURA_TELA = 890;

export function FilmePassos({ produto, frase, capitulos, icone }: PropsFilme) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const total = duracaoDoFilme(capitulos.length);
  const fimDosCapitulos = inicioDoCapitulo(capitulos.length);
  const atual = Math.min(capitulos.length - 1, Math.max(0, Math.floor((t - ABERTURA) / CAPITULO)));
  const emCapitulo = t >= ABERTURA - 0.2 && t < fimDosCapitulos;
  const saidaGeral = prog(t, total - 0.5, 0.5);

  return (
    <AbsoluteFill style={{ background: FUNDO, fontFamily: FONTE, color: C.papel }}>
      {/* Mancha da marca, parada: dá profundidade sem pesar no arquivo. */}
      <AbsoluteFill style={{ background: "radial-gradient(1200px 700px at 78% 8%, rgba(118,7,232,0.35), transparent 70%)" }} />

      {/* Abertura e fecho: o produto e a frase. */}
      {(() => {
        const naAbertura = t < ABERTURA;
        const noFecho = t >= fimDosCapitulos;
        if (!naAbertura && !noFecho) return null;
        const base = naAbertura ? 0 : fimDosCapitulos;
        const fim = naAbertura ? ABERTURA : total;
        return (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - (noFecho ? saidaGeral : 0) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 28, ...surge(t, base + 0.15, fim) }}>
              <Img src={icone} style={{ width: 112, height: 112 }} />
              <div style={{ fontSize: 104, fontWeight: 500, letterSpacing: "-0.03em" }}>{produto}</div>
            </div>
            <div style={{ marginTop: 28, fontSize: 40, color: "rgba(248,248,248,0.72)", ...surge(t, base + 0.5, fim) }}>{frase}</div>
          </AbsoluteFill>
        );
      })()}

      {/* Os capítulos. */}
      {emCapitulo
        ? capitulos.map((c, i) => {
            const ini = inicioDoCapitulo(i);
            const fim = ini + CAPITULO;
            if (t < ini - 0.3 || t > fim + 0.3) return null;
            const u = entrada(prog(t, ini, 0.6));
            const s = prog(t, fim - 0.35, 0.35);
            return (
              <AbsoluteFill key={c.nome} style={{ opacity: u * (1 - s) }}>
                <div
                  style={{
                    position: "absolute",
                    left: (1920 - LARGURA_TELA) / 2,
                    top: 44,
                    width: LARGURA_TELA,
                    height: ALTURA_TELA,
                    borderRadius: 14,
                    overflow: "hidden",
                    background: "#ffffff",
                    boxShadow: "0 40px 120px -30px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.12)",
                    translate: `0 ${(1 - u) * 36}px`,
                  }}
                >
                  <Img src={c.tela} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top left" }} />
                </div>
              </AbsoluteFill>
            );
          })
        : null}

      {/* Legenda do capítulo e a régua do progresso. */}
      {emCapitulo ? (
        <div style={{ position: "absolute", left: (1920 - LARGURA_TELA) / 2, right: (1920 - LARGURA_TELA) / 2, bottom: 38, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div key={atual} style={{ display: "flex", alignItems: "baseline", gap: 22, ...surge(t, inicioDoCapitulo(atual) + 0.1, inicioDoCapitulo(atual) + CAPITULO, 16) }}>
            <span style={{ fontFamily: MONO, fontSize: 26, color: "#b79bff" }}>{String(atual + 1).padStart(2, "0")}</span>
            <span style={{ fontSize: 50, fontWeight: 500, letterSpacing: "-0.02em" }}>{capitulos[atual].nome}</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {capitulos.map((c, i) => {
              const cheio = i < atual ? 1 : i === atual ? prog(t, inicioDoCapitulo(i), CAPITULO) : 0;
              return (
                <div key={c.nome} style={{ width: 56, height: 5, background: "rgba(255,255,255,0.2)" }}>
                  <div style={{ width: `${cheio * 100}%`, height: "100%", background: C.papel }} />
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
}
