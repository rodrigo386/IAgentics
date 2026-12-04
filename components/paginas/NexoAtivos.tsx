import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { SecaoFaq } from "@/components/sections/Faq";
import { PaginaAtivos } from "@/components/sections/nexo-paginas/Paginas";
import { JsonLd } from "@/components/seo/JsonLd";
import { nexoPaginas } from "@/lib/nexo-paginas";
import { faqJsonLd, nexoServicoJsonLd, ogDaPagina, trilhaJsonLd } from "@/lib/seo";
import { definirLingua } from "@/lib/textos";

/**
 * /nexo/gestao-de-ativos (2026-12-03): a página do Nexo Gestão de Ativos,
 * promovida da prévia por pedido do Rodrigo ("publica"). Só em português.
 * A FAQ é a própria da página (nexoPaginas.gestaoAtivos.faq), com o FAQPage.
 */
export const ROTA_NEXO_ATIVOS = "/nexo/gestao-de-ativos";

const { meta } = nexoPaginas.gestaoAtivos;

export const metadataNexoAtivos: Metadata = {
  title: meta.titulo,
  description: meta.descricao,
  alternates: { canonical: ROTA_NEXO_ATIVOS },
  openGraph: ogDaPagina(ROTA_NEXO_ATIVOS, meta.og, meta.descricao),
};

export function PaginaNexoAtivos() {
  definirLingua("pt");
  return (
    <>
      <JsonLd
        dados={nexoServicoJsonLd(
          { titulo: meta.titulo, descricao: meta.descricao, nome: "Nexo Gestão de Ativos", caminho: ROTA_NEXO_ATIVOS, tipo: "Agentes de IA para gestão de ativos de TI" },
          "pt",
        )}
      />
      <JsonLd dados={trilhaJsonLd([{ nome: "Nexo Gestão de Ativos", caminho: ROTA_NEXO_ATIVOS }], "pt")} />
      <JsonLd dados={faqJsonLd(nexoPaginas.gestaoAtivos.faq.itens)} />
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <PaginaAtivos />
        <SecaoFaq eyebrow={nexoPaginas.gestaoAtivos.faq.eyebrow} titulo={nexoPaginas.gestaoAtivos.faq.titulo} itens={nexoPaginas.gestaoAtivos.faq.itens} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
