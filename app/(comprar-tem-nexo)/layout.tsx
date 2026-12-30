import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Carlito, Manrope, Nothing_You_Could_Do } from "next/font/google";
import { comprarTemNexo, site } from "@/lib/content";
import "../interacao.css";
import "@/components/comprar-tem-nexo/base.css";

/**
 * Layout raiz só da página "Comprar tem Nexo" (2026-12-22). O Rodrigo pediu
 * para não reaproveitar nada do frontend do site, então ela não carrega o
 * globals.css, o menu nem o rodapé: tem documento próprio. A única folha em
 * comum é a interacao.css, que diz como um controle responde (aperto, erro,
 * andamento) e não tem cor nem forma.
 *
 * Três vozes. Manrope, a fonte que veio com o logo da IAgentics e é a do site
 * todo, é o Nexo. Carlito tem as medidas da letra padrão da planilha e do e-mail
 * de escritório, e só aparece no que fica para trás. A terceira é letra de mão,
 * e só escreve o que uma PESSOA decide: a assinatura.
 *
 * Sem contador de visitas, Analytics nem pixel, porque é prévia. Se a página
 * for promovida, entram aqui <Beacon />, <AvisoCookies />, <GoogleAnalytics /> e
 * <MetricoolPixel />, como em components/site/Documento.tsx.
 */
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--fonte-nexo" });
const carlito = Carlito({ subsets: ["latin"], weight: ["400", "700"], display: "swap", variable: "--fonte-velha" });
const mao = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", display: "swap", preload: false, variable: "--fonte-mao" });

/* Sem openGraph aqui: ele é por página, como no resto do site. */
export const metadata: Metadata = { metadataBase: new URL(site.url) };

export const viewport: Viewport = { themeColor: "#eceef3", colorScheme: "light" };

/* Marca, antes da primeira pintura, que a página pode se mover. Sem a marca
   (sem JavaScript ou com movimento reduzido no sistema) tudo aparece pronto e
   em ordem, sem depender de rolagem nem de clique. */
const podeMover = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.anima="";`;

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} ${carlito.variable} ${mao.variable}`} suppressHydrationWarning>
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
