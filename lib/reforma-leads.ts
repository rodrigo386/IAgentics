import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { avisosReforma, leadsReforma } from "@/lib/db/schema";
import type { Cenario, Contato } from "@/lib/reforma";

/** Grava o pedido do comparativo (calculadora da Reforma, 2026-11-18). */
export async function gravarLead(c: Contato, cenario: Cenario): Promise<string> {
  const agora = new Date();
  const [linha] = await db
    .insert(leadsReforma)
    .values({
      nome: c.nome,
      email: c.email,
      empresa: c.empresa,
      cargo: c.cargo || null,
      cenario,
      consentimentoEm: agora,
      avisarAliquotasEm: c.avisarAliquotas ? agora : null,
    })
    .returning({ id: leadsReforma.id });
  return linha.id;
}

export async function marcarEmailEnviado(id: string): Promise<void> {
  await db.update(leadsReforma).set({ emailEnviadoEm: new Date() }).where(eq(leadsReforma.id, id));
}

export async function listarLeads(limite = 500) {
  return db.select().from(leadsReforma).orderBy(desc(leadsReforma.criadoEm)).limit(limite);
}

/** Um por e-mail: repetido não vira linha nova nem muda a resposta. */
export async function gravarAviso(email: string, origem: "calculadora" | "pagina"): Promise<void> {
  await db.insert(avisosReforma).values({ email, origem }).onConflictDoNothing();
}

/** Quem deve receber o aviso: o formulário só de e-mail mais quem marcou a
 *  caixa no pedido do comparativo, sem repetir e-mail. */
export async function listarAvisos(): Promise<{ email: string; criadoEm: Date; origem: string }[]> {
  const [diretos, leads] = await Promise.all([db.select().from(avisosReforma), db.select().from(leadsReforma)]);
  const todos = [
    ...diretos.map((a) => ({ email: a.email.toLowerCase(), criadoEm: a.criadoEm, origem: a.origem })),
    ...leads.flatMap((l) => (l.avisarAliquotasEm ? [{ email: l.email.toLowerCase(), criadoEm: l.avisarAliquotasEm, origem: "comparativo" }] : [])),
  ].sort((a, b) => a.criadoEm.getTime() - b.criadoEm.getTime());
  return [...new Map(todos.reverse().map((a) => [a.email, a])).values()];
}
