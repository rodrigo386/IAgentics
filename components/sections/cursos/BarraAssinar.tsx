"use client";

import { useEffect, useRef, useState } from "react";
import { cursos } from "@/lib/content";

/**
 * O botão de assinar que acompanha a rolagem na /cursos (2026-10-14, pedido
 * do Rodrigo: "o botão de assine tem que continuar aparecendo quando faço
 * scroll"). Aparece quando o botão da hero (#cta-hero) sai da tela e some
 * quando o formulário (#assinar) entra: com o formulário à vista, um segundo
 * botão para ele só disputaria atenção. No celular é uma barra no pé, na
 * largura toda; no desktop, um botão no canto.
 *
 * Escondido, sai da ordem de tabulação e da árvore de acessibilidade
 * (`inert`), porque um botão invisível alcançável pelo Tab é armadilha.
 * Sob reduced motion aparece e some sem deslizar.
 *
 * Solto no canto (a partir de `sm`), ele passa por cima da faixa violeta do
 * depoimento, que tem a cor dele: ali vira papel com letra tinta, como os
 * botões das outras faixas escuras. Na barra do celular o fundo é da barra, e a
 * cor não muda.
 */
export function BarraAssinar() {
  const [heroNaTela, setHeroNaTela] = useState(true);
  const [formNaTela, setFormNaTela] = useState(false);
  const [sobreVioleta, setSobreVioleta] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = document.getElementById("cta-hero");
    const form = document.getElementById("assinar");
    const observadores: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(([e]) => setHeroNaTela(e.isIntersecting));
      io.observe(hero);
      observadores.push(io);
    }
    if (form) {
      // Some um pouco antes do formulário encostar no pé da tela.
      const io = new IntersectionObserver(([e]) => setFormNaTela(e.isIntersecting), { rootMargin: "0px 0px -15% 0px" });
      io.observe(form);
      observadores.push(io);
    }
    return () => observadores.forEach((io) => io.disconnect());
  }, []);

  /* Observa só a linha do meio do botão: ele troca de cor quando a borda da
     faixa passa por ali. O `bottom` calculado ignora o deslize de entrada. Vale
     a última leitura: uma velha deixaria o botão claro sobre fundo claro. */
  useEffect(() => {
    const faixa = document.querySelector("[data-faixa-violeta]");
    const barra = raiz.current;
    if (!faixa || !barra) return;
    let io: IntersectionObserver | undefined;
    const medir = () => {
      io?.disconnect();
      const doPe = Math.round(parseFloat(getComputedStyle(barra).bottom) + barra.offsetHeight / 2);
      io = new IntersectionObserver((leituras) => setSobreVioleta(leituras[leituras.length - 1].isIntersecting), { rootMargin: `${doPe + 1 - window.innerHeight}px 0px ${-doPe}px 0px` });
      io.observe(faixa);
    };
    medir();
    window.addEventListener("resize", medir);
    return () => {
      io?.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, []);

  const visivel = !heroNaTela && !formNaTela;

  return (
    <div
      ref={raiz}
      id="barra-assinar"
      inert={!visivel}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none sm:inset-x-auto sm:right-6 sm:bottom-6 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0 sm:translate-y-4"
      }`}
    >
      <a
        href="#assinar"
        data-sobre-violeta={sobreVioleta ? "" : undefined}
        /* `canto`: o clique vale até as bordas da tela (na barra do celular, os três lados). */
        className="canto relative block rounded-control bg-accent px-7 py-3.5 text-center font-medium text-accent-on shadow-[0_12px_30px_-10px_rgba(118,7,232,0.55)] [--ate-baixo:max(0.75rem,env(safe-area-inset-bottom))] [--ate-direita:1.25rem] [--ate-esquerda:1.25rem] hover:bg-accent-hover sm:[--ate-baixo:1.5rem] sm:[--ate-direita:1.5rem] sm:[--ate-esquerda:0px] sm:data-[sobre-violeta]:bg-brand-paper sm:data-[sobre-violeta]:text-brand-ink sm:data-[sobre-violeta]:outline-brand-paper"
      >
        {cursos.assinatura.cta}
      </a>
    </div>
  );
}
