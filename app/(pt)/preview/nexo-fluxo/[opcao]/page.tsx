import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { FluxoOpcao, type OpcaoFluxo } from "@/components/sections/nexo/FluxoOpcoes";
import { NexoFluxoCompras } from "@/components/sections/nexo/FluxoCompras";
import { definirLingua } from "@/lib/textos";

/**
 * PRÉVIA: três possibilidades para a seção do processo de Compras
 * (2026-12-03). As travas de toda prévia: noindex, /preview/ no Disallow,
 * fora do sitemap, sem link no site, sem canonical, fora do contador.
 */
export const dynamicParams = false;
const OPCOES = { a: "A · Trilho", b: "B · Capítulos", c: "C · Esteira de telas", atual: "Como está hoje" } as const;

export function generateStaticParams() {
  return Object.keys(OPCOES).map((opcao) => ({ opcao }));
}

type Props = { params: Promise<{ opcao: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const o = OPCOES[(await params).opcao as keyof typeof OPCOES];
  return { title: o ? `Prévia do fluxo ${o}` : undefined, robots: { index: false, follow: false } };
}

export default async function PreviaFluxo({ params }: Props) {
  const { opcao } = await params;
  if (!(opcao in OPCOES)) notFound();
  definirLingua("pt");
  return (
    <>
      <Nav contato="/#contato" />
      <main id="conteudo" className="pt-16">
        <p className="px-5 py-3 text-sm text-fg sm:px-8">
          Prévia do processo de Compras, opção {OPCOES[opcao as keyof typeof OPCOES]}. Outras:{" "}
          {Object.entries(OPCOES).filter(([k]) => k !== opcao).map(([k, v], i) => (
            <span key={k}>{i ? " · " : ""}<a className="underline" href={`/preview/nexo-fluxo/${k}`}>{v}</a></span>
          ))}
        </p>
        {opcao === "atual" ? <NexoFluxoCompras /> : <FluxoOpcao opcao={opcao as OpcaoFluxo} />}
      </main>
    </>
  );
}
