"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { Reveal } from "@/components/ui/Reveal";
import { solutions as solutionsPt } from "@/lib/content";
import { solutions as solutionsEn } from "@/lib/content-en/geral";
import { useLingua } from "@/lib/lingua-cliente";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";

/**
 * As soluções em DOIS CARTÕES LADO A LADO (2026-12-02, opção 1 de três,
 * escolha do Rodrigo: "a parte de modelos de negócio não está boa").
 *
 * Substituiu o "palco fixo" de 2026-10-07 (nomes à esquerda, um palco preso à
 * direita trocando de filme com a rolagem). O palco foi desenhado para três
 * soluções; com duas, depois do arquivamento do Spend Lab, a seção ocupava
 * 1.313 px no desktop, boa parte vazia, e os caminhos de ação eram duas
 * linhas de texto sublinhado no pé.
 *
 * Agora cada solução é um cartão: o filme em cima (os mesmos loops mudos de
 * 8 s de remotion/home-solucoes), nome, promessa, etiquetas e DOIS botões
 * próprios, o da página e o do caminho curto (Nexo Demo; assinatura).
 *
 * Decisões:
 *  - Cada filme só toca com o próprio cartão na tela, e para quando sai.
 *  - Reduced motion: nada toca sozinho; fica a capa.
 *  - O filme é decorativo (aria-hidden): o que ele mostra está escrito no
 *    cartão.
 *  - O filme é 4:3 e o quadro é 16:10, com o filme INTEIRO dentro
 *    (`object-contain`): cortar para preencher comia os rótulos de cima e de
 *    baixo do grafo do Nexo. As laterais que sobram são do mesmo papel do
 *    filme, então não se vê a emenda.
 */
const EXTRA = {
  nexo: { href: ROTA_NEXO_DEMO, chave: "demoNexo" },
  academy: { href: "/cursos", chave: "assinaturaAcademy" },
} as const;

export function Solutions() {
  const lingua = useLingua();
  const solutions = lingua === "en" ? solutionsEn : solutionsPt;
  const filmes = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) void v.play().catch(() => {});
          else v.pause();
        }
      },
      { threshold: 0.4 },
    );
    for (const v of filmes.current) if (v) io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    /* Sem padding no topo: o respiro entre o último fio do Problema e o eyebrow
       daqui é o fundo do Problema (64px, o ritmo fio → 64 → eyebrow da casa). */
    <section id="solucoes" className="pb-24 sm:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent-text">
            {solutions.eyebrow}
          </p>
          <h2 className="mt-5 text-3xl font-medium tracking-[-0.02em] text-fg sm:text-4xl lg:text-5xl">
            {solutions.headline}
          </h2>
        </Reveal>

        <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {solutions.items.map((item, i) => {
            const extra = EXTRA[item.id as keyof typeof EXTRA];
            return (
              <li key={item.id} className="flex flex-col border border-line-strong">
                <div
                  aria-hidden="true"
                  className="relative aspect-[16/10] overflow-hidden border-b border-line bg-brand-paper"
                >
                  <video
                    ref={(el) => {
                      filmes.current[i] = el;
                    }}
                    src={item.filme}
                    poster={item.capa}
                    muted
                    loop
                    playsInline
                    preload="none"
                    tabIndex={-1}
                    className="absolute inset-0 size-full object-contain"
                  />
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <h3 className="text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">
                    {item.name}
                  </h3>
                  <p className="mt-3 text-lg text-fg sm:text-xl">{item.promise}</p>
                  <p className="mt-1 text-sm text-fg-muted">{item.platform}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.scope.map((s) => (
                      <li
                        key={s}
                        className="border border-line-strong px-2.5 py-1 font-mono text-[11px] text-fg-muted"
                      >
                        {s}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 rounded-control bg-accent px-6 py-3 font-medium text-accent-on transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98]"
                    >
                      <span className="whitespace-nowrap">{item.cta}</span>
                      <ArrowRight
                        size={17}
                        weight="regular"
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </Link>
                    <Link
                      href={extra.href}
                      className="inline-flex items-center rounded-control border border-line-strong px-6 py-3 font-medium text-fg transition-colors duration-200 hover:border-fg active:scale-[0.98]"
                    >
                      {solutions[extra.chave].cta}
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
