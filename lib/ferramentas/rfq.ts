import { ferramentas } from "./textos";

/**
 * Gerador de pedido de cotação (2026-12-03): monta o texto por modelo, sem IA
 * e sem servidor. Função pura, testada. O que a ferramenta decide sozinha é
 * só a lista do que a proposta precisa trazer (produto ou serviço) e a ordem
 * dos critérios, que é a que a pessoa marcou.
 */
export const CRITERIOS_RFQ = ["preco", "prazo", "qualidade", "historico", "pagamento"] as const;
export type CriterioRfq = (typeof CRITERIOS_RFQ)[number];

export type DadosRfq = {
  tipo: "produto" | "servico";
  necessidade: string;
  quantidade: string;
  prazoEntrega: string;
  local: string;
  /** AAAA-MM-DD, como sai do campo de data; vazio se não informado. */
  prazoProposta: string;
  pagamento: string;
  requisitos: string;
  criterios: CriterioRfq[];
  empresa: string;
  contato: string;
};

export const RFQ_VAZIO: DadosRfq = {
  tipo: "produto",
  necessidade: "",
  quantidade: "",
  prazoEntrega: "",
  local: "",
  prazoProposta: "",
  pagamento: "",
  requisitos: "",
  criterios: ["preco", "prazo", "qualidade"],
  empresa: "",
  contato: "",
};

export function validarRfq(d: DadosRfq): "necessidade" | null {
  return d.necessidade.trim().length >= 3 ? null : "necessidade";
}

/** "2026-12-10" vira "10/12/2026"; qualquer outra coisa volta como veio. */
export function dataBr(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

const resumo = (s: string) => {
  const um = s.trim().replace(/\s+/g, " ");
  return um.length > 70 ? `${um.slice(0, 67).trimEnd()}...` : um;
};

export function montarRfq(d: DadosRfq): { assunto: string; corpo: string } {
  const m = ferramentas.rfq.modelo;
  const s = m.secoes;
  const nao = m.naoInformado;
  const ou = (v: string) => (v.trim() ? v.trim() : nao);
  const linhas: string[] = [m.abertura(d.empresa.trim()), ""];

  linhas.push(s.precisamos.toUpperCase());
  linhas.push(`${s.necessidade}: ${d.necessidade.trim()}`);
  linhas.push(`${s.quantidade}: ${ou(d.quantidade)}`);
  linhas.push(`${s.local}: ${ou(d.local)}`, "");

  linhas.push(s.prazos.toUpperCase());
  linhas.push(`${s.entrega}: ${ou(d.prazoEntrega)}`);
  linhas.push(`${s.propostas}: ${d.prazoProposta ? dataBr(d.prazoProposta) : nao}`, "");

  linhas.push(s.condicoes.toUpperCase());
  linhas.push(`${s.pagamento}: ${ou(d.pagamento)}`);
  if (d.requisitos.trim()) linhas.push(`${s.requisitos}: ${d.requisitos.trim()}`);
  linhas.push("");

  const ordem = d.criterios.filter((c, i, a) => (CRITERIOS_RFQ as readonly string[]).includes(c) && a.indexOf(c) === i);
  if (ordem.length) {
    linhas.push(s.avaliacao.toUpperCase());
    linhas.push(m.avaliacaoNota);
    ordem.forEach((c, i) => linhas.push(`${i + 1}. ${ferramentas.rfq.criterios[c]}`));
    linhas.push("");
  }

  linhas.push(s.proposta.toUpperCase());
  (d.tipo === "servico" ? m.listaServico : m.listaProduto).forEach((x) => linhas.push(`- ${x}`));
  linhas.push("");

  linhas.push(m.fechoTexto);
  if (d.contato.trim() || d.empresa.trim()) {
    linhas.push("");
    linhas.push([d.empresa.trim(), d.contato.trim()].filter(Boolean).join(" · "));
  }

  return { assunto: m.assunto(resumo(d.necessidade)), corpo: linhas.join("\n") };
}
