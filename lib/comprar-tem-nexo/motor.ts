import { ALCADAS, CATALOGO, FORNECEDORES, type ItemCatalogo } from "@/lib/nexo-demo/dados";

/**
 * As regras da página "Comprar tem Nexo" (/preview/comprar-tem-nexo,
 * 2026-12-22). O visitante fecha a planilha e o e-mail, entra no Nexo e faz UMA
 * compra inteira lá dentro: o pedido que ele escreve passa por triagem,
 * cotação, comparação, aprovação e ordem de compra. Tudo roda no navegador,
 * por regra, sem modelo de IA e sem servidor.
 *
 * Catálogo, fornecedores e alçadas são os do Nexo Demo (lib/nexo-demo/dados),
 * para quem sai daqui e abre a demo encontrar os mesmos nomes e preços. Só os
 * DADOS vêm de lá: importar `regras.ts` traria os textos da demo inteira.
 */

export type Campo = "quantidade" | "item" | "para" | "prazo";
export type Marca = { campo: Campo; ini: number; fim: number };
export type Leitura = {
  /** O texto lido, já aparado: é para ele que as marcas apontam. */
  texto: string;
  quantidade: number | null;
  item: ItemCatalogo | null;
  para: string | null;
  prazo: string | null;
  /** Trechos do texto que viraram campo, em ordem e sem sobreposição. */
  marcas: Marca[];
};

export type Proposta = {
  id: string;
  nome: string;
  curto: string;
  unitario: number;
  total: number;
  prazoDias: number;
  pagamentoDias: number;
};

export type Falta = "item" | "quantidade";
export type Simulacao = {
  texto: string;
  leitura: Leitura;
  item: ItemCatalogo;
  quantidade: number;
  /** Quem trabalha com o item recebe convite; um deles não responde. */
  convidados: { id: string; nome: string; curto: string }[];
  propostas: Proposta[];
};
export type Resultado = { ok: true; simulacao: Simulacao } | { ok: false; falta: Falta; leitura: Leitura };

export const CRITERIOS = ["preco", "prazo", "pagamento"] as const;
export type Criterio = (typeof CRITERIOS)[number];

export const QUANTIDADE_MAX = 9999;
export const PEDIDO_MAX = 120;

const CURTOS: Record<string, string> = { alfa: "Alfa", horizonte: "Horizonte", prisma: "Prisma", nortesul: "Norte Sul" };

/** Minúsculas e sem acento, com o MESMO comprimento: as posições valem no texto original. */
function achatar(texto: string): string {
  let saida = "";
  for (const unidade of texto.split("")) {
    const base = unidade.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    saida += base.length === 1 ? base : unidade;
  }
  return saida;
}

const POR_EXTENSO: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
  doze: 12, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, cem: 100,
};

/** Número que descreve o item ou a data ("14 polegadas", "dia 20") não é quantidade. */
const DEPOIS_NAO_E_QUANTIDADE = /^\s*(polegadas?\b|"|”|gb\b|tb\b|kg\b|ml\b|mm\b|cm\b|anos?\b|%|º|\/|resmas?\b|dias?\b)/;

function acharQuantidade(n: string, inicioItem: number | null): { valor: number; ini: number; fim: number } | null {
  for (const m of n.matchAll(/\d+(?:\.\d{3})*/g)) {
    const ini = m.index;
    const fim = ini + m[0].length;
    if (ini > 0 && /[a-z0-9-]/.test(n[ini - 1])) continue; // A4, NR-35, i7
    if (/\b(?:dia|ate|ate o dia|nr)\s*$/.test(n.slice(0, ini))) continue;
    const depois = n.slice(fim);
    if (DEPOIS_NAO_E_QUANTIDADE.test(depois)) continue;
    if (m[0] === "24" && /^\s*h(oras?)?\b/.test(depois)) continue; // posto 24 horas
    const valor = Number(m[0].replace(/\./g, ""));
    if (valor >= 1) return { valor: Math.min(valor, QUANTIDADE_MAX), ini, fim };
  }
  if (inicioItem === null) return null;
  // A palavra-número mais perto do item, até três palavras antes dele.
  for (const m of [...n.slice(0, inicioItem).matchAll(/\b[a-z]+\b/g)].slice(-3).reverse()) {
    const valor = POR_EXTENSO[m[0]];
    if (valor) return { valor, ini: m.index, fim: m.index + m[0].length };
  }
  return null;
}

function acharItem(n: string): { item: ItemCatalogo; ini: number; fim: number } | null {
  let melhor: { item: ItemCatalogo; ini: number } | null = null;
  for (const item of CATALOGO) {
    for (const chave of item.chaves) {
      const m = n.match(new RegExp(`\\b${chave}`));
      if (m && m.index !== undefined && (melhor === null || m.index < melhor.ini)) melhor = { item, ini: m.index };
    }
  }
  if (!melhor) return null;
  // Frete tem origem e destino ("de SP para MG"): o "para" faz parte do item.
  const parada = melhor.item.id === "frete" ? /[,.;]|\s(?:ate|em)\s/ : /[,.;]|\s(?:para|pra|ate|em|no|na|por|com|durante)\s/;
  const resto = n.slice(melhor.ini);
  const corte = resto.search(parada);
  return { ...melhor, fim: melhor.ini + (corte === -1 ? resto.trimEnd().length : corte) };
}

/** O que a triagem entende de um texto livre. */
export function ler(texto: string): Leitura {
  const t = texto.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, PEDIDO_MAX);
  const n = achatar(t);
  const marcas: Marca[] = [];
  const item = acharItem(n);
  if (item) marcas.push({ campo: "item", ini: item.ini, fim: item.fim });
  const quantidade = acharQuantidade(n, item?.ini ?? null);
  if (quantidade && !(item && quantidade.ini >= item.ini && quantidade.ini < item.fim)) {
    marcas.push({ campo: "quantidade", ini: quantidade.ini, fim: quantidade.fim });
  }

  const depoisDoItem = item?.fim ?? 0;
  let para: string | null = null;
  const mPara = n.slice(depoisDoItem).match(/\b(?:para|pra)\s+(?:(?:o|a|os|as)\s+)?([^,.;]+?)(?=\s+(?:ate|em|com)\b|[,.;]|\s*$)/);
  if (mPara && mPara.index !== undefined && mPara[1].length > 1) {
    const fim = depoisDoItem + mPara.index + mPara[0].length;
    const ini = fim - mPara[1].length;
    para = t.slice(ini, fim);
    marcas.push({ campo: "para", ini, fim });
  }

  let prazo: string | null = null;
  const mPrazo = n.match(/\bate\s+(?:(?:o|a)\s+)?([^,.;]+)/) ?? n.match(/\bem\s+(\d+\s+dias?(?:\s+uteis)?)/) ?? n.match(/\b(urgente)\b/);
  if (mPrazo && mPrazo.index !== undefined) {
    const fim = mPrazo.index + mPrazo[0].trimEnd().length;
    const ini = fim - mPrazo[1].trimEnd().length;
    prazo = t.slice(ini, fim);
    marcas.push({ campo: "prazo", ini, fim });
  }

  marcas.sort((a, b) => a.ini - b.ini);
  const semSobra = marcas.filter((m, i) => i === 0 || m.ini >= marcas[i - 1].fim);
  return { texto: t, quantidade: quantidade?.valor ?? null, item: item?.item ?? null, para, prazo, marcas: semSobra };
}

export function simular(texto: string): Resultado {
  const leitura = ler(texto);
  const { item, quantidade } = leitura;
  if (!item) return { ok: false, falta: "item", leitura };
  if (!quantidade) return { ok: false, falta: "quantidade", leitura };

  const trabalham = FORNECEDORES.filter((f) => item.fornecedores[f.id]);
  const propostas = trabalham
    .filter((f) => f.id !== item.naoResponde)
    .map((f): Proposta => {
      const { fator, prazoDias } = item.fornecedores[f.id]!;
      const unitario = Math.round(item.referenciaCentavos * fator);
      return { id: f.id, nome: f.nome, curto: CURTOS[f.id], unitario, total: unitario * quantidade, prazoDias, pagamentoDias: parseInt(f.pagamento, 10) };
    });
  return {
    ok: true,
    simulacao: { texto: leitura.texto, leitura, item, quantidade, convidados: trabalham.map((f) => ({ id: f.id, nome: f.nome, curto: CURTOS[f.id] })), propostas },
  };
}

const VALOR: Record<Criterio, (p: Proposta) => number> = {
  preco: (p) => p.total,
  prazo: (p) => p.prazoDias,
  /* Mais dias para pagar é melhor: o sinal trocado mantém "menor vence". */
  pagamento: (p) => -p.pagamentoDias,
};

export type Posicao = { lugar: number; forca: number };

/**
 * Onde cada proposta fica num critério: `lugar` a partir de 0 e `forca` de 0
 * (a pior da mesa) a 1 (a melhor). A página desenha a força como o TAMANHO do
 * nome do fornecedor. No empate, ganha o menor preço.
 */
export function posicoes(propostas: Proposta[], criterio: Criterio): Record<string, Posicao> {
  const v = VALOR[criterio];
  const valores = propostas.map(v);
  const melhor = Math.min(...valores);
  const pior = Math.max(...valores);
  const ordem = [...propostas].sort((a, b) => v(a) - v(b) || a.total - b.total);
  return Object.fromEntries(ordem.map((p, lugar) => [p.id, { lugar, forca: melhor === pior ? 1 : (pior - v(p)) / (pior - melhor) }]));
}

export const menorPreco = (propostas: Proposta[]): Proposta => propostas.reduce((a, b) => (b.total < a.total ? b : a));

/** Índice da alçada que decide uma compra deste valor. */
export function alcadaDe(centavos: number): number {
  return ALCADAS.findIndex((a) => centavos <= a.ateCentavos);
}

/** Com centavos só quando eles existem ou quando o valor é pequeno. */
export function reais(centavos: number): string {
  const inteiro = centavos % 100 === 0 && centavos >= 100_000;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: inteiro ? 0 : 2, maximumFractionDigits: inteiro ? 0 : 2 }).format(centavos / 100);
}

/**
 * O pedido em poucas palavras, do jeito que a pessoa escreveu ("40 notebooks",
 * "limpeza predial por 12 meses"): entra no meio das frases da página.
 */
export function resumir({ texto, leitura }: Pick<Simulacao, "texto" | "leitura">): string {
  const uteis = leitura.marcas.filter((m) => m.campo === "item" || m.campo === "quantidade");
  if (uteis.length === 0) return texto;
  const ini = uteis[0].ini;
  let { fim } = uteis[uteis.length - 1];
  // Quantidade no fim leva a unidade junto: "por 12 meses".
  if (uteis[uteis.length - 1].campo === "quantidade") fim += texto.slice(fim).match(/^\s+[\p{L}]+/u)?.[0].length ?? 0;
  const trecho = texto.slice(ini, fim).trim();
  // Sigla continua em caixa alta; o resto entra em minúscula no meio da frase.
  return /^\p{Lu}\p{Ll}/u.test(trecho) ? trecho[0].toLowerCase() + trecho.slice(1) : trecho;
}
