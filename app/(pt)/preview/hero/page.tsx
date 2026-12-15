import type { Metadata } from "next";
import { PaginaHome } from "@/components/paginas/Home";
import { HeroPalco } from "@/components/sections/hero-palco/HeroPalco";

/**
 * PRÉVIA do hero da home no molde da exa.ai (2026-12-15, pedido do Rodrigo:
 * "na hero, quero fazer algo assim https://exa.ai/", "faça em preview").
 * A home inteira, só com o hero trocado. Travas de toda prévia: noindex aqui,
 * /preview/ no Disallow do robots.txt, fora do sitemap, sem link no site e
 * fora do contador de visitas. Sem canonical.
 * Aprovada: `HeroPalco` entra no lugar do `Hero` em PaginaHome (com o inglês
 * em lib/content-en e os textos por `textos()`), e esta rota sai.
 */
export const metadata: Metadata = {
  title: { absolute: "Prévia: hero da home" },
  robots: { index: false, follow: false },
};

export default function PreviaHome() {
  return <PaginaHome lingua="pt" hero={<HeroPalco />} />;
}
