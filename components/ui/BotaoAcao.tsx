"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";
import { interacao as t } from "@/lib/content";
import { BotaoStatus, VER_FEITO_MS, type EstadoBotao } from "./BotaoStatus";

/**
 * Botão de formulário ligado a uma ação do servidor (regra 2): enquanto o
 * servidor trabalha ele diz "Salvando", e "Salvo" quando a resposta chega.
 * `conclusao={null}` quando quem conta o desfecho é a própria página (um envio
 * em lote pode terminar com falhas, e "Enviado" seria mentira).
 */
export function BotaoAcao({ children, andamento = t.salvando, conclusao = t.salvo, ...resto }: { children: string; andamento?: string; conclusao?: string | null } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  const { pending } = useFormStatus();
  const enviou = useRef(false);
  const [feito, setFeito] = useState(false);
  useEffect(() => {
    if (pending) {
      enviou.current = true;
      return;
    }
    if (!enviou.current) return;
    enviou.current = false;
    if (!conclusao) return;
    setFeito(true);
    const fim = window.setTimeout(() => setFeito(false), VER_FEITO_MS * 2);
    return () => window.clearTimeout(fim);
  }, [pending, conclusao]);
  const estado: EstadoBotao = pending ? "enviando" : feito ? "feito" : "parado";
  return <BotaoStatus {...resto} estado={estado} textos={{ parado: children, enviando: andamento, feito: conclusao ?? children }} />;
}
