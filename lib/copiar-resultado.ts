/**
 * O texto que o botão "Copiar resultado" leva para o WhatsApp ou o e-mail
 * (2026-12-25): a conta que a pessoa fez, as premissas e o endereço da
 * ferramenta. Funções puras; nada daqui é enviado para o servidor.
 */
import { site } from "@/lib/content";
import { pct, reais, type Regime } from "@/lib/reforma";
import { ROTA_ICMS } from "@/lib/ferramentas/rotas";

/** Endereço marcado, para o Analytics separar quem chegou por um resultado copiado. */
export function linkCopiado(caminho: string): string {
  const u = new URL(caminho, site.url);
  u.searchParams.set("utm_source", "copia");
  u.searchParams.set("utm_medium", "compartilhamento");
  return u.toString();
}

export function textoIcms(x: { ano: number; valor: number; icms: number; cbs: number; ibs: number; icmsSem: number; icmsCom: number; diferenca: number }): string {
  return [
    `ICMS com IBS e CBS na base, simulação para ${x.ano}`,
    `Compra de ${reais(x.valor)}, ICMS de ${pct(x.icms)}, CBS de ${pct(x.cbs)}, IBS de ${pct(x.ibs)}`,
    `ICMS sem IBS e CBS na base: ${reais(x.icmsSem)}`,
    `ICMS se IBS e CBS entrarem na base: ${reais(x.icmsCom)}`,
    `Diferença: ${reais(x.diferenca)} a mais`,
    "Se IBS e CBS entram na base do ICMS ainda é tema em discussão. Estimativa, sem valor de parecer fiscal.",
    "",
    `Faça a sua conta: ${linkCopiado(ROTA_ICMS)}`,
  ].join("\n");
}

export function textoComparacao(x: {
  ano: number;
  taxa: number;
  reducao: number;
  compradorCredita: boolean;
  resultados: { nome: string; regime: Regime; valor: number; credito: number; liquido: number; melhor: boolean; semPercentual: boolean }[];
  regimes: Record<Regime, string>;
  caminho: string;
}): string {
  return [
    `Comparação de cotações com o crédito de IBS e CBS, simulação para ${x.ano}`,
    `Alíquota considerada: ${pct(x.taxa)}${x.reducao ? ` (item com redução de ${x.reducao}%)` : ""}`,
    ...(x.compradorCredita ? [] : ["Comprador sem direito a crédito"]),
    ...x.resultados.flatMap((r) => [
      "",
      `${r.nome} (${x.regimes[r.regime]})${r.melhor ? ": melhor custo líquido" : ""}`,
      `Nota ${reais(r.valor)}, crédito ${reais(r.credito)}, custo líquido ${reais(r.liquido)}`,
      ...(r.semPercentual ? ["Percentual do Simples não informado: crédito contado como zero"] : []),
    ]),
    "",
    "Estimativa, sem valor de parecer fiscal.",
    `Faça a sua comparação: ${linkCopiado(x.caminho)}`,
  ].join("\n");
}

export function textoNcm(x: {
  ncm: string;
  codigo: string;
  descricao: string;
  tratamentos: { cClassTrib: string; cst: string; descricao: string; condicao: string; reducao: { cbs?: number; ibs?: number } }[];
  integral: { cClassTrib: string; cst: string };
  seletivo: boolean;
  caminho: string;
}): string {
  const itens = x.tratamentos.length
    ? x.tratamentos.flatMap((t) => [
        "",
        `cClassTrib ${t.cClassTrib} (CST ${t.cst}): redução de ${t.reducao.cbs ?? 0}% na CBS e ${t.reducao.ibs ?? 0}% no IBS`,
        t.descricao,
        ...(t.condicao ? [`Condição: ${t.condicao}`] : []),
      ])
    : ["", `Sem redução na tabela: cClassTrib ${x.integral.cClassTrib} (CST ${x.integral.cst})`];
  return [
    `NCM ${x.ncm}: ${x.descricao}`,
    ...itens,
    "",
    x.seletivo ? "Imposto Seletivo: este NCM aparece na lista" : "Imposto Seletivo: este NCM não aparece na lista",
    "",
    "Consulta informativa, sem valor de parecer fiscal.",
    `Consulta: ${linkCopiado(`${x.caminho}?ncm=${x.codigo}`)}`,
  ].join("\n");
}
