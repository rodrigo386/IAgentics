import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { site } from "@/lib/content";
import { site as siteEn } from "@/lib/content-en/geral";
import { AvisoCookies } from "@/components/site/AvisoCookies";
import { Beacon } from "@/components/site/Beacon";
import { GoogleAnalytics } from "@/components/site/GoogleAnalytics";
import { MetricoolPixel } from "@/components/site/MetricoolPixel";
import { PularConteudo } from "@/components/site/PularConteudo";
import { rotaEm, type Lingua } from "@/lib/i18n";
import { imagemOg } from "@/lib/seo";
import { textosEm } from "@/lib/textos";
import "@/app/globals.css";

/**
 * O documento HTML do site, dividido pelos DOIS layouts raiz (2026-11-24):
 * app/(pt)/layout.tsx e app/en/layout.tsx. Existe porque o `<html lang>` é do
 * layout raiz, e com um raiz só as páginas em inglês saíam `lang="pt-BR"`
 * (auditoria de SEO). Ler o idioma do pedido no layout deixaria TODAS as
 * páginas dinâmicas; dois layouts raiz mantêm as estáticas estáticas. O preço
 * é que ir do português para o inglês recarrega a página inteira, o que só
 * acontece no seletor de idioma.
 *
 * Manrope é a fonte que veio com o logo da IAgentics (pasta "Fonte" do pacote
 * oficial) e entrou em 2026-12-22, a pedido do Rodrigo, no lugar da Space
 * Grotesk. É variável: um arquivo só, do 200 ao 800. JetBrains Mono fica só com
 * códigos de agente, rótulos e números. Duas famílias, sem serifa.
 */
const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
});

/** O metadata base de cada idioma. Canonical e og:url continuam declarados
 *  página a página (ogDaPagina): metadata do layout é herdada. */
export function metadataRaiz(lingua: Lingua): Metadata {
  const s = lingua === "en" ? siteEn : site;
  return {
    metadataBase: new URL(site.url),
    title: { default: s.titulo, template: `%s · ${site.name}` },
    description: s.description,
    openGraph: {
      title: s.titulo,
      description: s.description,
      url: site.url,
      siteName: site.name,
      locale: lingua === "en" ? "en_US" : "pt_BR",
      type: "website",
      images: [imagemOg(lingua)],
    },
    twitter: { card: "summary_large_image", images: [imagemOg(lingua)] },
    /* Sem `icons` aqui de propósito. O favicon era o lockup horizontal
       (1135x267, proporção 4,25:1) espremido num quadrado de 16px - ilegível na
       aba. Agora vale a convenção de arquivo do Next, app/icon.png e
       app/apple-icon.png, que são quadrados de verdade. Declarar `icons` no
       metadata voltaria a sobrescrever os dois. */
  };
}

export const viewportRaiz: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F8F8" },
    { media: "(prefers-color-scheme: dark)", color: "#131723" },
  ],
};

/**
 * Resolves the theme before first paint so there is no flash. Respects the system
 * preference by default and honors an explicit choice once the user makes one.
 */
const themeScript = `
(function(){
  try {
    var stored = localStorage.getItem("iagentics-theme");
    var dark = stored ? stored === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
  } catch (e) {}
})();
`;

export function Documento({ lingua, children }: { lingua: Lingua; children: ReactNode }) {
  return (
    <html
      lang={lingua === "en" ? "en" : "pt-BR"}
      className={`${manrope.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <PularConteudo />
        {/* Sem o aceite dele, o Analytics e a Metricool não carregam. */}
        <AvisoCookies textos={textosEm(lingua).cookies} politica={rotaEm(lingua, "/privacidade")} />
        {children}
        {/* Contador de visitas do site (só rotas públicas; ver o componente). */}
        <Beacon />
        {/* GA4, também só nas rotas públicas (ver o componente). */}
        <GoogleAnalytics />
        {/* Pixel da Metricool, mesma fronteira (ver o componente). */}
        <MetricoolPixel />
      </body>
    </html>
  );
}
