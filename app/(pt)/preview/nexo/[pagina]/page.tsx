import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { SecaoFaq } from "@/components/sections/Faq";
import { PaginaAtivos, PaginaCompras } from "@/components/sections/nexo-cenarios/Paginas";
import { SeletorCenario } from "@/components/sections/nexo-cenarios/Pecas";
import { definirLingua, textosEm } from "@/lib/textos";

/**
 * PRÉVIA das duas páginas do Nexo (2026-12-03, decisão do Rodrigo depois de
 * ver três cenários: o desenho do cenário 3, "uma para Compras e outra para
 * Gestão de Ativos"). As travas de toda prévia: noindex aqui, /preview/ no
 * Disallow do robots.txt, fora do sitemap, sem link no site e fora do
 * contador de visitas. Sem canonical.
 */
export const dynamicParams = false;

const PAGINAS = {
  compras: { Conteudo: PaginaCompras, titulo: "Prévia: Nexo Compras", faq: true },
  "gestao-de-ativos": { Conteudo: PaginaAtivos, titulo: "Prévia: Nexo Gestão de Ativos", faq: false },
} as const;

export function generateStaticParams() {
  return Object.keys(PAGINAS).map((pagina) => ({ pagina }));
}

type Props = { params: Promise<{ pagina: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = PAGINAS[(await params).pagina as keyof typeof PAGINAS];
  return { title: p?.titulo, robots: { index: false, follow: false } };
}

export default async function PreviaNexo({ params }: Props) {
  const { pagina } = await params;
  const p = PAGINAS[pagina as keyof typeof PAGINAS];
  if (!p) notFound();
  definirLingua("pt");
  const { nexoPage } = textosEm("pt");
  return (
    <>
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <SeletorCenario atual={`/preview/nexo/${pagina}`} />
        <p.Conteudo />
        {/* A FAQ atual é toda de Compras; a de Ativos espera o material. */}
        {p.faq ? <SecaoFaq eyebrow={nexoPage.faq.eyebrow} titulo={nexoPage.faq.titulo} itens={nexoPage.faq.itens} /> : null}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
