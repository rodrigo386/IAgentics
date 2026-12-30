import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { HeroDividida } from "@/components/sections/hero-palco/HeroDividida";
import { HeroPalco } from "@/components/sections/hero-palco/HeroPalco";
import { Problema } from "@/components/sections/Problema";
import { SolucaoNexo } from "@/components/sections/SolucaoNexo";
import { PartnersRow } from "@/components/ui/PartnersRow";
import { Contact } from "@/components/sections/Contact";
import { ArtigosRelacionados } from "@/components/sections/ArtigosRelacionados";
import { FerramentasHome } from "@/components/sections/FerramentasHome";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { alternatesDe, faqJsonLd, organizacaoJsonLd, ogDaPagina, solucoesJsonLd, websiteJsonLd } from "@/lib/seo";
import { SecaoFaq } from "@/components/sections/Faq";
import { definirLingua, textosEm } from "@/lib/textos";
import type { Lingua } from "@/lib/i18n";

/* A home nos dois idiomas (/ e /en, 2026-11-06). Canonical e og:url são
   declarados PÁGINA A PÁGINA, nunca no layout: metadata do Next é herdada. */
export function metadataHome(lingua: Lingua): Metadata {
  const { site, hero } = textosEm(lingua);
  return {
    /* Até 60 caracteres (site.titulo): "nome · tagline" dava 67 e era cortado. */
    title: { absolute: site.titulo },
    description: hero.descricao,
    alternates: alternatesDe("/", lingua),
    openGraph: ogDaPagina(lingua === "en" ? "/en" : "/", site.titulo, hero.descricao, lingua),
  };
}

/* A prévia não é indexada, não tem canonical e fica fora do sitemap. */
export function metadataPrevia(lingua: Lingua): Metadata {
  const { meta } = textosEm(lingua).heroDividida;
  const rota = lingua === "en" ? "/en/preview/primeira-tela" : "/preview/primeira-tela";
  return {
    title: { absolute: meta.titulo },
    description: meta.descricao,
    robots: { index: false, follow: false },
    openGraph: ogDaPagina(rota, meta.titulo, meta.descricao, lingua),
  };
}

/**
 * A FAQ da home (2026-11-24, auditoria de SEO): o que um comprador pergunta
 * antes da primeira conversa, tirado das FAQs das páginas de solução, sem
 * pergunta nem resposta nova. A mesma escolha vale para o inglês (as listas
 * têm a mesma ordem). Mudou a ordem de uma FAQ? O e2e da home confere as
 * perguntas.
 */
/* A pergunta do Spend Lab saiu com ele em 2026-11-30 (página arquivada). As
   da Academy saíram em 2026-12-16 com ela (reunião de revisão do site: a home
   fala só do Nexo), e entraram as quatro novas do Nexo: prazo, preço, LGPD e
   ERPs (índices 8 a 11). */
const PERGUNTAS_DA_HOME = { nexoPage: [0, 8, 9, 10, 11, 2, 7] } as const;

export function faqDaHome(lingua: Lingua) {
  const t = textosEm(lingua);
  return PERGUNTAS_DA_HOME.nexoPage.map((i) => t.nexoPage.faq.itens[i]);
}

/** `dividida`: a primeira tela da prévia (/preview/primeira-tela, 2026-12-30). */
export function PaginaHome({ lingua, dividida = false }: { lingua: Lingua; dividida?: boolean }) {
  definirLingua(lingua);
  const { solutions, partners } = textosEm(lingua);
  const faq = faqDaHome(lingua);
  return (
    <>
      <JsonLd dados={solucoesJsonLd(solutions.nexo.frentes.map((f) => ({ name: f.nome, promise: f.promessa, href: f.href })), lingua)} />
      <JsonLd dados={faqJsonLd(faq)} />
      {/* O Organization sai do português (lib/seo.ts); só na versão principal. */}
      {lingua === "pt" ? <JsonLd dados={organizacaoJsonLd()} /> : null}
      {lingua === "pt" ? <JsonLd dados={websiteJsonLd()} /> : null}
      <Nav contato="#contato" />
      <main id="conteudo">
        {/* Hero no molde da exa.ai, fundo branco, desde 2026-12-16. */}
        {dividida ? <HeroDividida /> : <HeroPalco />}
        <Problema />
        {/* O Nexo como um produto só, com as duas frentes (2026-12-16). */}
        <SolucaoNexo />
        {/* As ferramentas e os artigos são em português: só na versão em português. */}
        {lingua === "pt" ? <FerramentasHome /> : null}
        {lingua === "pt" ? <ArtigosRelacionados pagina="home" limite={6} /> : null}
        <SecaoFaq eyebrow={solutions.faq.eyebrow} titulo={solutions.faq.titulo} itens={faq} />
        <Contact />
        {/* Parcerias no fim da página (2026-12-16, reunião de revisão do site). */}
        <section aria-label={partners.label} className="border-t border-line py-14">
          <p className="mx-auto mb-6 max-w-[1400px] px-5 font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted sm:px-8">{partners.label}</p>
          <PartnersRow />
        </section>
        {/* A Academy saiu do corpo da home; fica este link discreto no fim. */}
        <section aria-label={solutions.nexo.academy.cta} className="border-t border-line py-8">
          <p className="mx-auto max-w-[1400px] px-5 text-sm text-fg-muted sm:px-8">
            {solutions.nexo.academy.texto}{" "}
            <Link href={solutions.nexo.academy.href} className="font-medium text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg">
              {solutions.nexo.academy.cta}
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
