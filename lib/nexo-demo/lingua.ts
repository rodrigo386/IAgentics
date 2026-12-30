import { nexoDemo as en } from "@/lib/content-en/nexo-demo";
import type { Lingua, Traducao } from "@/lib/i18n";
import { numeroBr } from "@/lib/numero";
import { DADOS_EN } from "./ingles";
import { nexoDemo as pt } from "./textos";

/**
 * O idioma da demonstração (2026-12-30): textos, dados e números na língua da
 * página. As regras recebem `l` com "pt" de padrão; os componentes usam o
 * `useDemo()` (components/sections/nexo-demo/useDemo.ts), que junta tudo.
 */
export type TextosDemo = Traducao<typeof pt>;

export const textosDemo = (l: Lingua): TextosDemo => (l === "en" ? en : pt);

/** Um dado fictício (item, categoria, centro, urgência, código) como a página mostra. O que não está no dicionário, como nome de empresa, fica igual. */
export function dadoEm(l: Lingua, valor: string): string {
  if (l === "pt") return valor;
  return Object.hasOwn(DADOS_EN, valor) ? DADOS_EN[valor] : valor.replace(/^RC-/, "PR-").replace(/^OC-/, "PO-").replace(/^(\d+) dias$/, "$1 days");
}

const LOCAL: Record<Lingua, string> = { pt: "pt-BR", en: "en-US" };
const formatos = (l: Lingua) => ({
  reais: new Intl.NumberFormat(LOCAL[l], { style: "currency", currency: "BRL" }),
  porcento: new Intl.NumberFormat(LOCAL[l], { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  milhoes: new Intl.NumberFormat(LOCAL[l], { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 }),
});
const FORMATOS = { pt: formatos("pt"), en: formatos("en") };

export const reais = (centavos: number, l: Lingua = "pt") => FORMATOS[l].reais.format(centavos / 100);
export const porcento = (fracao: number, l: Lingua = "pt") => FORMATOS[l].porcento.format(fracao);
export const milhoes = (centavos: number, l: Lingua = "pt") => FORMATOS[l].milhoes.format(centavos / 100);
/** Número com duas casas e sem cifra, para campo e CSV: "6782,40" ou "6782.40". */
export const decimal = (centavos: number, l: Lingua = "pt") => (l === "en" ? (centavos / 100).toFixed(2) : (centavos / 100).toFixed(2).replace(".", ","));

const MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-01-15" → "15/01/2027" ou "Jan 15, 2027" (com o mês escrito, ninguém troca dia por mês). */
export function dataCurta(iso: string, l: Lingua = "pt"): string {
  if (l === "pt") return iso.split("-").reverse().join("/");
  const [ano, mes, dia] = iso.split("-");
  return `${MESES_EN[Number(mes) - 1]} ${Number(dia)}, ${ano}`;
}
export const horaCurta = (d: Date, l: Lingua = "pt") => d.toLocaleTimeString(LOCAL[l], { hour: "2-digit", minute: "2-digit" });
export const dataHora = (d: Date, l: Lingua = "pt") => (l === "en" ? `${dataCurta(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, l)}, ${horaCurta(d, l)}` : new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(d));

/** O número digitado. Em inglês a vírgula é de milhar ("1,300" = 1300); o resto `numeroBr` já lê. */
export function numeroEm(l: Lingua, bruto: string): number | null {
  return numeroBr(l === "en" ? bruto.replace(/\d{1,3}(?:,\d{3})+(?![\d,])/, (m) => m.replace(/,/g, "")) : bruto);
}
