import type { StatusAssinatura } from "@/lib/db/schema";
import { validarCpf } from "@/lib/catalogo/cpf";

/**
 * Regras puras da assinatura da Solution (2026-10-14): validação do
 * formulário, o que cada evento do Asaas faz com a assinatura, até quando o
 * acesso está pago e o que o /admin precisa fazer com cada linha. Sem banco e
 * sem HTTP, para o teste exercitar tudo.
 */

export const VALOR_ASSINATURA_CENTAVOS = 4990;

export type DadosAssinatura = { nome: string; email: string; telefone: string; cpf: string };
export type ValidacaoAssinatura =
  | { ok: true; dados: DadosAssinatura }
  | { ok: false; motivo: "nome" | "email" | "telefone" | "cpf" | "consentimento" | "compartilhamento" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Celular só com dígitos, DDD + número (10 ou 11), como o Asaas e a tabela
 * esperam (2026-12-20). Quem copia o número do WhatsApp traz "+55" ou um "0"
 * antes do DDD e era recusado com "Informe o celular com DDD". O "55" só sai
 * quando sobram 12 ou 13 dígitos (ou quando vem escrito "+55" / "0055"): com
 * 10 ou 11 e sem o "+", 55 é o DDD do Rio Grande do Sul. Nenhum DDD começa
 * com 0, então um zero na frente é sempre sobra.
 */
export function normalizarCelular(bruto: unknown): string {
  const texto = typeof bruto === "string" ? bruto : "";
  let d = texto.replace(/\D/g, "");
  if (/^\s*(\+|00)\s*55/.test(texto)) return d.replace(/^(00)?55/, "").replace(/^0+/, "");
  d = d.replace(/^0+/, "");
  if (d.startsWith("55") && (d.length === 12 || d.length === 13)) d = d.slice(2);
  return d;
}

export function validarAssinatura(entrada: unknown): ValidacaoAssinatura {
  const { nome, email, telefone, cpf, consentimento, compartilhamento } = (entrada ?? {}) as Record<string, unknown>;
  if (typeof nome !== "string" || nome.trim().length < 2 || nome.trim().length > 200) return { ok: false, motivo: "nome" };
  if (typeof email !== "string" || email.trim().length > 254 || !EMAIL.test(email.trim())) return { ok: false, motivo: "email" };
  const fone = normalizarCelular(telefone);
  if (fone.length < 10 || fone.length > 11) return { ok: false, motivo: "telefone" };
  const cpfLimpo = typeof cpf === "string" ? validarCpf(cpf) : null;
  if (!cpfLimpo) return { ok: false, motivo: "cpf" };
  /* Conferidos NO SERVIDOR, porque qualquer um posta direto na rota: a
     autorização da cobrança recorrente e a ciência do compartilhamento com o
     Pecege (dois checkboxes desde 2026-10-14). */
  if (consentimento !== true) return { ok: false, motivo: "consentimento" };
  if (compartilhamento !== true) return { ok: false, motivo: "compartilhamento" };
  return { ok: true, dados: { nome: nome.trim(), email: email.trim().toLowerCase(), telefone: fone, cpf: cpfLimpo } };
}

/**
 * Evento do Asaas → mudança de status. `de` faz o webhook idempotente e à
 * prova de ordem, como em `vendas`: o Asaas reentrega e não garante a ordem.
 *
 * Pagamento confirmado reativa assinatura atrasada (pagou o boleto vencido) e
 * recupera "falhou" (o Asaas criou a assinatura mesmo com o nosso passo
 * seguinte estourando). Assinatura CANCELADA que recebe pagamento continua
 * cancelada — o dinheiro conta em `pagoAte`, mas não volta a gerar cobrança.
 *
 * Contestação (chargeback) e estorno eram pendência desde 2026-09-22: uma
 * venda contestada ficava "pago" e aguardando liberação. Aqui viram status
 * próprios, e o /admin manda revogar o acesso.
 */
export function transicaoAssinatura(evento: string): { para: StatusAssinatura; de: StatusAssinatura[] } | null {
  switch (evento) {
    case "PAYMENT_RECEIVED":
    case "PAYMENT_CONFIRMED":
      return { para: "ativa", de: ["pendente", "atrasada", "falhou", "ativa"] };
    case "PAYMENT_OVERDUE":
      return { para: "atrasada", de: ["pendente", "ativa"] };
    case "PAYMENT_REFUNDED":
      return { para: "estornada", de: ["ativa", "atrasada", "cancelada", "contestada"] };
    case "PAYMENT_CHARGEBACK_REQUESTED":
    case "PAYMENT_CHARGEBACK_DISPUTE":
    case "PAYMENT_AWAITING_CHARGEBACK_REVERSAL":
      return { para: "contestada", de: ["ativa", "atrasada", "cancelada"] };
    default:
      return null;
  }
}

/** Eventos de pagamento confirmado: os que empurram `pagoAte`. */
export const EVENTOS_PAGO = new Set(["PAYMENT_RECEIVED", "PAYMENT_CONFIRMED"]);

/** Até quando a fatura de vencimento `vencimento` paga o acesso: o mesmo dia
 *  do mês seguinte (31/01 → 28 ou 29/02, sem pular para março). */
export function pagoAteDaFatura(vencimento: string): string {
  const [a, m, d] = vencimento.split("-").map(Number);
  const ultimoDia = new Date(Date.UTC(a, m + 1, 0)).getUTCDate(); // último dia do mês seguinte
  const fim = new Date(Date.UTC(a, m, Math.min(d, ultimoDia)));
  return fim.toISOString().slice(0, 10);
}

/** "Hoje" em São Paulo, AAAA-MM-DD (o container roda em UTC). */
export function hojeSP(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
}

/**
 * Ainda dá para parar a cobrança? Vale também depois de estorno e contestação
 * (2026-12-29): eles devolvem uma fatura, e a assinatura segue ativa no Asaas,
 * gerando a do mês seguinte, até alguém cancelar.
 */
export function podeCancelar(a: { status: StatusAssinatura; canceladaEm: Date | null }): boolean {
  return a.status !== "cancelada" && a.canceladaEm === null;
}

/**
 * O que o /admin pode afirmar quando uma mudança pedida ao Asaas não deu certo
 * (2026-12-28). "recusado": o Asaas confirmou que nada mudou. "incerto": ele não
 * respondeu, e a mudança pode ou não ter chegado lá.
 */
export type FalhaAsaas = "recusado" | "incerto";

/**
 * O que o /admin precisa fazer com a linha. A liberação na Solution é manual,
 * feita pelo Pecege: "liberar" quem pagou e ainda não tem acesso; "revogar"
 * quem tem acesso e deixou de ter direito (o mês pago acabou, ou o pagamento
 * foi contestado ou estornado).
 */
export function acaoDoAdmin(a: {
  status: StatusAssinatura;
  pagoAte: string | null;
  acessoLiberadoEm: Date | null;
  acessoRevogadoEm: Date | null;
}, hoje: string = hojeSP()): "liberar" | "revogar" | null {
  const temAcesso = a.acessoLiberadoEm !== null && a.acessoRevogadoEm === null;
  const pagoVigente = a.pagoAte !== null && a.pagoAte >= hoje;
  if (temAcesso && (a.status === "contestada" || a.status === "estornada" || !pagoVigente)) return "revogar";
  /* Revogado e com o mês pago de novo = pagou outra vez (revogação só
     acontece com o mês vencido, contestação ou estorno): volta a "liberar".
     Até 2026-10-16 a regra exigia "nunca revogado", e quem voltava a pagar
     sumia da coluna Fazer. */
  if (!temAcesso && pagoVigente && a.status !== "contestada" && a.status !== "estornada") return "liberar";
  return null;
}
