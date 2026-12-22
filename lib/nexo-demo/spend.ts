import { SPEND } from "./dados";

/**
 * O gasto fictício em cubo (2026-12-22): categoria × fornecedor × unidade ×
 * mês, para o Spend Análise e o Agente de Relatórios filtrarem de verdade.
 * Os totais de `SPEND` (dados.ts) continuam mandando: cada par de dimensões
 * nasce de uma matriz de afinidades ajustada até as somas baterem com eles
 * (ajuste proporcional iterativo). Mudou um total lá, o cubo acompanha.
 */
export type Dimensao = "categoria" | "fornecedor" | "unidade" | "mes";
export type Filtro = Partial<Record<Dimensao, string>>;
export type Fatia = { nome: string; centavos: number; fracao: number };

const CATS = SPEND.categorias;
const FORNS = SPEND.fornecedores.map((f) => ({ nome: f.nome, centavos: f.centavos }));
const MESES = SPEND.meses.map(([nome, centavos]) => ({ nome, centavos }));
const UNIS = SPEND.unidades;

/** Quanto cada categoria pende para cada fornecedor, unidade e mês (linhas na ordem de `SPEND.categorias`). */
const AFINIDADE = {
  fornecedor: [
    [5, 1.5, 4, 1, 3],
    [1, 4, 1, 1.5, 5],
    [3, 2, 2, 3, 3],
    [0.5, 4, 3, 0.2, 5],
    [2, 1, 1, 4, 3],
    [2, 1, 1, 3, 5],
  ],
  unidade: [
    [5, 2, 1, 1.5],
    [1, 3, 5, 2],
    [4, 2, 1, 2],
    [6, 1, 0.5, 1],
    [1, 3, 4, 2],
    [1, 2, 4, 3],
  ],
  mes: [
    [2, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1, 1],
    [1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 3, 1, 1, 1, 1, 3, 1, 1, 1, 1, 1],
    [1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2],
    [2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2],
  ],
};

function ajustar(semente: number[][], linhas: number[], colunas: number[]): number[][] {
  const m = semente.map((l) => [...l]);
  for (let volta = 0; volta < 60; volta++) {
    m.forEach((l, i) => {
      const s = l.reduce((x, y) => x + y, 0);
      l.forEach((_, j) => (l[j] *= linhas[i] / s));
    });
    colunas.forEach((alvo, j) => {
      const s = m.reduce((x, l) => x + l[j], 0);
      m.forEach((l) => (l[j] *= alvo / s));
    });
  }
  return m;
}

const totais = CATS.map((c) => c.centavos);
const porForn = ajustar(AFINIDADE.fornecedor, totais, FORNS.map((x) => x.centavos));
const porUni = ajustar(AFINIDADE.unidade, totais, UNIS.map((x) => x.centavos));
const porMes = ajustar(AFINIDADE.mes, totais, MESES.map((x) => x.centavos));

type Fato = Record<Dimensao, string> & { centavos: number; semCotacao: number };
const FATOS: Fato[] = CATS.flatMap((c, i) =>
  FORNS.flatMap((f, j) =>
    UNIS.flatMap((u, k) =>
      MESES.map((m, l) => {
        const centavos = (porForn[i][j] * porUni[i][k] * porMes[i][l]) / totais[i] ** 2;
        return { categoria: c.nome, fornecedor: f.nome, unidade: u.nome, mes: m.nome, centavos, semCotacao: centavos * c.semCotacao };
      }),
    ),
  ),
);

export const VALORES: Record<Dimensao, string[]> = {
  categoria: CATS.map((x) => x.nome),
  fornecedor: FORNS.map((x) => x.nome),
  unidade: UNIS.map((x) => x.nome),
  mes: MESES.map((x) => x.nome),
};
/** "Outros 308 fornecedores" é a cauda somada: não concorre a maior fornecedor. */
export const CAUDA = FORNS[FORNS.length - 1].nome;

export type Recorte = { total: number; semCotacao: number; por: Record<Dimensao, Fatia[]> };

/**
 * O gasto do recorte. Cada gráfico ignora o filtro da própria dimensão (a
 * barra clicada fica marcada e as vizinhas continuam lá, para trocar), e o
 * total usa todos os filtros.
 */
export function recortar(filtro: Filtro = {}): Recorte {
  const passa = (f: Fato, menos?: Dimensao) => (Object.keys(filtro) as Dimensao[]).every((d) => d === menos || !filtro[d] || f[d] === filtro[d]);
  const fatias = (d: Dimensao): Fatia[] => {
    const soma = new Map(VALORES[d].map((n) => [n, 0]));
    for (const f of FATOS) if (passa(f, d)) soma.set(f[d], soma.get(f[d])! + f.centavos);
    const total = [...soma.values()].reduce((x, y) => x + y, 0);
    const lista = [...soma].map(([nome, centavos]) => ({ nome, centavos, fracao: total > 0 ? centavos / total : 0 }));
    return d === "mes" ? lista : lista.sort((a, b) => (a.nome === CAUDA ? 1 : b.nome === CAUDA ? -1 : b.centavos - a.centavos));
  };
  const dentro = FATOS.filter((f) => passa(f));
  return {
    total: dentro.reduce((s, f) => s + f.centavos, 0),
    semCotacao: dentro.reduce((s, f) => s + f.semCotacao, 0),
    por: { categoria: fatias("categoria"), fornecedor: fatias("fornecedor"), unidade: fatias("unidade"), mes: fatias("mes") },
  };
}

/** A maior fatia (a do filtro, quando a dimensão está filtrada). */
export function lider(r: Recorte, d: Dimensao, filtro: Filtro = {}): Fatia {
  const fixa = filtro[d] ? r.por[d].find((f) => f.nome === filtro[d]) : undefined;
  return fixa ?? r.por[d].filter((f) => f.nome !== CAUDA).reduce((m, f) => (f.centavos > m.centavos ? f : m));
}
