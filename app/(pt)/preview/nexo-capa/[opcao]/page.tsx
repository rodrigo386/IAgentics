import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { PaginaCompras } from "@/components/sections/nexo-paginas/Paginas";
import { nexoPaginas } from "@/lib/nexo-paginas";
import { definirLingua } from "@/lib/textos";

/**
 * PRÉVIA da capa do Nexo Compras com filme (2026-12-03, pedido do Rodrigo:
 * "na hero, um vídeo estilizado do Nexo funcionando ao vivo"; pediu as opções
 * 1 e 3 em prévia). /preview/nexo-capa/1 = o filme numa janela inclinada;
 * /preview/nexo-capa/3 = o filme de fundo, com o verbo da vez aceso. As
 * travas de toda prévia: noindex, /preview/ no Disallow do robots.txt, fora
 * do sitemap, sem link no site, fora do contador de visitas, sem canonical.
 */
const OPCOES = { "1": "janela", "3": "fundo" } as const;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(OPCOES).map((opcao) => ({ opcao }));
export const metadata: Metadata = { title: `Prévia · ${nexoPaginas.meta.titulo}`, robots: { index: false, follow: false } };

export default async function PreviaCapa({ params }: { params: Promise<{ opcao: string }> }) {
  const variante = OPCOES[(await params).opcao as keyof typeof OPCOES];
  if (!variante) notFound();
  definirLingua("pt");
  return (
    <>
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <PaginaCompras capaFilme={variante} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
