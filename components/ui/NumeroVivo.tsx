"use client";

import { useState } from "react";

type Giro = { de: string; para: string; sobe: boolean; vez: number };

/** Junta o que não mudou num pedaço só: assim o espaçamento da letra continua o do texto corrido. */
function pedacos({ de, para }: Giro) {
  // O "R$ " da frente não rola nem anda quando o número ganha um dígito.
  const moeda = /^\D*/.exec(para)![0];
  const fixo = de.startsWith(moeda) ? moeda.length : 0;
  const antes = de.slice(fixo).padStart(para.length);
  const lista: { de?: string; para: string }[] = fixo ? [{ para: moeda }] : [];
  for (let i = fixo; i < para.length; i++) {
    // A comparação é da direita para a esquerda: unidade com unidade.
    const velho = antes[antes.length - para.length + i];
    if (velho === para[i]) {
      const ultimo = lista.at(-1);
      if (ultimo && ultimo.de === undefined) ultimo.para += para[i];
      else lista.push({ para: para[i] });
    } else lista.push({ de: velho, para: para[i] });
  }
  return lista;
}

/**
 * Número que muda na frente da pessoa (regra 19): dígitos da mesma largura, que
 * rolam para cima quando o valor sobe e para baixo quando desce. O texto de
 * verdade nunca sai do lugar (leitor de tela, cópia e busca leem ele); os
 * dígitos em movimento são desenhados por cima e somem ao terminar.
 *
 * `pulsa` é para contador que acabou de receber uma ação (regra 28).
 */
export function NumeroVivo({ valor, texto, pulsa = false, className = "" }: { valor: number; texto?: string; pulsa?: boolean; className?: string }) {
  const escrito = texto ?? valor.toLocaleString("pt-BR");
  const [visto, setVisto] = useState<{ valor: number; escrito: string; giro: Giro | null }>({ valor, escrito, giro: null });
  if (visto.escrito !== escrito) {
    setVisto({ valor, escrito, giro: { de: visto.escrito, para: escrito, sobe: valor >= visto.valor, vez: (visto.giro?.vez ?? 0) + 1 } });
  }
  const giro = visto.giro;
  const partes = giro ? pedacos(giro) : [];
  const rolando = partes.filter((p) => p.de !== undefined).length;
  let ordem = rolando;
  return (
    <span className={`numero-vivo ${pulsa && giro ? "pulsa" : ""} ${className}`} key={pulsa ? giro?.vez : undefined} data-gira={giro ? "" : undefined}>
      <span className="numero-texto">{escrito}</span>
      {giro ? (
        <span
          key={giro.vez}
          className="numero-giro"
          aria-hidden="true"
          data-sobe={giro.sobe ? "" : undefined}
          onAnimationEnd={(e) => {
            // O dígito da esquerda é o último a chegar: quando ele para, sobra só o texto.
            if (e.target === e.currentTarget.querySelector("[data-de]")) setVisto((v) => (v.giro?.vez === giro.vez ? { ...v, giro: null } : v));
          }}
        >
          {partes.map((p, i) => (
            <i key={i} data-de={p.de} data-para={p.para} style={p.de === undefined ? undefined : ({ "--i": --ordem } as React.CSSProperties)} />
          ))}
        </span>
      ) : null}
    </span>
  );
}
