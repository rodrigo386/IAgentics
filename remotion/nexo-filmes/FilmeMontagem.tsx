import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONTE, MONO, prog } from "../nexo-kit/kit";

/**
 * Filme "a MIA monta o painel" (2026-12-03, pedido do Rodrigo: "preciso que
 * você grave o painel montando o report customizado"). Não é gravação de
 * tela: são onze capturas REAIS do Painel da Spend Análise (homologação,
 * dados de demonstração), tiradas enquanto o modelo "Visão executiva" era
 * montado na lousa, encadeadas em fusão. Mudo, em laço.
 */
export const PASSO = 1.5; // segundos por quadro
export const ENTRADA = 0.6;
export const FINAL = 4; // o painel pronto fica na tela
export const duracaoDaMontagem = (quadros: number, passo = PASSO) => ENTRADA + (quadros - 1) * passo + FINAL;

/* `rotulo` e `passo` entraram com o filme do copiloto da Gestão de Ativos
   (cada quadro é uma pergunta com a resposta: precisa de mais tempo de leitura). */
export type PropsMontagem = { quadros: string[]; frase: string; pronto: string; rotulo?: string; passo?: number };

export function FilmeMontagem({ quadros, frase, pronto, rotulo = "MIA", passo = PASSO }: PropsMontagem) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const total = duracaoDaMontagem(quadros.length, passo);
  const ultimo = quadros.length - 1;
  const noFim = t >= ENTRADA + ultimo * passo;
  const saida = prog(t, total - 0.45, 0.45);
  return (
    <AbsoluteFill style={{ background: "#131723", fontFamily: FONTE, color: C.papel, opacity: 1 - saida }}>
      <AbsoluteFill style={{ background: "radial-gradient(1200px 700px at 78% 8%, rgba(118,7,232,0.35), transparent 70%)" }} />
      <div style={{ position: "absolute", left: 220, top: 44, width: 1480, height: 890, borderRadius: 18, overflow: "hidden", background: "#eef0fa", opacity: prog(t, 0.1, 0.4) }}>
        {quadros.map((q, i) => {
          const ini = ENTRADA + i * passo;
          /* Cada quadro entra em fusão sobre o anterior e fica: só a parte
             que mudou se mexe, o que mantém o arquivo pequeno. */
          const o = i === 0 ? 1 : prog(t, ini - 0.3, 0.3);
          if (o <= 0) return null;
          return <Img key={q} src={q} style={{ position: "absolute", left: 68, top: 1, width: 1344, height: 888, opacity: o }} />;
        })}
      </div>
      <div style={{ position: "absolute", left: 220, right: 220, bottom: 44, display: "flex", alignItems: "baseline", gap: 24 }}>
        <span style={{ fontFamily: MONO, fontSize: 26, color: "#a78bfa" }}>{rotulo}</span>
        <span style={{ fontSize: 50, fontWeight: 500, letterSpacing: "-0.02em" }}>{noFim ? pronto : frase}</span>
      </div>
    </AbsoluteFill>
  );
}
