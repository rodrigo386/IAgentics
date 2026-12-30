"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, PaperPlaneRight, Play, Sparkle } from "@phosphor-icons/react";
import { heroPalco as heroPt } from "@/lib/content";
import { heroPalco as heroEn } from "@/lib/content-en";
import { TrocaIcone } from "@/components/ui/TrocaIcone";
import { useLingua } from "@/lib/lingua-cliente";
import { useDesliza } from "@/lib/movimento";

/**
 * O painel do hero da prévia (2026-12-15), no desenho da MIA dentro do Nexo
 * (pedido do Rodrigo: "similar ao da MIA ... para gerar familiaridade"): janela
 * clara com a pele `.nexo-demo`, chips de assunto como os "Como solicitante /
 * Como comprador" do produto, a pergunta digitada no campo, a fala de quem
 * pergunta em azul, o avatar roxo com a faísca e a resposta num balão branco
 * com texto, GRÁFICO e três pontos. Passa sozinho de aba em aba enquanto está
 * na tela; clicar num chip assume o controle. Botão de pausa (WCAG 2.2.2).
 *
 * O servidor desenha a primeira aba COMPLETA: sem JavaScript e sob reduced
 * motion é o que fica. A parte animada é `aria-hidden`; o leitor de tela
 * recebe pergunta, resposta, os números do gráfico e os pontos, inteiros.
 */
const TECLA_MS = 34;
const LENDO_MS = 900;
const BLOCO_MS = 420;
const SEGURA_MS = 5200;

type Fase = "digitando" | "lendo" | "pronto";
type Dado = { rotulo: string; curto?: string; valor: number; texto: string; destaque?: boolean };
type Grafico = { tipo: "colunas" | "barras" | "rosca" | "linha" | "pareto"; titulo: string; linha?: string; dados: Dado[] };

function blocos(abas: readonly { readonly itens: readonly string[] }[], i: number) {
  /* Texto, gráfico e os pontos, um de cada vez. */
  return 2 + abas[i].itens.length;
}

function GraficoMia({ g }: { g: Grafico }) {
  const maior = Math.max(...g.dados.map((d) => d.valor));
  if (g.tipo === "colunas") {
    return (
      <div className="flex h-[112px] items-end gap-2 sm:gap-3">
        {g.dados.map((d, i) => (
          <div key={d.rotulo} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className={`text-[10px] tabular-nums sm:text-[11px] ${d.destaque ? "font-semibold text-accent" : "text-fg-muted"}`}>{d.texto.replace("R$ ", "")}</span>
            <span
              className={`palco-cresce-y block w-full rounded-t-md ${d.destaque ? "bg-accent" : "bg-accent/25"}`}
              style={{ height: `${(d.valor / maior) * 64}%`, animationDelay: `${i * 70}ms` }}
            />
            <span className="text-[10px] text-fg-muted sm:text-[11px]">{d.rotulo}</span>
          </div>
        ))}
      </div>
    );
  }
  if (g.tipo === "pareto") {
    /* Curva ABC: colunas com a parte de cada faixa e a linha do acumulado, na
       mesma escala de 0 a 100%; a tracejada marca os 80%. */
    const n = g.dados.length;
    let soma = 0;
    const acumulado = g.dados.map((d) => (soma += d.valor));
    const pontos = acumulado.map((a, i) => [((i + 0.5) / n) * 100, 100 - a] as const);
    const caminho = pontos.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
    const corte = acumulado.findIndex((a) => a >= 80 - 1e-9);
    return (
      <div>
        <div className="relative h-[118px]">
          <div className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
            {g.dados.map((d, i) => (
              <span
                key={d.rotulo}
                className={`palco-cresce-y block flex-1 rounded-t-sm ${d.destaque ? "bg-accent" : "bg-accent/25"}`}
                style={{ height: `${Math.max(1.5, d.valor)}%`, animationDelay: `${i * 50}ms` }}
              />
            ))}
          </div>
          <span className="absolute inset-x-0 top-[20%] border-t border-dashed border-accent-text/60" />
          <span className="absolute right-0 top-[20%] -translate-y-full pb-0.5 text-[10px] font-semibold text-accent-text sm:text-[11px]">{g.linha}</span>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="palco-linha absolute inset-0 h-full w-full overflow-visible">
            <path d={caminho} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-accent-text" />
          </svg>
          {pontos.map(([x, y], i) => (
            <span
              key={i}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-text ${i === corte ? "h-2.5 w-2.5 bg-accent-text" : "h-1.5 w-1.5 bg-surface"}`}
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          ))}
        </div>
        <div className="mt-1 flex gap-1 sm:gap-1.5">
          {g.dados.map((d, i) => (
            <span key={d.rotulo} className={`flex-1 text-center text-[9px] tabular-nums sm:text-[10px] ${i === corte ? "font-semibold text-accent-text" : "text-fg-muted"} ${i % 2 === 0 && i !== corte ? "max-sm:invisible" : ""}`}>
              {d.curto}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (g.tipo === "linha") {
    /* Linha com área, para a série do relatório. Escala a partir de 85% do menor valor, para a variação aparecer. */
    const menor = Math.min(...g.dados.map((d) => d.valor)) * 0.85;
    const n = g.dados.length;
    const pontos = g.dados.map((d, i) => [((i + 0.5) / n) * 100, 90 - ((d.valor - menor) / (maior - menor)) * 70] as const);
    const caminho = pontos.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
    return (
      <div>
        <div className="relative h-[96px]">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="palco-linha absolute inset-0 h-full w-full overflow-visible">
            <path d={`${caminho} L${pontos[n - 1][0]},100 L${pontos[0][0]},100 Z`} className="fill-accent/10" />
            <path d={caminho} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-accent" />
          </svg>
          {g.dados.map((d, i) => (
            <span
              key={d.rotulo}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center`}
              style={{ left: `${pontos[i][0]}%`, top: `${pontos[i][1]}%` }}
            >
              <span className={`absolute bottom-2.5 whitespace-nowrap text-[10px] tabular-nums sm:text-[11px] ${d.destaque ? "font-semibold text-accent" : "text-fg-muted"}`}>
                <span className="sm:hidden">{d.valor}</span>
                <span className="hidden sm:inline">{d.texto.replace("R$ ", "")}</span>
              </span>
              <span className={`h-2 w-2 rounded-full border-2 border-accent ${d.destaque ? "bg-accent" : "bg-surface"}`} />
            </span>
          ))}
        </div>
        <div className="mt-1 flex">
          {g.dados.map((d) => (
            <span key={d.rotulo} className="flex-1 text-center text-[10px] text-fg-muted sm:text-[11px]">
              {d.rotulo}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (g.tipo === "barras") {
    return (
      <ul className="flex flex-col gap-2">
        {g.dados.map((d, i) => (
          <li key={d.rotulo} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-[12px] sm:text-[13px]">
            <span className={d.destaque ? "font-semibold text-fg" : "text-fg-muted"}>{d.rotulo}</span>
            <span className={`tabular-nums ${d.destaque ? "font-semibold text-accent" : "text-fg-muted"}`}>{d.texto}</span>
            <span className="col-span-2 h-2 rounded-full bg-bg">
              <span
                className={`palco-cresce-x block h-2 rounded-full ${d.destaque ? "bg-accent" : "bg-accent/30"}`}
                style={{ width: `${Math.max(2, (d.valor / maior) * 100)}%`, animationDelay: `${i * 90}ms` }}
              />
            </span>
          </li>
        ))}
      </ul>
    );
  }
  /* Rosca: a fatia em destaque sobre o anel inteiro (circunferência 100). */
  const total = g.dados.reduce((s, d) => s + d.valor, 0);
  const fatia = g.dados.find((d) => d.destaque) ?? g.dados[0];
  const parte = (fatia.valor / total) * 100;
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 42 42" className="h-[92px] w-[92px] shrink-0 -rotate-90">
        <circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="6" className="stroke-accent/20" />
        <circle
          cx="21"
          cy="21"
          r="15.915"
          fill="none"
          strokeWidth="6"
          strokeDasharray={`${parte} ${100 - parte}`}
          className="palco-rosca stroke-accent"
        />
      </svg>
      <ul className="flex flex-col gap-1.5 text-[12px] sm:text-[13px]">
        {g.dados.map((d) => (
          <li key={d.rotulo} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${d.destaque ? "bg-accent" : "bg-accent/20"}`} />
            <span className={d.destaque ? "font-semibold text-fg" : "text-fg-muted"}>{d.rotulo}</span>
            <span className={`tabular-nums ${d.destaque ? "font-semibold text-accent" : "text-fg-muted"}`}>{d.texto}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `estreito`: ao lado do texto, onde a conversa mais alta quebra em mais linhas. */
export function PainelNexo({ estreito = false }: { estreito?: boolean } = {}) {
  const p = (useLingua() === "en" ? heroEn : heroPt).painel;
  const [aba, setAba] = useState(0);
  const [fase, setFase] = useState<Fase>("pronto");
  const [letras, setLetras] = useState(p.abas[0].pergunta.length);
  const [visiveis, setVisiveis] = useState(blocos(p.abas, 0));
  const [rodizio, setRodizio] = useState(true);
  const [pausado, setPausado] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const [animar, setAnimar] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  /* Cada troca de aba (sozinha ou pelo clique) começa um ciclo novo; o 0 é o estado do servidor. */
  const [ciclo, setCiclo] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAnimar(true);
    const el = raiz.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setNaTela(e.isIntersecting), { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!animar || ciclo === 0) return;
    setFase("digitando");
    setLetras(0);
    setVisiveis(0);
  }, [ciclo, animar]);

  /* Primeira entrada na tela: toca a aba atual desde o começo. */
  const tocou = useRef(false);
  useEffect(() => {
    if (animar && naTela && !tocou.current) {
      tocou.current = true;
      setCiclo((c) => c + 1);
    }
  }, [animar, naTela]);

  /* O relógio: um passo por vez, parado fora da tela ou em pausa. */
  useEffect(() => {
    if (!animar || !naTela || pausado || ciclo === 0) return;
    const atual = p.abas[aba];
    let t: ReturnType<typeof setTimeout>;
    if (fase === "digitando") {
      if (letras < atual.pergunta.length) t = setTimeout(() => setLetras((n) => n + 1), TECLA_MS);
      else t = setTimeout(() => setFase("lendo"), 380);
    } else if (fase === "lendo") {
      t = setTimeout(() => {
        setFase("pronto");
        setVisiveis(1);
      }, LENDO_MS);
    } else if (visiveis < blocos(p.abas, aba)) {
      t = setTimeout(() => setVisiveis((n) => n + 1), BLOCO_MS);
    } else if (rodizio) {
      t = setTimeout(() => {
        setAba((a) => (a + 1) % p.abas.length);
        setCiclo((c) => c + 1);
      }, SEGURA_MS);
    }
    return () => clearTimeout(t);
  }, [animar, naTela, pausado, ciclo, fase, letras, visiveis, aba, rodizio, p.abas]);

  const faixa = useDesliza<HTMLDivElement>(aba);

  function completa(i: number) {
    setFase("pronto");
    setLetras(p.abas[i].pergunta.length);
    setVisiveis(blocos(p.abas, i));
  }

  function escolher(i: number) {
    setRodizio(false);
    setAba(i);
    if (animar && !pausado) setCiclo((c) => c + 1);
    else completa(i);
  }

  function alternarPausa() {
    if (pausado) {
      setPausado(false);
      return;
    }
    /* Em pausa, a aba fica completa: ninguém fica olhando meia frase. */
    setPausado(true);
    completa(aba);
  }

  function teclar(e: React.KeyboardEvent<HTMLButtonElement>, i: number) {
    const n = p.abas.length;
    const alvo = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : null;
    if (alvo === null) return;
    e.preventDefault();
    escolher(alvo);
    raiz.current?.querySelector<HTMLButtonElement>(`#aba-palco-${alvo}`)?.focus();
  }

  const atual = p.abas[aba];
  const grafico = atual.grafico as Grafico;
  /* Enquanto digita, a pergunta está no campo; depois de enviada, vira a fala azul. */
  const enviada = fase !== "digitando";
  const noCampo = enviada ? "" : atual.pergunta.slice(0, letras);

  return (
    <div ref={raiz} className="palco-painel relative w-full max-w-[760px] text-left">
      <div className={`nexo-demo overflow-hidden rounded-2xl shadow-[0_30px_80px_-24px_rgb(118_7_232/0.35)] ring-1 ring-[rgb(19_23_35/0.1)]`}>
        {/* Cabeçalho, como o da tela da MIA. */}
        <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-text text-white">
            <Sparkle size={18} weight="fill" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold leading-tight text-fg">{p.rotulo}</p>
            <p className="text-[12px] leading-snug text-fg-muted">{p.subrotulo}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 p-3 sm:p-5">
          {/* Altura da conversa = a da aba mais alta (medida em 390, 768 e 1440 px): trocar de aba não empurra a página. */}
          {/* Os assuntos, no desenho dos chips de papel do Nexo. */}
          <div ref={faixa} role="tablist" aria-label={p.rotulo} className="desliza esmaece-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5 [--destaque-recuo:-1px] sm:gap-2">
            {p.abas.map((a, i) => {
              const ativa = i === aba;
              return (
                <button
                  key={a.id}
                  id={`aba-palco-${i}`}
                  role="tab"
                  type="button"
                  data-aba=""
                  data-ativa={ativa ? "" : undefined}
                  aria-selected={ativa}
                  aria-controls="painel-palco"
                  tabIndex={ativa ? 0 : -1}
                  onClick={() => escolher(i)}
                  onKeyDown={(e) => teclar(e, i)}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[12.5px] font-medium sm:px-3.5 sm:text-[13px] ${
                    ativa ? "border-line bg-surface text-white" : "border-line bg-surface text-fg hover:border-line-strong"
                  }`}
                >
                  <span>{a.nome}</span>
                </button>
              );
            })}
          </div>

          <div id="painel-palco" role="tabpanel" aria-labelledby={`aba-palco-${aba}`}>
            {/* Leitor de tela: a aba inteira, sem a digitação. */}
            <div className="sr-only">
              <p>
                {p.voce}: {atual.pergunta}
              </p>
              <p>
                {p.nome}: {atual.resposta}
              </p>
              <p>{grafico.titulo}</p>
              <ul>
                {grafico.dados.map((d) => (
                  <li key={d.rotulo}>
                    {d.rotulo}: {d.texto}
                  </li>
                ))}
              </ul>
              <ul>
                {atual.itens.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div aria-hidden className={`flex min-h-[482px] flex-col gap-3 sm:min-h-[416px] ${estreito ? "lg:min-h-[460px] xl:min-h-[416px]" : "lg:min-h-[394px]"}`}>
              {/* Antes da pergunta ir, a saudação da MIA, como na tela inicial dela. */}
              {!enviada ? (
                <div className="flex max-w-[96%] items-start gap-2.5">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-text text-white">
                    <Sparkle size={14} weight="fill" />
                  </span>
                  <p className="rounded-xl border border-line bg-surface px-4 py-3 text-[13px] leading-relaxed text-fg sm:text-sm">{p.saudacao}</p>
                </div>
              ) : null}
              {enviada ? (
                <p className="palco-resposta max-w-[85%] self-end rounded-xl bg-accent px-4 py-2.5 text-[13px] text-white sm:text-sm">{atual.pergunta}</p>
              ) : null}

              {enviada ? (
                <div className="palco-resposta flex max-w-[96%] items-start gap-2.5">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-text text-white">
                    <Sparkle size={14} weight="fill" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-xl border border-line bg-surface px-4 py-3">
                    {fase === "lendo" ? (
                      <span className="flex items-center gap-2 text-[13px] text-fg-muted">
                        <span className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <span key={i} className="palco-esqueleto h-1.5 w-1.5 rounded-full bg-accent-text" style={{ animationDelay: `${i * 150}ms` }} />
                          ))}
                        </span>
                        {p.lendo}
                      </span>
                    ) : (
                      <>
                        {visiveis >= 1 ? <p className="palco-resposta text-[13px] leading-relaxed text-fg sm:text-sm">{atual.resposta}</p> : null}
                        {visiveis >= 2 ? (
                          <div className="palco-resposta rounded-lg border border-line px-3 py-2.5 sm:px-4">
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-fg-muted">{grafico.titulo}</p>
                            <GraficoMia g={grafico} />
                          </div>
                        ) : null}
                        {visiveis >= 3 ? (
                          <ul className="flex flex-col gap-1.5">
                            {atual.itens.map((item, i) =>
                              visiveis >= 3 + i ? (
                                <li key={item} className="palco-resposta flex items-start gap-2 text-[13px] leading-snug text-fg sm:text-sm">
                                  <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-text" />
                                  {item}
                                </li>
                              ) : null,
                            )}
                          </ul>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* O campo, como o do Nexo: a pergunta é digitada aqui antes de ir. */}
            <div aria-hidden className="mt-3 flex items-center gap-2 rounded-3xl border border-line bg-surface p-1.5">
              <p className={`min-h-[1.5em] min-w-0 flex-1 px-2.5 py-1.5 text-[13px] sm:text-sm ${noCampo ? "break-words" : "truncate"}`}>
                {noCampo ? (
                  <span className="text-fg">{noCampo}</span>
                ) : (
                  <span className="text-fg-subtle">{p.campo}</span>
                )}
                {fase === "digitando" ? <span className="palco-cursor ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[0.18em] bg-fg" /> : null}
              </p>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-text text-white">
                <PaperPlaneRight size={15} weight="fill" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {animar ? (
        <button
          type="button"
          onClick={alternarPausa}
          aria-label={pausado ? p.continuar : p.pausar}
          className={`absolute -bottom-11 right-0 flex h-8 w-8 items-center justify-center rounded-control border border-brand-ink/25 text-brand-ink hover:border-brand-ink`}
        >
          <TrocaIcone trocado={pausado} de={<Pause size={14} weight="fill" />} para={<Play size={14} weight="fill" />} />
        </button>
      ) : null}
    </div>
  );
}
