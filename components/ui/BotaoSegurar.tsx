"use client";

import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { interacao as t } from "@/lib/content";

/** O mesmo tempo do enchimento em app/interacao.css (`.segurar`). */
const ESPERA_MS = 2000;
/** Quanto o dedo pode escorregar para fora sem cancelar. */
const FOLGA_PX = 12;

/**
 * Para o que não tem volta (regra 3): segurar o botão por 2 segundos no lugar
 * de "Tem certeza?". Solto antes, nada acontece e o enchimento esvazia. Vale
 * para mouse, toque e teclado (Espaço ou Enter segurados). Leitor de tela não
 * segura: para ele o acionamento começa a contagem e um segundo a cancela.
 *
 * Nada na tela muda de lugar enquanto a pessoa segura. A instrução só aparece
 * depois de um toque curto: surgindo durante o aperto, ela empurrava o botão
 * para fora do cursor e cancelava a contagem.
 *
 * Dentro de um formulário, completar a espera envia o formulário, e o texto ao
 * lado diz que o servidor está trabalhando.
 */
export function BotaoSegurar({ children, className = "", aoConfirmar, disabled }: { children: ReactNode; className?: string; aoConfirmar?: () => void; disabled?: boolean }) {
  const ajuda = useId();
  const botao = useRef<HTMLButtonElement>(null);
  const relogio = useRef<number | null>(null);
  const [segurando, setSegurando] = useState(false);
  const [dica, setDica] = useState(false);
  const { pending } = useFormStatus();

  const parar = () => {
    if (relogio.current === null) return;
    window.clearTimeout(relogio.current);
    relogio.current = null;
    setSegurando(false);
    setDica(true);
  };
  const saiu = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left - FOLGA_PX || e.clientX > r.right + FOLGA_PX || e.clientY < r.top - FOLGA_PX || e.clientY > r.bottom + FOLGA_PX) parar();
  };
  const comecar = () => {
    if (relogio.current !== null || disabled || pending) return;
    setSegurando(true);
    relogio.current = window.setTimeout(() => {
      relogio.current = null;
      setSegurando(false);
      setDica(false);
      if (aoConfirmar) aoConfirmar();
      else botao.current?.form?.requestSubmit();
    }, ESPERA_MS);
  };
  useEffect(() => () => void (relogio.current !== null && window.clearTimeout(relogio.current)), []);

  return (
    // `relative`: numa tabela que rola de lado, o texto escondido alargava a página no celular.
    <span className="relative inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        ref={botao}
        type="button"
        disabled={disabled}
        // Enviando, não usa `disabled`: o navegador tiraria o foco, e quem está no
        // teclado perderia o botão na hora de tentar de novo.
        aria-disabled={pending || undefined}
        aria-describedby={ajuda}
        data-segurando={segurando ? "" : undefined}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          // Com a captura, soltar fora do botão também chega aqui.
          e.currentTarget.setPointerCapture(e.pointerId);
          comecar();
        }}
        onPointerMove={saiu}
        onPointerUp={parar}
        onPointerCancel={parar}
        onBlur={parar}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          e.preventDefault();
          if (!e.repeat) comecar();
        }}
        onKeyUp={(e) => {
          if (e.key !== " " && e.key !== "Enter") return;
          // O Firefox gera um clique ao soltar o Espaço, e ele começaria outra contagem.
          e.preventDefault();
          parar();
        }}
        onClick={(e) => e.detail === 0 && (segurando ? parar() : comecar())}
        className={`segurar ${className}`}
      >
        {children}
      </button>
      {/* A instrução é sempre a descrição do botão; na tela, só depois de um toque curto. */}
      <span id={ajuda} role="status" className={dica || pending ? "text-xs text-fg-muted" : "sr-only"}>
        {pending ? t.salvando : t.segurar}
        {segurando ? <span className="sr-only">. {t.segurando}</span> : null}
      </span>
    </span>
  );
}
