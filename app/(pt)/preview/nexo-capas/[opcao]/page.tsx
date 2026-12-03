import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { CapaProposta, Sinais, type Opcao } from "@/components/sections/nexo-paginas/Capas";
import { definirLingua } from "@/lib/textos";

/**
 * PRÉVIA das três capas das páginas do Nexo (2026-12-03). As travas de toda
 * prévia: noindex, /preview/ no Disallow, fora do sitemap, sem link no site,
 * sem canonical, fora do contador de visitas.
 */
export const dynamicParams = false;
const OPCOES = { a: "A · Painel em perspectiva", b: "B · Do caos à ordem", c: "C · Órbita" } as const;

export function generateStaticParams() {
  return Object.keys(OPCOES).map((opcao) => ({ opcao }));
}

type Props = { params: Promise<{ opcao: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = OPCOES[(await params).opcao as Opcao];
  return { title: o ? `Prévia de capa ${o}` : undefined, robots: { index: false, follow: false } };
}

export default async function PreviaCapas({ params }: Props) {
  const { opcao } = await params;
  if (!(opcao in OPCOES)) notFound();
  definirLingua("pt");
  return (
    <>
      <Nav contato="/#contato" />
      <main id="conteudo" className="pt-16">
        <p className="bg-brand-paper px-5 py-3 text-sm text-brand-ink sm:px-8">
          Prévia de capa, opção {OPCOES[opcao as Opcao]}. Outras:{" "}
          {Object.entries(OPCOES).filter(([k]) => k !== opcao).map(([k, v], i) => (
            <span key={k}>{i ? " · " : ""}<a className="underline" href={`/preview/nexo-capas/${k}`}>{v}</a></span>
          ))}
        </p>
        <CapaProposta opcao={opcao as Opcao} produto="compras" />
        <Sinais produto="compras" />
        <CapaProposta opcao={opcao as Opcao} produto="ativos" />
        <Sinais produto="ativos" />
      </main>
    </>
  );
}
