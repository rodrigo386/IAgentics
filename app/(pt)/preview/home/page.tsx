import type { Metadata } from "next";
import { PaginaHome } from "@/components/paginas/Home";
import { SolucoesTres } from "@/components/sections/nexo-cenarios/Paginas";
import { SeletorCenario } from "@/components/sections/nexo-cenarios/Pecas";

/**
 * PRÉVIA da home com TRÊS soluções (2026-12-03, pedido do Rodrigo: "na
 * página inicial, incluímos os 2 + Academy na solução"). A home de verdade
 * com as soluções trocadas. Travas de prévia: noindex, fora do sitemap, sem
 * link no site, fora do contador de visitas, sem canonical.
 */
export const metadata: Metadata = { title: "Prévia: home com três soluções", robots: { index: false, follow: false } };

export default function PreviaHome() {
  return <PaginaHome lingua="pt" solucoes={<><div className="pt-16"><SeletorCenario atual="/preview/home" /></div><SolucoesTres /></>} />;
}
