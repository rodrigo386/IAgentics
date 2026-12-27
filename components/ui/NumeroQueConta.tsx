"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Um percentual que conta de zero até o valor e uma barra que enche até ele,
 * uma vez, quando entra na tela. Usado em "O problema" da home (2026-11-30).
 *
 * Motion: o número é o argumento da seção, e a contagem faz o olho parar nele;
 * a barra dá o tamanho do número antes de a legenda ser lida. Toca uma vez e
 * para (nada de laço: a home já tem o grafo e o palco das soluções).
 *
 * O ESTADO SEM ANIMAÇÃO É O COMPLETO, e é ele que o servidor entrega: o texto
 * "57%" está no HTML e a barra nasce cheia. A contagem só é armada depois de
 * montar, e só quando o elemento ainda está FORA da tela (zerar um número que
 * a pessoa já está vendo seria um pisca). Sem JS, com movimento reduzido ou
 * já visível ao carregar, fica o estado completo.
 */
const DURACAO = 1400;
/** Desacelera no fim: os últimos pontos demoram, que é onde o número se lê. */
const curva = (t: number) => 1 - Math.pow(1 - t, 3);

export function NumeroQueConta({ valor, sufixo = "%", className = "" }: { valor: number; sufixo?: string; className?: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [mostrado, setMostrado] = useState(valor);

  useEffect(() => {
    const el = caixa.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { top, bottom } = el.getBoundingClientRect();
    if (top < window.innerHeight && bottom > 0) return; // já à vista: fica como está

    let quadro = 0;
    setMostrado(0);
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        const inicio = performance.now();
        const passo = (agora: number) => {
          const t = Math.min(1, (agora - inicio) / DURACAO);
          setMostrado(Math.round(valor * curva(t)));
          if (t < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      },
      { threshold: 0.4 },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, [valor]);

  return (
    <div ref={caixa}>
      {/* O valor final é TEXTO de verdade (sr-only): é o que o leitor de tela
          lê e o que sobra no markdown servido a agentes, que descarta
          aria-hidden. O que conta na tela é decoração por cima dele. */}
      <p className={className}>
        <span className="sr-only">
          {valor}
          {sufixo}
        </span>
        <span aria-hidden="true" data-contagem className="tabular-nums">
          {mostrado}
          {sufixo}
        </span>
      </p>
      <div aria-hidden="true" className="mt-6 h-1 w-full bg-line">
        <div className="h-full bg-accent" style={{ width: `${mostrado}%` }} />
      </div>
    </div>
  );
}
