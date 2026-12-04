import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { BuscadorSite } from "@/components/sections/buscador/BuscadorSite";

/**
 * PRÉVIA do buscador de fornecedores (2026-12-03, pedido do Rodrigo: incluir a
 * ferramenta nova, de arquivos em Downloads). As travas de toda prévia:
 * noindex, /preview/ no Disallow do robots.txt, fora do sitemap, sem link no
 * site e fora do contador de visitas. Sem canonical.
 *
 * Sem CNPJ_DATABASE_URL e ANTHROPIC_API_KEY o buscador roda em MODO
 * DEMONSTRAÇÃO (empresas e CNPJs fictícios, avisado na tela). Para ir ao ar de
 * verdade, ver etl-cnpj/README.md e o CLAUDE.md.
 */
export const metadata: Metadata = {
  title: { absolute: "Buscador de fornecedores gratuito | IAgentics" },
  description: "Encontre fabricantes e distribuidores ativos na Receita Federal, com score de aderência, sanções checadas, crédito de CBS e IBS em 2027 e pedido de cotação escrito pela MIA.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <Nav />
      <main id="conteudo" className="pt-16">
        <BuscadorSite linkNexo="/nexo" />
      </main>
      <Footer />
    </>
  );
}
