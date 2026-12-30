import { useLingua } from "@/lib/lingua-cliente";
import type { Lingua } from "@/lib/i18n";
import { dadoEm, dataCurta, dataHora, decimal, horaCurta, milhoes, porcento, reais, textosDemo } from "@/lib/nexo-demo/lingua";
import { codigoRc, itemDoCatalogo } from "@/lib/nexo-demo/regras";

const daLingua = (l: Lingua) => ({
  l,
  t: textosDemo(l),
  dado: (valor: string) => dadoEm(l, valor),
  nomeItem: (id: string) => dadoEm(l, itemDoCatalogo(id)!.nome),
  /** Só o código do centro de custo: "TI-001". */
  centroCurto: (centro: string) => dadoEm(l, centro).split(" · ")[0],
  codigoRc: (n?: string) => dadoEm(l, codigoRc(n)),
  reais: (centavos: number) => reais(centavos, l),
  porcento: (fracao: number) => porcento(fracao, l),
  milhoes: (centavos: number) => milhoes(centavos, l),
  decimal: (centavos: number) => decimal(centavos, l),
  dataCurta: (iso: string) => dataCurta(iso, l),
  horaCurta: (d: Date) => horaCurta(d, l),
  dataHora: (d: Date) => dataHora(d, l),
});
export type Demo = ReturnType<typeof daLingua>;
const DEMO: Record<Lingua, Demo> = { pt: daLingua("pt"), en: daLingua("en") };

/** Textos, dados e números da demonstração no idioma da página (/en/nexo/demo é inglês). */
export const useDemo = (): Demo => DEMO[useLingua()];
