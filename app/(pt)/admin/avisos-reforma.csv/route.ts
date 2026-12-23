import { listarAvisos } from "@/lib/reforma-leads";
import { campoCsv } from "@/lib/admin/csv";

/** Quem pediu aviso de mudança de regra da Reforma (2026-12-23). Mesmo formato
 *  das outras exportações e o mesmo Basic Auth do /admin, pelo middleware. */
export const dynamic = "force-dynamic";

export async function GET() {
  const fmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });
  const csv = [
    "email;pedido;origem",
    ...(await listarAvisos()).map((a) => [campoCsv(a.email), campoCsv(fmt.format(a.criadoEm)), a.origem].join(";")),
  ].join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="avisos-reforma-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
