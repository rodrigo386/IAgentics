"use client";

import { useEffect, useId, useRef, useState } from "react";
import { interacao as pt } from "@/lib/content";
import { interacao as en } from "@/lib/content-en/ui";
import { useLingua } from "@/lib/lingua-cliente";

export type Oferta = { texto: string; voltar: () => void; focar: boolean; vez: number };

/**
 * Desfazer no lugar de "Tem certeza?" (regra 3): a ação acontece na hora e a
 * volta fica à mão, ao lado de onde ela aconteceu. A oferta não tem relógio
 * (quem lê devagar também desfaz): sai quando a pessoa segue em frente, e é
 * quem chama que decide isso com `retirar`.
 */
export function useDesfazer() {
  const [oferta, setOferta] = useState<Oferta | null>(null);
  const vezes = useRef(0);
  return {
    oferta,
    retirar: () => setOferta(null),
    /** `focar`: o botão clicado sumiu com a ação; o foco do teclado passa para o "Desfazer". */
    oferecer: (texto: string, voltar: () => void, focar = false) => setOferta({ texto, voltar, focar, vez: ++vezes.current }),
  };
}

export function Desfazer({ oferta, retirar, className = "text-sm" }: { oferta: Oferta | null; retirar: () => void; className?: string }) {
  const t = useLingua() === "en" ? en : pt;
  const id = useId();
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (oferta?.focar) botao.current?.focus({ preventScroll: true });
  }, [oferta]);
  if (!oferta) return null;
  return (
    <p key={oferta.vez} role="status" className={`em-ordem flex flex-wrap items-baseline gap-x-3 gap-y-1 text-fg-muted ${className}`}>
      <span id={id}>{oferta.texto}</span>
      <button
        ref={botao}
        type="button"
        aria-describedby={id}
        onClick={() => {
          retirar();
          oferta.voltar();
        }}
        className="font-medium text-fg underline underline-offset-4 hover:text-accent-text"
      >
        {t.desfazer}
      </button>
    </p>
  );
}
