"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Sun, Moon } from "@phosphor-icons/react";
import { TrocaIcone } from "@/components/ui/TrocaIcone";
import { ui as uiPt } from "@/lib/content";
import { ui as uiEn } from "@/lib/content-en/ui";
import { useLingua } from "@/lib/lingua-cliente";
import { CURVA, menosMovimento } from "@/lib/movimento";

/**
 * The page locks to ONE theme at a time. The default follows the system preference
 * (resolved before paint by the inline script in layout.tsx); this control lets the
 * user override it and remembers the choice.
 *
 * O tema novo se espalha em círculo a partir do botão (2026-12-27): o navegador
 * fotografa a tela, troca o tema e abre a versão nova por cima. Sem o recurso,
 * ou com menos movimento pedido, a troca é na hora.
 */
export function ThemeToggle() {
  const ui = useLingua() === "en" ? uiEn : uiPt;
  const [dark, setDark] = useState<boolean | null>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const vez = useRef(0);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const raiz = document.documentElement;
    const next = !raiz.classList.contains("dark");
    const aplicar = () => {
      raiz.classList.toggle("dark", next);
      flushSync(() => setDark(next));
    };
    try {
      localStorage.setItem("iagentics-theme", next ? "dark" : "light");
    } catch {
      // Storage can be unavailable in private modes; the toggle still works for the session.
    }

    const area = botao.current?.getBoundingClientRect();
    if (!area || !document.startViewTransition || menosMovimento()) return aplicar();
    const [x, y] = [area.left + area.width / 2, area.top + area.height / 2];
    const raio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const esta = ++vez.current;
    raiz.dataset.transicao = "tema";
    const transicao = document.startViewTransition(aplicar);
    transicao.ready
      .then(() =>
        raiz.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
          { duration: 560, easing: CURVA, pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {}); // Transição pulada (aba escondida, clique duplo): o tema já trocou.
    transicao.finished.finally(() => {
      if (esta === vez.current) delete raiz.dataset.transicao;
    });
  }

  return (
    <button
      ref={botao}
      type="button"
      onClick={toggle}
      aria-label={dark ? ui.temaClaro : ui.temaEscuro}
      className="grid size-10 shrink-0 place-items-center rounded-control border border-line text-fg-muted hover:border-line-strong hover:text-fg"
    >
      {/* Renders nothing until the client knows the theme, which avoids a hydration mismatch. */}
      {dark === null ? null : <TrocaIcone trocado={dark} de={<Moon size={18} weight="regular" />} para={<Sun size={18} weight="regular" />} />}
    </button>
  );
}
