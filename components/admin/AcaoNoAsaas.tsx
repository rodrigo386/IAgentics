"use client";

import { useActionState } from "react";
import { BotaoSegurar } from "@/components/ui/BotaoSegurar";
import type { FalhaAsaas } from "@/lib/assinatura/regras";

/**
 * Botão do painel que muda a cobrança no Asaas (cancelar, reajustar). Segurar é
 * a confirmação. Se o Asaas não atender, o aviso aparece embaixo do botão
 * (2026-12-28): antes a falha só ia para o log, e quem cancelava podia achar que
 * a cobrança tinha parado. O texto é sempre nosso, porque a mensagem do Asaas
 * pode trazer dado do cliente.
 */
export function AcaoNoAsaas({ acao, id, botao, falhas, className }: { acao: (antes: FalhaAsaas | null, dados: FormData) => Promise<FalhaAsaas | null>; id: string; botao: string; falhas: Record<FalhaAsaas, string>; className?: string }) {
  const [falha, enviar, enviando] = useActionState(acao, null);
  return (
    <form action={enviar} className={className}>
      <input type="hidden" name="id" value={id} />
      <BotaoSegurar className="rounded-control border border-line-strong px-3 py-1.5 text-xs text-fg">{botao}</BotaoSegurar>
      {/* Sai enquanto tenta de novo: se falhar outra vez, o aviso volta e é lido outra
          vez. O `contain` usa a largura que já existe, sem empurrar as colunas da tabela. */}
      {falha && !enviando ? (
        <p role="alert" className="erro-chega mt-2 max-w-[36ch] text-xs font-medium text-accent-text [contain:inline-size]">
          {falhas[falha]}
        </p>
      ) : null}
    </form>
  );
}
