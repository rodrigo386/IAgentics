"use client";

import { useState } from "react";
import { BotaoCopiar } from "@/components/ui/BotaoCopiar";
import { interacao as t } from "@/lib/content";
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
      <BotaoCopiar copiado={atual?.ok === true} textos={{ copiar: t.copiarResultado, copiado: t.resultadoCopiado }} tamanho={16} onClick={copiar} className={botaoLinha} />
      <span role="status" className="text-sm text-fg-muted">
        {atual?.ok ? t.copiouOnde : atual ? t.naoCopiou : ""}
      </span>
    </div>
  );
}
