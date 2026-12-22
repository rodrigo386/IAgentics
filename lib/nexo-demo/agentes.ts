import { COMPRAS_AGENTE, SALA, type CompraAgente } from "./dados";
import { nexoDemo } from "./textos";
import { itemDoCatalogo, milhoes, porcento, semAcento, type Estado } from "./regras";
import { VALORES, lider, recortar, type Dimensao, type Filtro } from "./spend";

/**
 * Agente Autônomo e Agente de Relatórios do Nexo Demo (2026-12-22), por
 * regras e no navegador, como o resto da demonstração.
 */
export type SituacaoAgente = CompraAgente["situacao"] | "aprovada" | "reprovada";

/** A situação da compra, com a decisão da pessoa por cima. */
export const situacaoDe = (c: CompraAgente, e: Estado): SituacaoAgente => e.agente[c.id] ?? c.situacao;
export const esperaDecisao = (c: CompraAgente, e: Estado) => ["aguardando", "devolvida"].includes(situacaoDe(c, e));
export const pendentesDoAgente = (e: Estado) => COMPRAS_AGENTE.filter((c) => esperaDecisao(c, e));
export const totalDaCompra = (c: CompraAgente) => c.precoCentavos * c.qtd;
export const nomeDaCompra = (c: CompraAgente) => itemDoCatalogo(c.item)!.nome;
export const pedidoDaCompra = (c: CompraAgente) => `OC-AG-${c.numero}`;

/* ---------- Relatórios ---------- */

export type Formato = "auto" | "painel" | "slides";
export type BlocoRelatorio =
  | { tipo: "numeros"; titulo: string; itens: { nome: string; valor: string }[] }
  | { tipo: "barras" | "colunas"; titulo: string; itens: { nome: string; valor: string; fracao: number }[] };
export type Relatorio = { titulo: string; formato: "painel" | "slides"; recorte: string | null; blocos: BlocoRelatorio[] };

const t = nexoDemo.relatorios;

/** Os nomes que a pessoa usa para cada valor filtrável ("TI", "manutenção", "Alfa"). */
function lerFiltro(n: string): Filtro {
  const palavras = n.split(" ");
  const filtro: Filtro = {};
  for (const d of ["categoria", "unidade", "fornecedor"] as const) {
    const achado = VALORES[d].find((v) => {
      const [primeira] = semAcento(v).split(" ");
      /* "Matriz", "Filial" e "Outros" abrem mais de um nome: aí vale o nome inteiro. */
      return ["filial", "outros", "matriz", "cd"].includes(primeira) ? n.includes(semAcento(v)) : palavras.includes(primeira) || palavras.includes(primeira.replace(/s$/, ""));
    });
    if (achado) filtro[d] = achado;
  }
  return filtro;
}

const PEDE: Record<Dimensao, string[]> = {
  categoria: ["categoria", "concentrad", "concentra"],
  fornecedor: ["fornecedor", "concentrad", "concentra"],
  unidade: ["unidade", "filial", "planta"],
  mes: ["mes", "mensal", "evolucao", "tendencia"],
};

export function gerarRelatorio(pedido: string, formato: Formato = "auto"): Relatorio {
  const n = semAcento(pedido);
  const filtro = lerFiltro(n);
  const r = recortar(filtro);
  const fim: Relatorio["formato"] = formato === "auto" ? (/\b(slides?|apresentac\w*|diretoria)\b/.test(n) ? "slides" : "painel") : formato;
  const compradores = /\b(comprador\w*|quem compra|equipe)\b/.test(n);
  const pedidas = (Object.keys(PEDE) as Dimensao[]).filter((d) => !filtro[d] && PEDE[d].some((k) => n.includes(k)));
  /* Sem recorte nomeado no pedido, a visão executiva: categoria, mês e fornecedor. */
  const dims = pedidas.length > 0 || compradores ? pedidas : (["categoria", "mes", "fornecedor"] as Dimensao[]).filter((d) => !filtro[d]);
  const maiorMes = lider(r, "mes");
  const numeros: BlocoRelatorio = {
    tipo: "numeros",
    titulo: t.kpis.total,
    itens: [
      { nome: t.kpis.total, valor: milhoes(r.total) },
      { nome: t.kpis.cotado, valor: porcento(1 - r.semCotacao / r.total) },
      { nome: t.kpis.maior, valor: `${maiorMes.nome}, ${milhoes(maiorMes.centavos)}` },
    ],
  };
  const bloco = (d: Dimensao): BlocoRelatorio => {
    const l = lider(r, d);
    const maior = Math.max(...r.por[d].map((f) => f.centavos));
    return {
      tipo: d === "mes" ? "colunas" : "barras",
      titulo: d === "mes" ? t.frases.mes(l.nome, milhoes(l.centavos)) : t.frases[d](l.nome, porcento(l.fracao)),
      itens: r.por[d].map((f) => ({ nome: f.nome, valor: d === "mes" ? milhoes(f.centavos) : `${milhoes(f.centavos)} · ${porcento(f.fracao)}`, fracao: f.centavos / maior })),
    };
  };
  const blocos: BlocoRelatorio[] = compradores && Object.keys(filtro).length === 0 ? [] : [numeros];
  if (compradores) {
    const ordem = [...SALA.compradores].sort((a, b) => b.saving - a.saving);
    blocos.push({ tipo: "barras", titulo: t.frases.comprador(ordem[0].nome, porcento(ordem[0].saving)), itens: ordem.map((c) => ({ nome: `${c.nome} (${c.carteira})`, valor: porcento(c.saving), fracao: c.saving / ordem[0].saving })) });
  }
  blocos.push(...dims.map(bloco));
  const recorte = Object.values(filtro).join(" · ") || null;
  return { titulo: recorte ? t.titulos.recorte(recorte) : compradores ? t.titulos.compradores : fim === "slides" ? t.titulos.slides : t.titulos.executivo, formato: fim, recorte, blocos };
}
