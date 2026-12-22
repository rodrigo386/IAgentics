import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ClientesRow } from "@/components/ui/ClientesRow";
import { linguaAtual, textos } from "@/lib/textos";
import { PainelNexo } from "./PainelNexo";

/**
 * Hero da home no molde da exa.ai (prévia em 2026-12-15; a versão de fundo
 * branco foi aprovada e promovida em 2026-12-16, nos dois idiomas).
 *
 * Fundo branco nos dois temas. Atrás, uma sala em perspectiva desenhada em CSS
 * (chão e duas paredes com grade fina em violeta claro, `.palco-branco`) por
 * onde documentos de Compras deslizam; tudo `aria-hidden`, parado sob reduced
 * motion. PRIMEIRO o painel da MIA (`PainelNexo`), depois a manchete, o texto
 * e os dois botões (ordem pedida pelo Rodrigo na promoção: "aparecer primeiro
 * a animação e depois o texto"). No CELULAR é o contrário desde 2026-12-22 (a
 * pedido dele): manchete e botões primeiro, para a demo aparecer sem rolar; a
 * troca é só visual (`max-sm:order-*`). Os clientes fecham a seção. A faixa de
 * parcerias saiu do hero com esta versão.
 *
 * Da exa ficaram a estrutura e o movimento. A serifa da manchete não veio: o
 * DESIGN.md não tem serifa (Manrope em tudo).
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

export function HeroPalco() {
  const { cta, clientes, hero, heroPalco } = textos();
  const nomes = heroPalco.documentos;
  /* O inglês é mais largo e a manchete não quebra linha: desce um degrau. */
  const tamanho =
    linguaAtual() === "en"
      ? "text-[min(5.1vw,1.7rem)] sm:text-[min(4.6vw,2.45rem)] lg:text-[3.1rem]"
      : "text-[min(5.9vw,1.9rem)] sm:text-[min(5.2vw,2.8rem)] lg:text-[3.6rem]";
  return (
    <section id="topo" className="palco palco-branco relative isolate overflow-hidden bg-white text-brand-ink">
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

      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[1400px] flex-col items-center px-5 pb-14 pt-24 text-center sm:px-8 sm:pt-28">
        <div className="hero-fade flex w-full justify-center max-sm:order-1 max-sm:mt-12" style={{ animationDelay: "60ms" }}>
          <PainelNexo />
        </div>

        <h1 className="mt-14 font-medium max-sm:mt-4 tracking-[-0.03em]">
          {hero.headline.map((linha, i) => (
            <Fragment key={linha}>
              {/* A folga embaixo fica na linha, e não na máscara: em `em`, ela precisa
                  acompanhar o tamanho da letra, senão a máscara corta a perna do "g" e do "p". */}
              <span className="block overflow-hidden">
                <span
                  className={`hero-line block whitespace-nowrap pb-[0.08em] leading-[1.1] ${tamanho}`}
                  style={{ animationDelay: `${260 + i * 80}ms` }}
                >
                  {linha}
                </span>
              </span>
              {/* O espaço entre as linhas é texto: sem ele, o leitor de tela e o buscador juntariam as palavras. */}
              {i < hero.headline.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>

        <p className="hero-slide mt-6 max-w-[62ch] text-[15px] leading-relaxed text-brand-ink/75 sm:text-base" style={{ animationDelay: "380ms" }}>
          {hero.subtext}
        </p>

        <div className="hero-fade mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: "460ms" }}>
          {/* A demo é o botão principal desde 2026-12-22 (pedido do Rodrigo), depois de abrir sem cadastro. */}
          <Link
            href="/nexo/demo"
            className="group inline-flex items-center gap-2 rounded-control bg-brand-violet px-4 py-3 text-[15px] font-medium sm:px-6 sm:text-base text-brand-paper transition-[background-color,transform] duration-200 hover:bg-brand-indigo active:scale-[0.98]"
          >
            <span className="whitespace-nowrap">{heroPalco.ctaDemo}</span>
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <a
            href="#contato"
            className="inline-flex items-center rounded-control border border-brand-ink/25 px-6 py-3 font-medium text-brand-ink transition-colors duration-200 hover:border-brand-ink active:scale-[0.98]"
          >
            <span className="whitespace-nowrap">{cta.contact}</span>
          </a>
        </div>

        <div className="mt-16 w-full max-w-[900px] max-sm:order-2">
          <p className="hero-fade mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-brand-ink/60" style={{ animationDelay: "540ms" }}>
            {clientes.label}
          </p>
          <ClientesRow />
        </div>
      </div>
    </section>
  );
}
