import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ClientesRow } from "@/components/ui/ClientesRow";
import { cta, clientes, hero, heroPalco } from "@/lib/content";
import { PainelNexo } from "./PainelNexo";

/**
 * PRÉVIA do hero da home no molde da exa.ai (2026-12-15, /preview/hero).
 *
 * Fundo violeta de ponta a ponta nos dois temas (texto paper sobre #7607E8 dá
 * 6,73:1). Atrás, uma sala em perspectiva desenhada em CSS (chão e duas
 * paredes com grade fina) por onde documentos de Compras deslizam; tudo
 * `aria-hidden`, parado sob reduced motion. No centro, manchete, texto e os
 * dois botões; embaixo, o painel em que a pergunta ao Nexo é digitada e as
 * respostas chegam (`PainelNexo`). Os clientes fecham a primeira tela, nas
 * placas claras de sempre. A faixa de parcerias saiu do hero nesta prévia.
 *
 * Da exa ficaram a estrutura e o movimento. A serifa da manchete não veio: o
 * DESIGN.md não tem serifa (Space Grotesk em tudo).
 */

/* Onde cada documento mora (parede ou chão), a faixa em que corre e o tempo. */
const DOCUMENTOS = [
  { plano: "esq", topo: 18, dur: 26, atraso: -2 },
  { plano: "esq", topo: 46, dur: 31, atraso: -15 },
  { plano: "esq", topo: 64, dur: 23, atraso: -9 },
  { plano: "esq", topo: 30, dur: 35, atraso: -24 },
  { plano: "dir", topo: 22, dur: 29, atraso: -6 },
  { plano: "dir", topo: 52, dur: 24, atraso: -18 },
  { plano: "dir", topo: 70, dur: 33, atraso: -3 },
  { plano: "dir", topo: 38, dur: 27, atraso: -21 },
  { plano: "chao", topo: 30, dur: 30, atraso: -11 },
  { plano: "chao", topo: 55, dur: 25, atraso: -4 },
  { plano: "chao", topo: 72, dur: 34, atraso: -27 },
  { plano: "chao", topo: 42, dur: 28, atraso: -16 },
] as const;

export function HeroPalco({ fundo = "violeta" }: { fundo?: "violeta" | "branco" }) {
  const nomes = heroPalco.documentos;
  /* Versão de fundo branco (2026-12-15, /preview/hero/branco): branco nos dois temas, texto em tinta, botão cheio em violeta. */
  const branco = fundo === "branco";
  return (
    <section id="topo" className={`palco relative isolate overflow-hidden ${branco ? "palco-branco bg-white text-brand-ink" : "bg-brand-violet text-brand-paper"}`}>
      {/* A sala. */}
      <div aria-hidden className="palco-sala pointer-events-none absolute inset-0 -z-10">
        <div className="palco-caixa">
          {(["esq", "dir", "chao"] as const).map((plano) => (
            <div key={plano} className={`palco-plano palco-${plano}`}>
              {DOCUMENTOS.map((d, i) =>
                d.plano === plano ? (
                  <span
                    key={i}
                    className="palco-doc"
                    style={{ [plano === "chao" ? "left" : "top"]: `${d.topo}%`, animationDuration: `${d.dur}s`, animationDelay: `${d.atraso}s` }}
                  >
                    <span className="palco-doc-nome">{nomes[i % nomes.length]}</span>
                    <span className="palco-doc-linha" />
                    <span className="palco-doc-linha w-2/3" />
                  </span>
                ) : null,
              )}
            </div>
          ))}
        </div>
        <div className="palco-nevoa absolute inset-0" />
      </div>

      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[1400px] flex-col items-center px-5 pb-14 pt-32 text-center sm:px-8 sm:pt-36">
        <h1 className="font-medium tracking-[-0.03em]">
          {hero.headline.map((linha, i) => (
            <Fragment key={linha}>
              <span className="block overflow-hidden pb-[0.08em]">
                <span
                  className="hero-line block whitespace-nowrap text-[min(5.9vw,1.9rem)] leading-[1.1] sm:text-[min(5.2vw,2.8rem)] lg:text-[3.6rem]"
                  style={{ animationDelay: `${60 + i * 80}ms` }}
                >
                  {linha}
                </span>
              </span>
              {i < hero.headline.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>

        <p className={`hero-slide mt-6 max-w-[62ch] text-[15px] leading-relaxed sm:text-base ${branco ? "text-brand-ink/75" : "text-brand-paper/85"}`}>{hero.subtext}</p>

        <div className="hero-fade mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "300ms" }}>
          <a
            href="#contato"
            className={`group inline-flex items-center gap-2 rounded-control px-6 py-3 font-medium transition-[background-color,transform] duration-200 active:scale-[0.98] ${branco ? "bg-brand-violet text-brand-paper hover:bg-brand-indigo" : "bg-brand-paper text-brand-ink hover:bg-white"}`}
          >
            <span className="whitespace-nowrap">{cta.contact}</span>
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>
          <Link
            href="/nexo/demo"
            className={`inline-flex items-center rounded-control border px-6 py-3 font-medium transition-colors duration-200 active:scale-[0.98] ${branco ? "border-brand-ink/25 text-brand-ink hover:border-brand-ink" : "border-brand-paper/45 text-brand-paper hover:border-brand-paper"}`}
          >
            <span className="whitespace-nowrap">{heroPalco.ctaDemo}</span>
          </Link>
        </div>

        <div className="hero-fade mt-12 flex w-full justify-center" style={{ animationDelay: "420ms" }}>
          <PainelNexo fundo={fundo} />
        </div>

        <div className="mt-20 w-full max-w-[900px]">
          <p className={`hero-fade mb-3 font-mono text-[11px] uppercase tracking-[0.2em] ${branco ? "text-brand-ink/60" : "text-brand-paper/75"}`} style={{ animationDelay: "500ms" }}>
            {clientes.label}
          </p>
          <ClientesRow />
        </div>
      </div>
    </section>
  );
}
