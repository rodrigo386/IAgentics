import type { Metadata } from "next";
import { PaginaHome } from "@/components/paginas/Home";
import { HeroPalco } from "@/components/sections/hero-palco/HeroPalco";

/**
 * PRÉVIA da versão de fundo branco do hero no molde da exa.ai (2026-12-15,
 * pedido do Rodrigo: "faça uma versão de fundo branco"). Mesmas travas da
 * /preview/hero (noindex, fora do sitemap, sem link, sem canonical). Escolhida
 * uma das duas, a outra rota sai junto com esta.
 */
export const metadata: Metadata = {
  title: { absolute: "Prévia: hero da home (fundo branco)" },
  robots: { index: false, follow: false },
};

export default function PreviaHeroBranco() {
  return <PaginaHome lingua="pt" hero={<HeroPalco fundo="branco" />} />;
}
