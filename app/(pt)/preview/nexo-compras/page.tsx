import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { ArtigosRelacionados } from "@/components/sections/ArtigosRelacionados";
import { SecaoFaq } from "@/components/sections/Faq";
import { PaginaComprasNova } from "@/components/sections/nexo-paginas/Paginas";
import { definirLingua, textosEm } from "@/lib/textos";

/**
 * PRÉVIA da página do Nexo Compras reorganizada (2026-12-03). As travas de
 * toda prévia: noindex, /preview/ no Disallow, fora do sitemap, sem link no
 * site, sem canonical, fora do contador de visitas.
 */
export const metadata: Metadata = { title: "Prévia: Nexo Compras reorganizada", robots: { index: false, follow: false } };

export default function PreviaNexoCompras() {
  definirLingua("pt");
  const { nexoPage } = textosEm("pt");
  return (
    <>
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <PaginaComprasNova />
        <SecaoFaq eyebrow={nexoPage.faq.eyebrow} titulo={nexoPage.faq.titulo} itens={nexoPage.faq.itens} />
        <ArtigosRelacionados pagina="nexo" />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
