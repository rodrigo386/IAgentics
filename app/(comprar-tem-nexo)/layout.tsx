import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo, Carlito } from "next/font/google";
import { comprarTemNexo, site } from "@/lib/content";
import "@/components/comprar-tem-nexo/base.css";

/**
 * Layout raiz só da página "Comprar tem Nexo" (2026-12-22). O Rodrigo pediu
 * para não reaproveitar nada do frontend do site, então ela não carrega o
 * globals.css, as fontes, o menu nem o rodapé: tem documento próprio.
 *
 * Duas vozes. Archivo, que estica na largura, é o Nexo. Carlito tem as medidas
 * da letra padrão da planilha e do e-mail de escritório, e só aparece no que
 * fica para trás.
 *
 * Sem contador de visitas, Analytics nem pixel, porque é prévia. Se a página
 * for promovida, entram aqui <Beacon />, <GoogleAnalytics /> e
 * <MetricoolPixel />, como em components/site/Documento.tsx.
 */
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--fonte-nexo" });
const carlito = Carlito({ subsets: ["latin"], weight: ["400", "700"], display: "swap", variable: "--fonte-velha" });

/* Sem openGraph aqui: ele é por página, como no resto do site. */
export const metadata: Metadata = { metadataBase: new URL(site.url) };

export const viewport: Viewport = { themeColor: "#e6e8ef", colorScheme: "light" };

/* Marca, antes da primeira pintura, que a página pode se mover. Sem a marca
   (sem JavaScript ou com movimento reduzido no sistema) tudo aparece pronto e
   em ordem, sem depender de rolagem nem de clique. */
const podeMover = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.anima="";`;

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${carlito.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: podeMover }} />
      </head>
      <body>
        <a className="pular" href="#conteudo">{comprarTemNexo.pular}</a>
        {children}
      </body>
    </html>
  );
}
