import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { solutions, solucoesArquivadas } from "@/lib/content";
import { C, FONTE, MONO, c01, entrada, prog } from "../nexo-kit/kit";

/**
 * Os três loops do palco das soluções na home (2026-10-07, pedido do Rodrigo:
 * "palco fixo" com filmes novos). 8 s cada, mudos, 4:3, claros, nas cores do
 * site, SEM frase: no palco quem fala é o texto ao lado; o filme só dá
 * movimento à ideia de cada solução.
 *
 * Laço sem emenda: o quadro final é igual ao 0. Tudo é função de `t mod 8`, e
 * cada ciclo de dentro (pulso, onda, subida) fecha exatamente em 8 s.
 *
 * Os rótulos vêm de lib/content.ts (o `scope` de cada solução na home, e o
 * "resultado" do Spend Lab vem de "Da maturidade ao resultado").
 */
export const DURACAO_SOLUCAO = 8;
const W = 1440;
const H = 1080;

function useT() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (frame / fps) % DURACAO_SOLUCAO;
}

/* O Spend Lab saiu da home em 2026-11-30; o cartão dele mora em
   `solucoesArquivadas` e o filme segue renderizável. */
const sol = (id: string) => [...solutions.items, ...solucoesArquivadas].find((s) => s.id === id)!;

/* ------------------------------------------------------------ Nexo --- */

/** O orquestrador: o pulso sai do centro e acende um módulo por vez. */
export function FilmeSolucaoNexo() {
  const t = useT();
  const modulos = sol("nexo").scope;
  const n = modulos.length;
  const passo = DURACAO_SOLUCAO / n; // ~0,89 s por módulo: fecha certinho em 8 s
  const cx = W / 2;
  const cy = H / 2;
  const R = 380;
  const pontos = modulos.map((nome, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { nome, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, a };
  });
  const atual = Math.floor(t / passo);
  const fase = (t - atual * passo) / passo; // 0..1 dentro do módulo
  // Respiração do hub: um seno que fecha o período em 8 s.
  const respira = 1 + 0.03 * Math.sin((t / DURACAO_SOLUCAO) * Math.PI * 2 * 2);

  return (
    <AbsoluteFill style={{ background: C.papel, fontFamily: FONTE }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {pontos.map((p, i) => (
          <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={i === atual ? C.violeta : C.linhaForte} strokeWidth={i === atual ? 4 : 2} />
        ))}
        {/* O pulso: vai do hub ao módulo na primeira metade da fase. */}
        {(() => {
          const p = pontos[atual];
          const u = entrada(Math.min(1, fase / 0.5));
          return <circle cx={cx + (p.x - cx) * u} cy={cy + (p.y - cy) * u} r={12} fill={C.violeta} opacity={fase < 0.55 ? 1 : 0} />;
        })()}
        {pontos.map((p, i) => {
          // O módulo acende quando o pulso chega e apaga no fim da sua fase.
          const aceso = i === atual ? Math.min(1, Math.max(0, (fase - 0.45) / 0.15)) * (1 - Math.max(0, (fase - 0.9) / 0.1)) : 0;
          return (
            <g key={p.nome}>
              <circle cx={p.x} cy={p.y} r={34 + aceso * 8} fill={C.superficie} stroke={aceso > 0 ? C.violeta : C.linhaForte} strokeWidth={3} />
              <circle cx={p.x} cy={p.y} r={14} fill={aceso > 0 ? C.violeta : C.linhaForte} opacity={0.3 + aceso * 0.7} />
            </g>
          );
        })}
      </svg>
      {pontos.map((p, i) => {
        const aceso = i === atual && fase > 0.45 && fase < 1;
        // Rótulo para fora do anel; nas laterais o texto é largo, então afasta mais no eixo x.
        const dx = Math.cos(p.a) * 72 + Math.sign(Math.round(Math.cos(p.a) * 10)) * 70;
        const dy = Math.sin(p.a) * 66;
        return (
          <div
            key={p.nome}
            style={{
              position: "absolute",
              left: p.x + dx,
              top: p.y + dy,
              translate: "-50% -50%",
              fontFamily: MONO,
              fontSize: 26,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: aceso ? C.violeta : C.apagado,
              whiteSpace: "nowrap",
            }}
          >
            {p.nome}
          </div>
        );
      })}
      {/* O hub: o ícone real do app, sobre um disco de papel que esconde o
          encontro das linhas (o ícone tem fundo transparente). */}
      <div style={{ position: "absolute", left: cx, top: cy, translate: "-50% -50%", width: 240, height: 240, borderRadius: 9999, background: C.papel }} />
      <div style={{ position: "absolute", left: cx, top: cy, translate: "-50% -50%", scale: `${respira}` }}>
        <Img src={staticFile("nexo-icone.svg")} style={{ width: 190, height: 190 }} />
      </div>
    </AbsoluteFill>
  );
}

/* --------------------------------------------------------- Academy --- */

/** A empresa se capacitando: cada área da empresa (um cartão com ícone de
 *  pessoa e o nome da área) enche a barra de progresso em onda e ganha o
 *  "concluído". Eram iniciais de pessoas (AR, CP…) — o Rodrigo apontou que
 *  sigla solta não diz nada a quem vê, e área diz.
 *
 *  Refeito em 2026-11-30 (pedido do Rodrigo, com o método do cinetic): nada
 *  troca de estado num quadro só. A pílula do formato DESLIZA de um para o
 *  outro, a barra enche numa curva que pousa devagar, o concluído chega com a
 *  borda e o ícone virando violeta e o visto sendo DESENHADO, e o laço fecha
 *  com a barra saindo pela direita (a próxima turma começa), em vez de
 *  esvaziar de volta. Tudo é função de `t mod 8`: o quadro 480 é o quadro 0. */
const AREAS = ["Compras", "Financeiro", "RH", "Jurídico", "Comercial", "Marketing", "Operações", "TI", "Diretoria"];

/** Vai e volta suave (cúbica), para o que sai do repouso e volta a ele. */
const vaiVolta = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

const PILULA = { altura: 68, gap: 22, padX: 34, fonte: 32 };

export function FilmeSolucaoAcademy() {
  const t = useT();
  const formatos = sol("academy").scope;
  const colunas = 3;
  const largura = 380;
  const gap = 28;

  // Largura de cada pílula pelo texto (Space Grotesk 500 a 32 px: ~0,56 em por letra).
  const larguras = formatos.map((f) => Math.round(f.length * PILULA.fonte * 0.56) + PILULA.padX * 2);
  const total = larguras.reduce((a, b) => a + b, 0) + PILULA.gap * (formatos.length - 1);
  const x0 = (W - total) / 2;
  const xs = larguras.map((_, i) => x0 + larguras.slice(0, i).reduce((a, b) => a + b, 0) + PILULA.gap * i);
  // A pílula ativa fica 2 s em cada formato e desliza 0,55 s até o próximo;
  // a última viagem termina exatamente em 8 s, de volta ao primeiro.
  const n = formatos.length;
  const passo = DURACAO_SOLUCAO / n;
  const viagem = 0.55;
  const k = Math.min(n - 1, Math.floor(t / passo));
  const u = vaiVolta(prog(t, (k + 1) * passo - viagem, viagem));
  const de = k;
  const para = (k + 1) % n;
  const ativoX = xs[de] + (xs[para] - xs[de]) * u;
  const ativoW = larguras[de] + (larguras[para] - larguras[de]) * u;
  // Enquanto viaja, a pílula estica um pouco na direção do movimento.
  const estica = Math.sin(u * Math.PI) * 26;
  const pilulaX = ativoX - (xs[para] < xs[de] ? estica : 0);

  return (
    <AbsoluteFill style={{ background: C.papel, fontFamily: FONTE }}>
      <AbsoluteFill>
        {/* os formatos, com a pílula violeta deslizando por baixo do texto */}
        <div style={{ position: "absolute", left: 0, top: 226, width: W, height: PILULA.altura }}>
          {formatos.map((f, i) => (
            <div key={f} style={{ position: "absolute", left: xs[i], top: 0, width: larguras[i], height: PILULA.altura, borderRadius: 9999, border: `2px solid ${C.linhaForte}`, background: C.superficie, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: PILULA.fonte, fontWeight: 500, color: C.apagado }}>
              {f}
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: ativoW + estica,
              height: PILULA.altura,
              borderRadius: 9999,
              background: C.violeta,
              translate: `${pilulaX}px 0`,
              boxShadow: "0 10px 26px rgba(118, 7, 232, 0.28)",
            }}
          />
          {/* O texto claro existe só DENTRO da pílula: o recorte acompanha a viagem. */}
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${W - (pilulaX + ativoW + estica)}px 0 ${pilulaX}px round 9999px)` }}>
            {formatos.map((f, i) => (
              <div key={f} style={{ position: "absolute", left: xs[i], top: 0, width: larguras[i], height: PILULA.altura, display: "flex", alignItems: "center", justifyContent: "center", fontSize: PILULA.fonte, fontWeight: 500, color: C.papel }}>
                {f}
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "absolute", left: (W - colunas * largura - (colunas - 1) * gap) / 2, top: 400, display: "grid", gridTemplateColumns: `repeat(${colunas}, ${largura}px)`, gap }}>
          {AREAS.map((area, i) => {
            const col = i % colunas;
            const lin = Math.floor(i / colunas);
            const onda = col + lin; // 0..4, em diagonal
            // Enche de 0,3 s em diante, uma diagonal a cada 0,5 s, pousando devagar.
            const enche = entrada(prog(t, 0.3 + onda * 0.5, 2.2));
            // Concluído: começa quando a barra está quase cheia e leva 0,35 s.
            const feito = vaiVolta(prog(t, 0.3 + onda * 0.5 + 1.25, 0.35));
            // Fim do laço: a barra sai pela direita e o concluído apaga, na mesma diagonal.
            const sai = vaiVolta(prog(t, 6.55 + onda * 0.11, 0.7));
            const apaga = vaiVolta(prog(t, 6.45 + onda * 0.11, 0.4));
            const v = feito * (1 - apaga); // 0..1: quanto o cartão está "concluído"
            const sobe = Math.sin(prog(t, 0.3 + onda * 0.5 + 1.25, 0.6) * Math.PI) * 5; // um respiro ao concluir
            return (
              <div
                key={area}
                style={{
                  position: "relative",
                  background: C.superficie,
                  padding: "34px 30px",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  translate: `0 ${-sobe}px`,
                  boxShadow: `0 ${6 + v * 10}px ${18 + v * 16}px rgba(19, 23, 35, ${0.05 + v * 0.03})`,
                }}
              >
                {/* a borda: a de repouso e, por cima, a violeta */}
                <div style={{ position: "absolute", inset: 0, border: `2px solid ${C.linha}`, boxSizing: "border-box" }} />
                <div style={{ position: "absolute", inset: 0, border: `2px solid ${C.violeta}`, boxSizing: "border-box", opacity: v }} />
                {/* Ícone de pessoa: cabeça e ombros; o violeta entra por cima. */}
                <svg width={64} height={64} viewBox="0 0 64 64" style={{ flex: "none" }}>
                  <circle cx={32} cy={32} r={31} fill={C.papel} stroke={C.linhaForte} strokeWidth={2} />
                  <circle cx={32} cy={25} r={9} fill={C.apagado} />
                  <path d="M15 51c2.5-9 9-13 17-13s14.5 4 17 13" fill={C.apagado} />
                  <g opacity={v}>
                    <circle cx={32} cy={32} r={31} fill={C.violeta} stroke={C.violeta} strokeWidth={2} />
                    <circle cx={32} cy={25} r={9} fill={C.papel} />
                    <path d="M15 51c2.5-9 9-13 17-13s14.5 4 17 13" fill={C.papel} />
                  </g>
                </svg>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 34, fontWeight: 500, color: C.tinta }}>{area}</span>
                    {/* o visto é desenhado, não aparece */}
                    <svg width={30} height={30} viewBox="0 0 24 24" style={{ flex: "none" }}>
                      <path d="M4.5 12.5l5 5L19.5 7" fill="none" stroke={C.violeta} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={22} strokeDashoffset={22 * (1 - v)} opacity={v > 0.02 ? 1 : 0} />
                    </svg>
                  </div>
                  {/* a barra: enche da esquerda e, no fim do laço, sai pela direita */}
                  <div style={{ marginTop: 14, height: 10, background: C.linha, overflow: "hidden" }}>
                    <div style={{ width: "100%", height: "100%", overflow: "hidden", translate: `${sai * 100}% 0` }}>
                      <div style={{ width: "100%", height: "100%", translate: `${-sai * 100}% 0` }}>
                        <div style={{ width: "100%", height: "100%", background: C.violeta, translate: `${-(1 - enche) * 100}% 0` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------- Spend Lab --- */

/** Da maturidade ao resultado: o marcador sobe a escada, um degrau por vez,
 *  e volta ao pé no fim do laço. */
export function FilmeSolucaoSpendLab() {
  const t = useT();
  const s = sol("spend-lab");
  // "Da maturidade ao resultado" → o último degrau é "Resultado".
  const degraus = [...s.scope, s.platform.split(" ").at(-1)!.replace(/^./, (c) => c.toUpperCase())];
  const n = degraus.length;
  const largura = 270;
  const altura = 150;
  const x0 = (W - n * largura) / 2;
  const base = 900;
  // Sobe um degrau a cada 1,5 s (0,5 → 6,5 s); de 6,8 a 7,8 s volta ao pé.
  const subida = Math.min(n - 1, Math.max(0, (t - 0.5) / 1.5));
  const nivel = Math.floor(subida) + entrada(subida - Math.floor(subida));
  const volta = entrada(prog(t, 6.8, 1.0));
  const pos = nivel * (1 - volta);
  const mx = x0 + largura / 2 + pos * largura;
  const my = base - (pos + 1) * altura - 60;
  const alcancado = (i: number) => pos >= i - 0.05;

  return (
    <AbsoluteFill style={{ background: C.papel, fontFamily: FONTE }}>
      {degraus.map((d, i) => (
        <div
          key={d}
          style={{
            position: "absolute",
            left: x0 + i * largura,
            top: base - (i + 1) * altura,
            width: largura - 14,
            height: (i + 1) * altura,
            background: alcancado(i) ? (i === n - 1 ? C.violeta : "rgba(118,7,232,0.14)") : C.superficie,
            border: `2px solid ${alcancado(i) ? C.violeta : C.linhaForte}`,
            boxSizing: "border-box",
            padding: "22px 20px",
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: "0.14em", color: i === n - 1 && alcancado(i) ? C.papel : C.apagado }}>{String(i + 1).padStart(2, "0")}</div>
          <div style={{ marginTop: 8, fontSize: 34, fontWeight: 500, letterSpacing: "-0.01em", color: i === n - 1 && alcancado(i) ? C.papel : C.tinta }}>{d}</div>
        </div>
      ))}
      {/* O marcador: um ponto que salta de degrau em degrau. */}
      <div style={{ position: "absolute", left: mx, top: my, translate: "-50% -50%", width: 46, height: 46, borderRadius: 9999, background: C.tinta, boxShadow: `0 0 0 10px rgba(118,7,232,0.18)` }} />
    </AbsoluteFill>
  );
}

export const DIMENSOES_SOLUCAO = { width: W, height: H };
