"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CheckDesenhado } from "./CheckDesenhado";
import { TextoVivo } from "./TextoVivo";

export type EstadoBotao = "parado" | "enviando" | "feito";
/** Quanto o "Enviado" fica à vista antes de o formulário dar lugar à resposta. */
export const VER_FEITO_MS = 900;

/**
 * O botão que conta o que está acontecendo (regra 2): "Enviar", "Enviando",
 * "Enviado", tudo dentro dele. Fica desligado enquanto envia e depois de feito.
 */
export function BotaoStatus({
  estado,
  textos,
  icone,
  ...resto
}: { estado: EstadoBotao; textos: Record<EstadoBotao, string>; icone?: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" {...resto} disabled={resto.disabled || estado !== "parado"} aria-busy={estado === "enviando" || undefined}>
      <TextoVivo
        texto={textos[estado]}
        inicio={estado === "feito" ? <CheckDesenhado size={18} /> : null}
        fim={estado === "enviando" ? <span className="giro" aria-hidden="true" /> : estado === "parado" ? icone : null}
      />
    </button>
  );
}
