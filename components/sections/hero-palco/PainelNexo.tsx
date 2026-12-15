"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ChartBar,
  ClipboardText,
  Laptop,
  Pause,
  Play,
  Scales,
  X,
  type Icon,
} from "@phosphor-icons/react";
import { heroPalco } from "@/lib/content";

/**
 * O painel do hero da prévia (2026-12-15), no molde da busca da exa.ai: abas
 * por assunto, a pergunta sendo digitada, um instante "lendo o pedido" com as
 * linhas em esqueleto e as respostas chegando uma a uma. Passa sozinho de aba
 * em aba enquanto está na tela; clicar numa aba assume o controle (o rodízio
 * para). Há botão de pausa (WCAG 2.2.2: conteúdo que se move sozinho).
 *
 * O servidor desenha o estado COMPLETO da primeira aba (pergunta e respostas):
 * sem JavaScript e sob reduced motion é o que fica. A parte animada é
 * `aria-hidden`; o leitor de tela recebe a pergunta e as respostas da aba
 * atual em texto, inteiras.
 */
const ICONES: Record<string, Icon> = {
  requisicao: ClipboardText,
  cotacao: Scales,
  gastos: ChartBar,
  ativos: Laptop,
};

const TECLA_MS = 34;
const LENDO_MS = 750;
const RESPOSTA_MS = 130;
const SEGURA_MS = 4200;

type Fase = "digitando" | "lendo" | "pronto";

export function PainelNexo() {
  const p = heroPalco.painel;
  const [aba, setAba] = useState(0);
  const [fase, setFase] = useState<Fase>("pronto");
  const [letras, setLetras] = useState(p.abas[0].pergunta.length);
  const [visiveis, setVisiveis] = useState(p.abas[0].respostas.length);
  const [rodizio, setRodizio] = useState(true);
  const [pausado, setPausado] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const [animar, setAnimar] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  /** Começar a animação só uma vez por aba escolhida (o servidor já mostrou a 1ª pronta). */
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

  /* Reinicia a sequência da aba atual quando o ciclo muda. */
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
      else t = setTimeout(() => setFase("lendo"), 260);
    } else if (fase === "lendo") {
      t = setTimeout(() => setFase("pronto"), LENDO_MS);
    } else if (visiveis < atual.respostas.length) {
      t = setTimeout(() => setVisiveis((n) => n + 1), RESPOSTA_MS);
    } else if (rodizio) {
      t = setTimeout(() => {
        setAba((a) => (a + 1) % p.abas.length);
        setCiclo((c) => c + 1);
      }, SEGURA_MS);
    }
    return () => clearTimeout(t);
  }, [animar, naTela, pausado, ciclo, fase, letras, visiveis, aba, rodizio, p.abas]);

  function escolher(i: number) {
    setRodizio(false);
    setAba(i);
    if (animar && !pausado) setCiclo((c) => c + 1);
    else {
      setFase("pronto");
      setLetras(p.abas[i].pergunta.length);
      setVisiveis(p.abas[i].respostas.length);
    }
  }

  function alternarPausa() {
    if (pausado) {
      setPausado(false);
      return;
    }
    /* Em pausa, a aba fica completa: ninguém fica olhando meia frase. */
    setPausado(true);
    setFase("pronto");
    setLetras(p.abas[aba].pergunta.length);
    setVisiveis(p.abas[aba].respostas.length);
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
  const digitada = atual.pergunta.slice(0, letras);

  return (
    <div ref={raiz} className="palco-painel relative w-full max-w-[760px] text-left">
      <div role="tablist" aria-label={p.rotulo} className="flex overflow-x-auto bg-[rgb(248_248_248/0.12)]">
        {p.abas.map((a, i) => {
          const Icone = ICONES[a.id];
          const ativa = i === aba;
          return (
            <button
              key={a.id}
              id={`aba-palco-${i}`}
              role="tab"
              type="button"
              aria-selected={ativa}
              aria-controls="painel-palco"
              tabIndex={ativa ? 0 : -1}
              onClick={() => escolher(i)}
              onKeyDown={(e) => teclar(e, i)}
              className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-1.5 py-2.5 text-[12.5px] sm:px-3 sm:text-[13px] transition-colors duration-200 ${
                ativa ? "bg-brand-paper text-brand-ink" : "text-brand-paper/85 hover:bg-[rgb(248_248_248/0.08)] hover:text-brand-paper"
              }`}
            >
              <Icone size={15} weight="regular" aria-hidden className="hidden sm:block" />
              {a.nome}
            </button>
          );
        })}
      </div>

      <div id="painel-palco" role="tabpanel" aria-labelledby={`aba-palco-${aba}`} className="bg-brand-paper text-brand-ink shadow-[0_30px_80px_-20px_rgb(19_23_35/0.55)]">
        {/* Leitor de tela: a aba inteira, sem a digitação. */}
        <div className="sr-only">
          <p>{atual.pergunta}</p>
          <ul>
            {atual.respostas.map((r) => (
              <li key={r.texto}>
                {r.rotulo}: {r.texto}
              </li>
            ))}
          </ul>
        </div>

        <div aria-hidden>
          <div className="flex items-center gap-3 px-4 pt-4 sm:px-5">
            <p className="min-h-[1.6em] flex-1 text-[15px] leading-snug sm:text-base">
              {digitada}
              {fase === "digitando" ? <span className="palco-cursor ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[0.18em] bg-brand-ink" /> : null}
            </p>
            <span className="hidden h-8 w-8 shrink-0 items-center justify-center text-brand-ink/55 sm:flex">
              <X size={15} />
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-brand-violet text-brand-paper">
              <ArrowUp size={16} weight="bold" />
            </span>
          </div>
          <p className="px-4 pb-3 pt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-ink/50 sm:px-5">{p.subrotulo}</p>

          <div className="flex items-center justify-between border-y border-brand-ink/10 px-4 py-2 sm:px-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-ink/60">{atual.nome}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-violet">
              {fase === "pronto" ? p.respostas(atual.respostas.length) : fase === "lendo" ? `${p.lendo}...` : " "}
            </span>
          </div>

          <ul className="min-h-[188px] px-4 py-2 sm:px-5">
            {atual.respostas.map((r, i) => {
              const mostra = fase === "pronto" && i < visiveis;
              return (
                <li key={r.texto} className="flex min-h-[34px] items-center gap-3 py-1.5 sm:py-0 border-b border-brand-ink/[0.06] last:border-b-0">
                  {mostra ? (
                    <>
                      <span className="palco-resposta h-1.5 w-1.5 shrink-0 bg-brand-violet" />
                      <span className="palco-resposta min-w-0 flex-1 text-[13px] leading-snug sm:truncate sm:text-sm">{r.texto}</span>
                      <span className="palco-resposta hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-ink/50 sm:block">{r.rotulo}</span>
                    </>
                  ) : (
                    <>
                      <span className={`h-1.5 w-1.5 shrink-0 bg-brand-ink/10 ${fase === "lendo" ? "palco-esqueleto" : ""}`} />
                      <span className={`h-2.5 flex-1 bg-brand-ink/[0.07] ${fase === "lendo" ? "palco-esqueleto" : ""}`} style={{ maxWidth: `${70 - i * 6}%` }} />
                      <span className={`hidden h-2.5 w-16 bg-brand-ink/[0.07] sm:block ${fase === "lendo" ? "palco-esqueleto" : ""}`} />
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {animar ? (
        <button
          type="button"
          onClick={alternarPausa}
          aria-label={pausado ? p.continuar : p.pausar}
          className="absolute -bottom-11 right-0 flex h-8 w-8 items-center justify-center rounded-control border border-brand-paper/35 text-brand-paper transition-colors hover:border-brand-paper"
        >
          {pausado ? <Play size={14} weight="fill" /> : <Pause size={14} weight="fill" />}
        </button>
      ) : null}
    </div>
  );
}
