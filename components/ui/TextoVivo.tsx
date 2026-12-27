"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CURVA, menosMovimento } from "@/lib/movimento";

/**
 * O texto de um botão que troca no lugar: o novo sobe, o anterior sai por cima
 * e a largura acompanha, sem pulo. O anterior é desenhado pelo CSS, para o
 * leitor de tela não ouvir os dois. `inicio` e `fim` são ícones ao lado.
 */
export function TextoVivo({ texto, inicio, fim }: { texto: string; inicio?: ReactNode; fim?: ReactNode }) {
  const caixa = useRef<HTMLSpanElement>(null);
  const largura = useRef(0);
  const [visto, setVisto] = useState<{ agora: string; antes: string | null }>({ agora: texto, antes: null });
  if (visto.agora !== texto) setVisto({ agora: texto, antes: visto.agora });

  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const nova = el.offsetWidth;
    if (largura.current && largura.current !== nova && !menosMovimento()) el.animate([{ width: `${largura.current}px` }, { width: `${nova}px` }], { duration: 260, easing: CURVA });
    largura.current = nova;
  }, [texto]);

  return (
    <span ref={caixa} className="rotulo-vivo" data-antes={visto.antes ?? undefined}>
      <span key={texto}>
        {inicio}
        {texto}
        {fim}
      </span>
    </span>
  );
}
