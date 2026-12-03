import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { NexoCoverOrquestrador } from "@/components/sections/nexo/CoverOrquestrador";
import { NexoVideoComercial } from "@/components/sections/nexo/VideoComercial";
import { NexoAssurance } from "@/components/sections/nexo/Assurance";
import { NexoFluxoCompras } from "@/components/sections/nexo/FluxoCompras";
import { NexoDemoFaixa } from "@/components/sections/nexo/DemoFaixa";
import { NexoDifferentiators } from "@/components/sections/nexo/Differentiators";
import { NexoComparativo } from "@/components/sections/nexo/Comparativo";
import { Contact } from "@/components/sections/Contact";
import { ArtigosRelacionados } from "@/components/sections/ArtigosRelacionados";
import { Footer } from "@/components/Footer";
import { SecaoFaq } from "@/components/sections/Faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { alternatesDe, ogDaPagina, faqJsonLd, nexoServicoJsonLd, trilhaDaPagina } from "@/lib/seo";
import { definirLingua, textosEm } from "@/lib/textos";
import { rotaEm, type Lingua } from "@/lib/i18n";

/** /nexo e /en/nexo (2026-11-06). */
export function metadataNexo(lingua: Lingua): Metadata {
  const { paginas, nexoPage } = textosEm(lingua);
  return {
    title: paginas.nexo.titulo,
    description: nexoPage.hero.subtext,
    alternates: alternatesDe("/nexo", lingua),
    openGraph: ogDaPagina(rotaEm(lingua, "/nexo"), paginas.nexo.og, nexoPage.hero.subtext, lingua),
  };
}

export function PaginaNexo({ lingua }: { lingua: Lingua }) {
  definirLingua(lingua);
  const { nexoPage, paginas, nav } = textosEm(lingua);
  return (
    <>
      <JsonLd dados={nexoServicoJsonLd({ titulo: paginas.nexo.titulo, descricao: nexoPage.hero.subtext }, lingua)} />
      <JsonLd dados={trilhaDaPagina(nav.links, rotaEm(lingua, "/nexo"), lingua)} />
      <JsonLd dados={faqJsonLd(nexoPage.faq.itens)} />
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <NexoCoverOrquestrador />
        <NexoVideoComercial />
        {/* "Como o Nexo é construído" (as três camadas) saiu em 2026-12-02, a
            pedido do Rodrigo. O componente segue em nexo/Camadas.tsx e os
            textos em `nexoPage.camadas`, fora de uso. */}
        <NexoAssurance />
        <div id="fluxo-compras">
          <NexoFluxoCompras />
        </div>
        {/* A seção "Na prática" (Spend via NF e Orçamento) saiu em 2026-12-02,
            quando o Nexo ficou com dois módulos. O componente segue em
            components/sections/nexo/NaPratica.tsx, fora de uso. */}
        <NexoDemoFaixa />
        <NexoDifferentiators />
        <NexoComparativo />
        <SecaoFaq eyebrow={nexoPage.faq.eyebrow} titulo={nexoPage.faq.titulo} itens={nexoPage.faq.itens} />
        {lingua === "pt" ? <ArtigosRelacionados pagina="nexo" /> : null}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
