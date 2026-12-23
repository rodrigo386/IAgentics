import "server-only";
import { GA_ID } from "@/lib/ga";

/**
 * A compra acontece na fatura do Asaas, fora do site, então quem avisa o
 * Google Analytics é o webhook, pelo Measurement Protocol. O código anônimo do
 * navegador (cookie `_ga`) viaja junto do id da assinatura no
 * `externalReference`. Sem GA_API_SECRET no ambiente, nada é enviado.
 */
export function clienteGa(cookie: string | null): string | undefined {
  return cookie?.match(/(?:^|;\s*)_ga=GA\d\.\d+\.(\d+\.\d+)/)?.[1];
}

export function referenciaComGa(id: string, cliente?: string): string {
  return cliente ? `${id}~${cliente}` : id;
}

export function lerReferencia(referencia: string | null | undefined): { id: string; cliente: string } | null {
  const [id, cliente] = (referencia ?? "").split("~");
  return id && cliente ? { id, cliente } : null;
}

export async function enviarCompraGa(d: { cliente: string; id: string; valorCentavos: number }): Promise<void> {
  const segredo = process.env.GA_API_SECRET;
  if (!segredo) return;
  try {
    await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${GA_ID}&api_secret=${encodeURIComponent(segredo)}`, {
      method: "POST",
      body: JSON.stringify({
        client_id: d.cliente,
        events: [{ name: "purchase", params: { transaction_id: d.id, currency: "BRL", value: d.valorCentavos / 100 } }],
      }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    /* Medição nunca derruba o webhook. */
  }
}
