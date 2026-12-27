"use client";

import type { ButtonHTMLAttributes } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { TextoVivo } from "./TextoVivo";
import { TrocaIcone } from "./TrocaIcone";

/** Copiar vira "copiado" dentro do próprio botão, e o ícone vira o visto (regras 2 e 27). */
export function BotaoCopiar({
  copiado,
  textos,
  tamanho = 17,
  ...resto
}: { copiado: boolean; textos: { copiar: string; copiado: string }; tamanho?: number } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...resto}>
      <TrocaIcone trocado={copiado} de={<Copy size={tamanho} />} para={<Check size={tamanho} />} />
      <TextoVivo texto={copiado ? textos.copiado : textos.copiar} />
    </button>
  );
}
