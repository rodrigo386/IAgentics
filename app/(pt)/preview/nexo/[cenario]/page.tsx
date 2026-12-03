import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Contact } from "@/components/sections/Contact";
import { SecaoFaq } from "@/components/sections/Faq";
import { CenarioDois, CenarioTres, CenarioUm } from "@/components/sections/nexo-cenarios/Cenarios";
import { SeletorCenario } from "@/components/sections/nexo-cenarios/Pecas";
import { nexoCenarios } from "@/lib/nexo-cenarios";
import { definirLingua, textosEm } from "@/lib/textos";

/**
 * PRÉVIA dos três cenários da nova /nexo (2026-12-03, pedido do Rodrigo:
 * "monta em preview os 3 cenários para eu comparar"). As travas de toda
 * prévia: noindex aqui, /preview/ no Disallow do robots.txt, fora do sitemap,
 * sem link no site e fora do contador de visitas. Sem canonical.
 */
export const dynamicParams = false;

const CENARIOS = { "1": CenarioUm, "2": CenarioDois, "3": CenarioTres } as const;

export function generateStaticParams() {
  return Object.keys(CENARIOS).map((cenario) => ({ cenario }));
}

type Props = { params: Promise<{ cenario: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cenario } = await params;
  const item = nexoCenarios.seletor.itens.find((i) => i.id === cenario);
  return { title: `${nexoCenarios.seletor.rotulo}: ${item?.nome ?? ""}`, robots: { index: false, follow: false } };
}

export default async function PreviaNexo({ params }: Props) {
  const { cenario } = await params;
  const Cenario = CENARIOS[cenario as keyof typeof CENARIOS];
  if (!Cenario) notFound();
  definirLingua("pt");
  const { nexoPage } = textosEm("pt");
  return (
    <>
      <Nav contato="#contato" />
      <main id="conteudo" className="pt-16">
        <SeletorCenario atual={cenario} />
        <Cenario />
        <SecaoFaq eyebrow={nexoPage.faq.eyebrow} titulo={nexoPage.faq.titulo} itens={nexoPage.faq.itens} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
