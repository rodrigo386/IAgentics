import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { ArtigosRelacionados } from "@/components/sections/ArtigosRelacionados";
import { SecaoFaq } from "@/components/sections/Faq";
import { PaginaCompras } from "@/components/sections/nexo-paginas/Paginas";
import { JsonLd } from "@/components/seo/JsonLd";
import { nexoPaginas } from "@/lib/nexo-paginas";
import { faqJsonLd, nexoServicoJsonLd, ogDaPagina, trilhaDaPagina } from "@/lib/seo";
import { definirLingua, textosEm } from "@/lib/textos";

/**
 * /nexo/compras (2026-12-03): a página do Nexo Compras. Substituiu a /nexo,
 * que agora redireciona 301 para cá (next.config.mjs). Só em português
 * (decisão do Rodrigo: "sem inglês"); /en/nexo redireciona para /en.
 */
export const ROTA_NEXO_COMPRAS = "/nexo/compras";

export const metadataNexoCompras: Metadata = {
  title: nexoPaginas.meta.titulo,
  description: nexoPaginas.meta.descricao,
  alternates: { canonical: ROTA_NEXO_COMPRAS },
  openGraph: ogDaPagina(ROTA_NEXO_COMPRAS, nexoPaginas.meta.og, nexoPaginas.meta.descricao),
};

export function PaginaNexoCompras() {
  definirLingua("pt");
  const { nexoPage, nav } = textosEm("pt");
  return (
    <>
      <JsonLd dados={nexoServicoJsonLd({ titulo: nexoPaginas.meta.titulo, descricao: nexoPaginas.meta.descricao }, "pt")} />
      <JsonLd dados={trilhaDaPagina(nav.links, ROTA_NEXO_COMPRAS, "pt")} />
      <JsonLd dados={faqJsonLd(nexoPage.faq.itens)} />
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <PaginaCompras />
        <SecaoFaq eyebrow={nexoPage.faq.eyebrow} titulo={nexoPage.faq.titulo} itens={nexoPage.faq.itens} />
        <ArtigosRelacionados pagina="nexo" />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
