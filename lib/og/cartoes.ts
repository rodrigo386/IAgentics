import "server-only";
import { diagnose, ferramentas, imagensOg } from "@/lib/content";
import { consultar, formatarNcm } from "@/lib/consulta-ncm";
import { calcularIcms } from "@/lib/ferramentas/icms";
import { aliquotasDoAno, calcular, CBS_REFERENCIA, IBS_REFERENCIA, reais } from "@/lib/reforma";

/**
 * O que vai à direita de cada imagem de compartilhamento.
 *
 * Os números dos cartões saem das contas das próprias ferramentas: se a
 * alíquota ou a tabela da Receita mudar, a imagem acompanha no próximo build
 * (suba a VERSAO_DESENHO em lib/og/imagens.ts para o endereço mudar junto).
 */

/** Telas do Nexo e fotos, por página. `largura` é a da imagem no cartão; o que passa da borda some.
 *  As da demonstração só existem para isto, por isso ficam fora de public/.
 *  `recorte` usa só um pedaço do arquivo, em pixels dele: a tela inteira fica miúda no celular. */
export const FOTOS: Record<string, { arquivo: string; largura: number; altura: number; recorte?: { left: number; top: number; width: number; height: number } }> = {
  "nexo-compras": { arquivo: "public/nexo/telas/compras-cotacoes-v3.jpg", largura: 760, altura: 480, recorte: { left: 22, top: 180, width: 950, height: 600 } },
  "nexo-gestao-de-ativos": { arquivo: "public/nexo/telas/ativos-custo-v1.jpg", largura: 800, altura: 477 },
  "nexo-demo": { arquivo: "app/og/_fotos/demo-mapa-pt-v1.jpg", largura: 800, altura: 480 },
  "en-nexo-demo": { arquivo: "app/og/_fotos/demo-mapa-en-v1.jpg", largura: 800, altura: 480 },
  academy: { arquivo: "public/academy-formacao.jpg", largura: 630, altura: 630 },
  "en-academy": { arquivo: "public/academy-formacao.jpg", largura: 630, altura: 630 },
};

/** Capas de cursos que já estão abertos, para a /cursos. */
export const CAPAS = ["public/vitrine/okr.jpg", "public/vitrine/fundamentos-de-ia-para-negocios.jpg", "public/vitrine/power-bi-na-pratica.jpg"];

export type Cartao = { exemplo: string; linhas: { nome: string; valor: string }[] };

const ANO = 2027;
const t = imagensOg.ferramentas;
const pares = (l: ReadonlyArray<readonly [string, string]>) => l.map(([nome, valor]) => ({ nome, valor }));
const juntar = (nomes: readonly string[], valores: string[]) => nomes.map((nome, i) => ({ nome, valor: valores[i] }));

function calculadora(): Cartao {
  const { resultados } = calcular({
    ano: ANO, reducao: 0, compradorCredita: true, cbsRef: CBS_REFERENCIA, ibsRef: IBS_REFERENCIA, vezesPorAno: null,
    cotacoes: [{ nome: "", regime: "regular", valor: 10_000, percentualSimples: null }],
  });
  const [r] = resultados;
  return { exemplo: t.calculadora.exemplo(ANO), linhas: juntar(t.calculadora.linhas, [reais(r.valor), reais(r.credito), reais(r.liquido)]) };
}

function icms(): Cartao {
  const { cbs, ibs } = aliquotasDoAno(ANO);
  const r = calcularIcms({ valor: 1_000, icms: 18, cbs, ibs });
  return { exemplo: t.icms.exemplo(reais(1_000), 18, ANO), linhas: juntar(t.icms.linhas, [reais(r.icmsSem), reais(r.icmsCom), reais(r.diferenca)]) };
}

function consulta(): Cartao {
  const ncm = "34011190";
  const tratamento = consultar(ncm)?.tratamentos[0];
  if (!tratamento) throw new Error(`Imagem da consulta: o NCM ${ncm} ficou sem tratamento na tabela da Receita.`);
  return { exemplo: t.consulta.exemplo, linhas: juntar(t.consulta.linhas, [formatarNcm(ncm), tratamento.cClassTrib, `${tratamento.reducao.cbs ?? 0}%`]) };
}

export function cartaoDa(id: string): Cartao | null {
  switch (id) {
    case "calculadora-reforma": return calculadora();
    case "consulta-ncm": return consulta();
    case "icms-ibs-cbs": return icms();
    case "raio-x-do-gasto": return { exemplo: t.raioX.exemplo, linhas: pares(t.raioX.linhas) };
    case "pedido-de-cotacao": return { exemplo: t.pedido.exemplo, linhas: t.pedido.linhas.map((nome) => ({ nome, valor: "" })) };
    case "diagnose-compras": return { exemplo: t.diagnose.exemplo, linhas: diagnose.capa.fatos.map((x) => ({ nome: x.rotulo[0].toUpperCase() + x.rotulo.slice(1), valor: x.valor })) };
    case "ferramentas": return { exemplo: "", linhas: ferramentas.indice.itens.map((i) => ({ nome: i.titulo, valor: "" })) };
    default: return null;
  }
}
