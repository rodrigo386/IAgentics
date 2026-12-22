"use client";

import { useSyncExternalStore } from "react";
import { menorPreco, simular, type Proposta, type Resultado, type Simulacao } from "@/lib/comprar-tem-nexo/motor";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";

/**
 * A compra do visitante, dividida por todas as etapas da página. Um pedido que
 * a triagem não entende NÃO entra aqui: a resposta aparece ao lado do campo, e
 * as etapas seguintes continuam com a última compra válida.
 */
export type Estado = {
  sim: Simulacao;
  /** Proposta escolhida pelo visitante; sem escolha, vale o menor preço. */
  escolhida: string | null;
  assinatura: { nome: string; hora: string } | null;
};

const exemplo = simular(comprarTemNexo.dentro.exemplo);
if (!exemplo.ok) throw new Error("o pedido de exemplo da página precisa ser um pedido que dá para cotar");

const INICIAL: Estado = { sim: exemplo.simulacao, escolhida: null, assinatura: null };
let estado = INICIAL;
const ouvintes = new Set<() => void>();

function mudar(novo: Partial<Estado>) {
  estado = { ...estado, ...novo };
  ouvintes.forEach((o) => o());
}

export function pedir(texto: string): Resultado {
  const r = simular(texto);
  if (r.ok && r.simulacao.texto !== estado.sim.texto) mudar({ sim: r.simulacao, escolhida: null, assinatura: null });
  return r;
}

/** Trocar de proposta depois de assinar desfaz a assinatura: a pessoa aprovou outra coisa. */
export const escolher = (id: string) => mudar({ escolhida: id, ...(id === vencedora(estado).id ? {} : { assinatura: null }) });

export const assinar = (nome: string | null) =>
  mudar({ assinatura: nome ? { nome, hora: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) } : null });

export function vencedora({ sim, escolhida }: Estado): Proposta {
  return sim.propostas.find((p) => p.id === escolhida) ?? menorPreco(sim.propostas);
}

export function useCompra(): Estado {
  return useSyncExternalStore(
    (o) => {
      ouvintes.add(o);
      return () => ouvintes.delete(o);
    },
    () => estado,
    () => INICIAL,
  );
}
