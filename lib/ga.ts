import { naoContarEsteNavegador } from "@/lib/nao-contar";

/** Propriedade "iagentics.com.br" do Google Analytics (conta IAgentics, 2026-12-23). */
export const GA_ID = "G-G3SL968DW0";

export type FormularioGa = "contato" | "nexo_demo" | "reforma" | "diagnose" | "bolsas" | "sorteio" | "assinatura";

/**
 * Conversões no Google Analytics. Sai só o nome do evento e o nome do
 * formulário, nunca o que foi digitado. Quem marcou "não contar" no /admin
 * fica de fora. A compra é avisada pelo servidor (lib/ga-servidor.ts).
 */
export function conversaoGa(evento: "generate_lead" | "sign_up" | "begin_checkout", formulario: FormularioGa): void {
  if (typeof window === "undefined" || naoContarEsteNavegador()) return;
  try {
    (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("event", evento, { formulario });
  } catch {
    /* Medição nunca atrapalha a página. */
  }
}
