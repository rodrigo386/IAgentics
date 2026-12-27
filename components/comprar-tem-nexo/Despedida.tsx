"use client";

import { useRef, useState, type CSSProperties } from "react";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { menosMovimento } from "@/lib/movimento";
import { Xis } from "./Xis";
import s from "./fim.module.css";

const { despedida: t } = comprarTemNexo;
/** O nome do arquivo pode quebrar depois de cada sublinhado (espaço invisível). */
const QUEBRA = "_\u200b";

/** A última janela do lado de fora. Cada "Salvar" cria mais uma versão atrás;
 *  "Não salvar" fecha todas e leva à conversa. */
export function Despedida() {
  const [versao, setVersao] = useState(0);
  const [fechada, setFechada] = useState(false);
  const vazia = useRef<HTMLHeadingElement>(null);
  const frente = useRef<HTMLDivElement>(null);
  const naoSalvar = useRef<HTMLButtonElement>(null);

  const salvar = () => {
    // O botão some na última versão: o foco passa para o que ficou.
    if (versao + 1 === t.versoes.length - 1) naoSalvar.current?.focus();
    setVersao(versao + 1);
    if (!menosMovimento()) frente.current?.animate([{ translate: "26px 30px", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: 350, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" });
  };

  const fechar = () => {
    setFechada(true);
    window.setTimeout(() => vazia.current?.focus({ preventScroll: true }), 0);
    // Espera a última janela fechar e a frase ser lida antes de descer.
    window.setTimeout(() => document.getElementById("conversar")?.scrollIntoView({ behavior: menosMovimento() ? "auto" : "smooth" }), menosMovimento() ? 0 : 1300 + versao * 70);
  };

  return (
    <section className={s.mesa}>
      <h2 className={s.vazia} ref={vazia} tabIndex={-1} hidden={!fechada}>{t.vazia}</h2>
      <div className={s.pilha} data-fechada={fechada ? "" : undefined} inert={fechada}>
        {t.versoes.slice(0, versao).map((nome, i) => (
          <div key={nome} className={s.janela} style={{ "--i": versao - i } as CSSProperties} aria-hidden>
            <p className={s.barra}><span>{nome}</span><i><Xis /></i></p>
          </div>
        ))}
        <div className={`${s.janela} ${s.frente}`} ref={frente} role="group" aria-labelledby="despedida-titulo">
          <p className={s.barra}><span>{t.programa}</span><i className="aperta" onClick={fechar}><Xis /></i></p>
          <div className={s.conteudo}>
            <h2 id="despedida-titulo" aria-live="polite">{t.titulo(t.versoes[versao].replaceAll("_", QUEBRA))}</h2>
            <p>{versao > 0 && <span key={versao} className="revela">{t.conta(versao + 1)}</span>}</p>
            <div className={s.botoes}>
              {versao < t.versoes.length - 1 && <button type="button" onClick={salvar}>{t.salvar}</button>}
              <button type="button" ref={naoSalvar} onClick={fechar} data-forte>{t.naoSalvar}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
