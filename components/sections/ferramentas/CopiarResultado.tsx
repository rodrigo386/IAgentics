"use client";

import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { registrarEvento } from "@/lib/eventos-cliente";
import type { Evento } from "@/lib/eventos";
import { botaoLinha } from "./Molde";

/** Copia o resultado em texto e soma o evento; o texto não sai do navegador. */
export function CopiarResultado({ texto, evento, className }: { texto: string; evento: Evento; className?: string }) {
  const [estado, setEstado] = useState<{ texto: string; ok: boolean } | null>(null);
  /* Mudou a conta, o aviso de "copiado" deixa de valer. */
  const atual = estado?.texto === texto ? estado : null;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado({ texto, ok: true });
      registrarEvento(evento);
    } catch {
      setEstado({ texto, ok: false });
    }
  }

  return (
    <div className={`flex flex-col items-start gap-2 ${className ?? ""}`}>
      <button type="button" onClick={copiar} className={`${botaoLinha} inline-flex items-center gap-2`}>
        {atual?.ok ? <Check size={16} /> : <Copy size={16} />}
        {atual?.ok ? "Resultado copiado" : "Copiar resultado"}
      </button>
      <span role="status" className="text-sm text-fg-muted">
        {atual?.ok ? "Cole no WhatsApp ou no e-mail." : atual ? "Não deu para copiar neste navegador. Selecione o resultado e copie." : ""}
      </span>
    </div>
  );
}
