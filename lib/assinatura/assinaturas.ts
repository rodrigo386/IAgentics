import "server-only";
import { and, desc, eq, inArray, isNotNull, isNull, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { assinaturas } from "@/lib/db/schema";
import { cancelarAssinaturaAsaas, reajustarAssinaturaAsaas, situacaoNoAsaas } from "@/lib/asaas/cliente";
import { emailBoasVindas, enviarEmail, RESPONDER_ASSINATURA } from "@/lib/email";
import { enviarCompraGa, lerReferencia } from "@/lib/ga-servidor";
import { EVENTOS_PAGO, pagoAteDaFatura, podeCancelar, transicaoAssinatura, type FalhaAsaas } from "./regras";

/**
 * Banco da assinatura da Solution (2026-10-14). Mesmo desenho de
 * lib/catalogo/vendas.ts: a linha nasce ANTES de falar com o Asaas, o webhook
 * é idempotente, e nada aqui loga dado pessoal.
 */
export type Assinatura = typeof assinaturas.$inferSelect;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function criarLinha(d: {
  nome: string;
  email: string;
  telefone: string;
  valorCentavos: number;
  precoFundadorAte?: string;
  bolsaInscricaoId?: string;
}): Promise<string> {
  const [linha] = await db.insert(assinaturas).values(d).returning({ id: assinaturas.id });
  return linha.id;
}

export async function anexarAsaas(id: string, d: { clienteId: string; assinaturaId: string; urlFatura?: string | null }) {
  await db
    .update(assinaturas)
    .set({ asaasClienteId: d.clienteId, asaasAssinaturaId: d.assinaturaId, urlFatura: d.urlFatura ?? null })
    .where(eq(assinaturas.id, id));
}

export async function marcarFalha(id: string) {
  await db.update(assinaturas).set({ status: "falhou" }).where(and(eq(assinaturas.id, id), eq(assinaturas.status, "pendente")));
}

export async function buscarAssinatura(id: string): Promise<Assinatura | null> {
  if (!UUID.test(id)) return null;
  const [linha] = await db.select().from(assinaturas).where(eq(assinaturas.id, id));
  return linha ?? null;
}

export async function listarAssinaturas(): Promise<Assinatura[]> {
  return db.select().from(assinaturas).orderBy(desc(assinaturas.criadaEm)).limit(500);
}

export type EventoAssinatura = {
  event?: string;
  payment?: { id?: string; subscription?: string | null; externalReference?: string | null; dueDate?: string | null };
};

/**
 * Aplica um evento do webhook a uma assinatura, achada pelo id da assinatura
 * do Asaas (`payment.subscription`). Pagamento confirmado também empurra
 * `pagoAte` para o vencimento da fatura + 1 mês — com `greatest`, para que a
 * reentrega de uma fatura antiga nunca encurte o acesso.
 */
export async function aplicarEventoAssinatura(evento: EventoAssinatura): Promise<"atualizado" | "sem-efeito" | "ignorado"> {
  const transicao = transicaoAssinatura(evento.event ?? "");
  const idAsaas = evento.payment?.subscription ?? "";
  if (!transicao || !idAsaas) return "ignorado";

  const pago = EVENTOS_PAGO.has(evento.event ?? "");
  const vencimento = evento.payment?.dueDate ?? "";
  const novoPagoAte = pago && /^\d{4}-\d{2}-\d{2}$/.test(vencimento) ? pagoAteDaFatura(vencimento) : null;

  // Pagamento de assinatura cancelada: o status fica, mas o mês pago conta.
  let pagoAtualizado = 0;
  if (pago && novoPagoAte) {
    const r = await db
      .update(assinaturas)
      .set({
        pagoAte: sql`greatest(coalesce(${assinaturas.pagoAte}, ${novoPagoAte}::date), ${novoPagoAte}::date)`,
        ultimoPagamentoEm: sql`now()`,
      })
      .where(and(eq(assinaturas.asaasAssinaturaId, idAsaas), inArray(assinaturas.status, ["cancelada", ...transicao.de])))
      .returning({ id: assinaturas.id });
    pagoAtualizado = r.length;
  }

  const linhas = await db
    .update(assinaturas)
    .set({ status: transicao.para })
    .where(and(eq(assinaturas.asaasAssinaturaId, idAsaas), inArray(assinaturas.status, transicao.de)))
    .returning({ id: assinaturas.id });
  // Boas-vindas sai uma vez por assinatura: é também o momento de contar a compra.
  if (pago && (await enviarBoasVindas(idAsaas))) {
    const ga = lerReferencia(evento.payment?.externalReference);
    const a = ga ? await buscarAssinatura(ga.id).catch(() => null) : null;
    if (ga && a) await enviarCompraGa({ cliente: ga.cliente, id: a.id, valorCentavos: a.valorCentavos });
  }
  return linhas.length > 0 || pagoAtualizado > 0 ? "atualizado" : "sem-efeito";
}

/**
 * E-mail de boas-vindas, uma vez por assinatura ativa (2026-10-16). A marca
 * `boasVindasEm` é gravada ANTES do envio: o Asaas manda dois avisos para o
 * mesmo pagamento no cartão (confirmado e recebido), e só quem conseguir
 * marcar envia. Se o envio falhar, a marca é desfeita para o próximo aviso
 * tentar de novo. Falha de e-mail nunca derruba o webhook: o pagamento já
 * foi gravado, e o Asaas não precisa reentregar por causa disso.
 */
export async function enviarBoasVindas(idAsaas: string): Promise<boolean> {
  const [a] = await db
    .update(assinaturas)
    .set({ boasVindasEm: sql`now()` })
    .where(and(eq(assinaturas.asaasAssinaturaId, idAsaas), eq(assinaturas.status, "ativa"), isNull(assinaturas.boasVindasEm)))
    .returning({ id: assinaturas.id, nome: assinaturas.nome, email: assinaturas.email });
  if (!a) return false;
  const { ok } = await enviarEmail({ para: a.email, responderPara: RESPONDER_ASSINATURA, ...emailBoasVindas(a.nome) }).catch(() => ({ ok: false }));
  if (!ok) await db.update(assinaturas).set({ boasVindasEm: null }).where(eq(assinaturas.id, a.id));
  return ok;
}

/** Botões do /admin. Cada um só vale uma vez (clicar de novo não reescreve). */
export async function marcarAcessoLiberado(id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const r = await db
    .update(assinaturas)
    .set({ acessoLiberadoEm: sql`now()`, acessoRevogadoEm: null })
    // Primeira liberação, ou de novo depois de uma revogação (pagou outra vez).
    .where(and(eq(assinaturas.id, id), or(isNull(assinaturas.acessoLiberadoEm), isNotNull(assinaturas.acessoRevogadoEm))))
    .returning({ id: assinaturas.id });
  return r.length > 0;
}

export async function marcarAcessoRevogado(id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const r = await db
    .update(assinaturas)
    .set({ acessoRevogadoEm: sql`now()` })
    .where(and(eq(assinaturas.id, id), isNull(assinaturas.acessoRevogadoEm)))
    .returning({ id: assinaturas.id });
  return r.length > 0;
}

/**
 * Pede uma mudança ao Asaas e devolve null quando ela vale. Se o pedido falhar,
 * pergunta ao Asaas como a assinatura está (2026-12-28), para o painel só dizer
 * "a cobrança continua" quando for verdade. A pergunta também acerta o painel
 * quando a mudança já tinha sido feita no site do Asaas, ou chegou lá e só a
 * resposta se perdeu.
 */
async function pedirAoAsaas(
  pedido: () => Promise<void>,
  asaasId: string,
  jaVale: (s: Awaited<ReturnType<typeof situacaoNoAsaas>>) => boolean,
): Promise<FalhaAsaas | null> {
  try {
    await pedido();
    return null;
  } catch (erro) {
    // Só o código: a mensagem do Asaas pode trazer dado do cliente.
    console.error("[assinatura] o Asaas não atendeu", erro instanceof Error ? erro.message.slice(0, 40) : "erro");
    const s = await situacaoNoAsaas(asaasId).catch(() => null);
    if (!s) return "incerto";
    return jaVale(s) ? null : "recusado";
  }
}

/**
 * Cancela a pedido da pessoa (WhatsApp ou e-mail, decisão do Rodrigo): para de
 * cobrar no Asaas e marca aqui. O acesso continua até `pagoAte`; quando ele
 * passar, o /admin manda revogar. Estornada e contestada guardam o status, que
 * é o que manda revogar já; nelas, só `canceladaEm` conta que a cobrança parou.
 * Devolve null quando a cobrança parou.
 */
export async function cancelarAssinatura(id: string): Promise<FalhaAsaas | null> {
  const a = await buscarAssinatura(id);
  if (!a) return "incerto";
  if (!podeCancelar(a)) return null;
  const asaasId = a.asaasAssinaturaId;
  if (asaasId) {
    const falha = await pedirAoAsaas(() => cancelarAssinaturaAsaas(asaasId), asaasId, (s) => s.removida);
    if (falha) return falha;
  }
  // O status é decidido no banco: o estorno pode chegar enquanto o Asaas responde.
  await db
    .update(assinaturas)
    .set({
      status: sql`case when ${assinaturas.status} in ('estornada', 'contestada') then ${assinaturas.status} else 'cancelada' end`,
      canceladaEm: sql`now()`,
    })
    .where(and(eq(assinaturas.id, id), isNull(assinaturas.canceladaEm)));
  return null;
}

/** Assinaturas do preço de fundador ainda vivas, para o /admin avisar do
 *  reajuste (lib/bolsas/voucher.ts decide quando). */
export async function listarPrecoFundador(): Promise<Assinatura[]> {
  return db
    .select()
    .from(assinaturas)
    .where(and(isNotNull(assinaturas.precoFundadorAte), inArray(assinaturas.status, ["pendente", "ativa", "atrasada"])))
    .orderBy(assinaturas.precoFundadorAte);
}

/**
 * Fim do preço de fundador: passa a assinatura ao preço público no Asaas e
 * aqui. `precoFundadorAte` vira nulo, e a linha sai da lista de reajuste.
 * O aviso por e-mail antes (promessa do regulamento) é do time. Devolve null
 * quando o valor novo vale.
 */
export async function reajustarAssinatura(id: string, valorCentavos: number): Promise<FalhaAsaas | null> {
  const a = await buscarAssinatura(id);
  if (!a) return "incerto";
  if (!a.precoFundadorAte) return null; // já reajustada em outra aba
  const asaasId = a.asaasAssinaturaId;
  if (!asaasId) return "incerto";
  const falha = await pedirAoAsaas(() => reajustarAssinaturaAsaas(asaasId, valorCentavos), asaasId, (s) => s.valorCentavos === valorCentavos);
  if (falha) return falha;
  await db.update(assinaturas).set({ valorCentavos, precoFundadorAte: null }).where(eq(assinaturas.id, id));
  return null;
}
