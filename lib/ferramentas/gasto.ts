/**
 * Raio-x do gasto (2026-12-03): a curva ABC de um relatório de compras, por
 * fornecedor e por item, sem servidor e sem IA. O navegador lê o texto
 * colado ou o CSV, acha as colunas pelo título, soma e classifica.
 *
 * Regras que merecem estar escritas:
 * - Classe A: o fornecedor (ou item) em que o acumulado ANTES dele ainda é
 *   menor que 80% do total; B até 95%; C o resto. O primeiro é sempre A.
 * - Valor zero ou negativo (estorno, devolução) sai da conta e é contado em
 *   `descartadas`: a curva é do gasto, não do saldo.
 * - Nome de fornecedor é comparado sem acento, sem pontuação e sem o sufixo
 *   societário (LTDA, S/A, ME...), para "Alfa Ltda." e "ALFA" serem um só.
 * - A diferença de preço entre fornecedores só existe quando TODAS as linhas
 *   do item trazem quantidade: preço unitário = valor / quantidade, e a
 *   diferença é quanto sairia a menos se tudo fosse pago ao menor preço
 *   unitário pago no período. É um teto de conversa, não uma promessa.
 */

export const LIMITE_LINHAS = 20000;

export type Linha = { fornecedor: string; item: string; valor: number; quantidade: number | null };

export type Colunas = { fornecedor: string; item: string | null; valor: string; quantidade: string | null };

export type Leitura =
  | { ok: true; linhas: Linha[]; descartadas: number; colunas: Colunas }
  | { ok: false; erro: "vazio" | "colunas" | "limite" | "sem_valor"; faltam: ("fornecedor" | "valor")[] };

/** Número escrito à brasileira ("R$ 1.234,56") ou à americana ("1234.56"). */
export function numeroBr(bruto: string): number | null {
  let s = bruto.replace(/R\$|\s| /g, "");
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  if (s.startsWith("-")) {
    neg = true;
    s = s.slice(1);
  }
  if (!/^[\d.,]+$/.test(s)) return null;
  const virg = s.lastIndexOf(",");
  const pto = s.lastIndexOf(".");
  if (virg >= 0 && pto >= 0) {
    // O último separador é o decimal.
    s = virg > pto ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (virg >= 0) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (pto >= 0) {
    // Só ponto: "1.300" e "12.345.678" são milhares; "1300.50" e "0.5" são decimais.
    s = /^\d{1,3}(\.\d{3})+$/.test(s) ? s.replace(/\./g, "") : s;
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}

/** Divide o texto em linhas de células, com aspas e o separador que mais aparece no cabeçalho. */
export function lerTabela(texto: string): string[][] {
  const limpo = texto.replace(/^﻿/, "").replace(/\r\n?/g, "\n").trim();
  if (!limpo) return [];
  const primeira = limpo.split("\n", 1)[0];
  const sep = primeira.includes("\t") ? "\t" : primeira.includes(";") ? ";" : ",";
  const linhas: string[][] = [];
  let celula = "";
  let linha: string[] = [];
  let aspas = false;
  for (let i = 0; i < limpo.length; i++) {
    const c = limpo[i];
    if (aspas) {
      if (c === '"' && limpo[i + 1] === '"') {
        celula += '"';
        i++;
      } else if (c === '"') aspas = false;
      else celula += c;
    } else if (c === '"') aspas = true;
    else if (c === sep) {
      linha.push(celula.trim());
      celula = "";
    } else if (c === "\n") {
      linha.push(celula.trim());
      linhas.push(linha);
      linha = [];
      celula = "";
    } else celula += c;
  }
  linha.push(celula.trim());
  linhas.push(linha);
  return linhas.filter((l) => l.some((c) => c !== ""));
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const chaveCabecalho = (s: string) => semAcento(s).toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

function acharColuna(cab: string[], padrao: RegExp, preferido?: RegExp, evitar?: RegExp): number {
  const chaves = cab.map(chaveCabecalho);
  const candidatos = chaves.map((c, i) => ({ c, i })).filter(({ c }) => padrao.test(c) && !(evitar && evitar.test(c)));
  if (!candidatos.length) return -1;
  const melhor = preferido ? candidatos.find(({ c }) => preferido.test(c)) : undefined;
  return (melhor ?? candidatos[0]).i;
}

export function acharColunas(cab: string[]) {
  return {
    fornecedor: acharColuna(cab, /(fornecedor|supplier|vendor|razao social|favorecido|empresa)/),
    item: acharColuna(cab, /(descri|item|produto|material|servico|mercadoria)/, /descri/),
    valor: acharColuna(cab, /(valor|total|vlr|montante|amount|gasto)/, /total/, /(unit|unid)/),
    quantidade: acharColuna(cab, /(quant|qtd|qtde|qty)/),
  };
}

export function lerLinhas(texto: string): Leitura {
  const tabela = lerTabela(texto);
  if (tabela.length < 2) return { ok: false, erro: "vazio", faltam: [] };
  const cab = tabela[0];
  const col = acharColunas(cab);
  const faltam: ("fornecedor" | "valor")[] = [];
  if (col.fornecedor < 0) faltam.push("fornecedor");
  if (col.valor < 0) faltam.push("valor");
  if (faltam.length) return { ok: false, erro: "colunas", faltam };
  const dados = tabela.slice(1);
  if (dados.length > LIMITE_LINHAS) return { ok: false, erro: "limite", faltam: [] };

  const linhas: Linha[] = [];
  let descartadas = 0;
  for (const l of dados) {
    const valor = numeroBr(l[col.valor] ?? "");
    const fornecedor = (l[col.fornecedor] ?? "").trim();
    if (valor === null || valor <= 0 || !fornecedor) {
      descartadas++;
      continue;
    }
    const qtd = col.quantidade >= 0 ? numeroBr(l[col.quantidade] ?? "") : null;
    linhas.push({
      fornecedor,
      item: col.item >= 0 ? (l[col.item] ?? "").trim() : "",
      valor,
      quantidade: qtd !== null && qtd > 0 ? qtd : null,
    });
  }
  if (!linhas.length) return { ok: false, erro: "sem_valor", faltam: [] };
  return {
    ok: true,
    linhas,
    descartadas,
    colunas: {
      fornecedor: cab[col.fornecedor],
      item: col.item >= 0 ? cab[col.item] : null,
      valor: cab[col.valor],
      quantidade: col.quantidade >= 0 ? cab[col.quantidade] : null,
    },
  };
}

const SUFIXOS = new Set(["ltda", "sa", "s", "a", "me", "epp", "eireli", "cia", "mei", "ss"]);

export function chaveFornecedor(nome: string): string {
  const palavras = semAcento(nome).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  while (palavras.length > 1 && SUFIXOS.has(palavras[palavras.length - 1])) palavras.pop();
  return palavras.join(" ");
}

export function chaveItem(descricao: string): string {
  return semAcento(descricao).toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

export type Classe = "A" | "B" | "C";

export type Grupo = { nome: string; valor: number; linhas: number; parte: number; acumulado: number; classe: Classe };

export type ResumoClasse = { quantidade: number; valor: number; parte: number };

export type ItemEmVarios = {
  item: string;
  valor: number;
  fornecedores: { nome: string; valor: number; precoUnitario: number | null }[];
  /** Quanto sairia a menos pagando tudo ao menor preço unitário; null sem quantidade em todas as linhas. */
  diferenca: number | null;
};

export type Analise = {
  total: number;
  linhas: number;
  fornecedores: Grupo[];
  itens: Grupo[];
  porClasseFornecedor: Record<Classe, ResumoClasse>;
  porClasseItem: Record<Classe, ResumoClasse>;
  /** Nomes escritos de jeitos diferentes que viraram um fornecedor só. */
  fornecedoresMesclados: number;
  /** Fornecedores da classe C: quantos são e quanto do gasto somam. */
  cauda: { quantidade: number; parte: number; proporcao: number };
  itensEmVariosFornecedores: ItemEmVarios[];
  temItem: boolean;
};

function classificar(mapa: Map<string, { nome: string; valor: number; linhas: number }>, total: number): { grupos: Grupo[]; resumo: Record<Classe, ResumoClasse> } {
  const ordenados = [...mapa.values()].sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"));
  const resumo: Record<Classe, ResumoClasse> = { A: { quantidade: 0, valor: 0, parte: 0 }, B: { quantidade: 0, valor: 0, parte: 0 }, C: { quantidade: 0, valor: 0, parte: 0 } };
  let antes = 0;
  const grupos = ordenados.map((g) => {
    const classe: Classe = antes / total < 0.8 ? "A" : antes / total < 0.95 ? "B" : "C";
    antes += g.valor;
    resumo[classe].quantidade++;
    resumo[classe].valor += g.valor;
    return { ...g, parte: g.valor / total, acumulado: antes / total, classe };
  });
  for (const c of ["A", "B", "C"] as const) resumo[c].parte = resumo[c].valor / total;
  return { grupos, resumo };
}

export function analisar(linhas: Linha[]): Analise {
  const total = linhas.reduce((s, l) => s + l.valor, 0);
  const forn = new Map<string, { nome: string; valor: number; linhas: number }>();
  const nomesBrutos = new Set<string>();
  const itens = new Map<string, { nome: string; valor: number; linhas: number }>();
  const temItem = linhas.some((l) => l.item !== "");

  const porItem = new Map<string, { nome: string; linhas: Linha[] }>();
  for (const l of linhas) {
    nomesBrutos.add(l.fornecedor);
    const kf = chaveFornecedor(l.fornecedor);
    const f = forn.get(kf) ?? { nome: l.fornecedor, valor: 0, linhas: 0 };
    f.valor += l.valor;
    f.linhas++;
    forn.set(kf, f);
    if (l.item) {
      const ki = chaveItem(l.item);
      if (!ki) continue;
      const i = itens.get(ki) ?? { nome: l.item, valor: 0, linhas: 0 };
      i.valor += l.valor;
      i.linhas++;
      itens.set(ki, i);
      const p = porItem.get(ki) ?? { nome: l.item, linhas: [] };
      p.linhas.push(l);
      porItem.set(ki, p);
    }
  }

  const f = classificar(forn, total);
  const totalItens = [...itens.values()].reduce((s, g) => s + g.valor, 0);
  const i = totalItens > 0 ? classificar(itens, totalItens) : { grupos: [], resumo: { A: { quantidade: 0, valor: 0, parte: 0 }, B: { quantidade: 0, valor: 0, parte: 0 }, C: { quantidade: 0, valor: 0, parte: 0 } } };

  const emVarios: ItemEmVarios[] = [];
  for (const { nome, linhas: ls } of porItem.values()) {
    const porForn = new Map<string, { nome: string; valor: number; qtd: number; semQtd: boolean }>();
    for (const l of ls) {
      const k = chaveFornecedor(l.fornecedor);
      const x = porForn.get(k) ?? { nome: l.fornecedor, valor: 0, qtd: 0, semQtd: false };
      x.valor += l.valor;
      if (l.quantidade === null) x.semQtd = true;
      else x.qtd += l.quantidade;
      porForn.set(k, x);
    }
    if (porForn.size < 2) continue;
    const lista = [...porForn.values()].sort((a, b) => b.valor - a.valor);
    const completo = lista.every((x) => !x.semQtd && x.qtd > 0);
    const unit = (x: (typeof lista)[number]) => (completo ? x.valor / x.qtd : null);
    const menor = completo ? Math.min(...lista.map((x) => x.valor / x.qtd)) : 0;
    emVarios.push({
      item: nome,
      valor: lista.reduce((s, x) => s + x.valor, 0),
      fornecedores: lista.map((x) => ({ nome: x.nome, valor: x.valor, precoUnitario: unit(x) })),
      diferenca: completo ? lista.reduce((s, x) => s + (x.valor / x.qtd - menor) * x.qtd, 0) : null,
    });
  }
  emVarios.sort((a, b) => (b.diferenca ?? -1) - (a.diferenca ?? -1) || b.valor - a.valor);

  return {
    total,
    linhas: linhas.length,
    fornecedores: f.grupos,
    itens: i.grupos,
    porClasseFornecedor: f.resumo,
    porClasseItem: i.resumo,
    fornecedoresMesclados: nomesBrutos.size - forn.size,
    cauda: { quantidade: f.resumo.C.quantidade, parte: f.resumo.C.parte, proporcao: f.grupos.length ? f.resumo.C.quantidade / f.grupos.length : 0 },
    itensEmVariosFornecedores: emVarios.slice(0, 10),
    temItem,
  };
}
