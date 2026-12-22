"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { Xis } from "./Xis";
import s from "./cena.module.css";

/**
 * Um trecho da página que se monta quando entra na tela. Marca `data-visto` no
 * elemento uma vez, e o CSS cuida do resto; `chave` nova (outra compra) faz a
 * cena se montar de novo. Sem JavaScript, tudo já aparece montado.
 */
export function Cena({ id, className, chave, children }: { id?: string; className?: string; chave?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.removeAttribute("data-visto");
    const olho = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.setAttribute("data-visto", "");
      olho.disconnect();
    }, { rootMargin: "0px 0px -30% 0px" });
    olho.observe(el);
    return () => olho.disconnect();
  }, [chave]);
  return <section ref={ref} id={id} className={`${s.cena} ${className ?? ""}`}>{children}</section>;
}

/**
 * O título de uma etapa e, ao lado, o arquivo ou e-mail que ela aposenta. O
 * arquivo se fecha sozinho e o título alarga: o gesto da abertura, em pequeno.
 */
export function Titulo({ children, sai, ate = 100 }: { children: string; sai: string; ate?: number }) {
  return (
    <div className={s.cabeca} style={{ "--ate": `${ate}%` } as CSSProperties}>
      <h2>{children}</h2>
      <Arquivo>{sai}</Arquivo>
    </div>
  );
}

/** Um pedaço do lado de fora: letra de planilha, moldura de janela e o ×. */
export function Arquivo({ children }: { children: string }) {
  return (
    <span className={s.arquivo}>
      <span className="so-leitor">{comprarTemNexo.antes} </span>
      <span>{children}</span>
      <i><Xis /></i>
    </span>
  );
}
