import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { NexoDemo } from "@/components/sections/nexo-demo/NexoDemo";
import { rotaEm, type Lingua } from "@/lib/i18n";
import { textosDemo } from "@/lib/nexo-demo/lingua";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";
import { alternatesDe, calculadoraJsonLd, ogDaPagina, trilhaJsonLd } from "@/lib/seo";
import { definirLingua } from "@/lib/textos";

/**
 * Nexo Demo (prévia em 2026-11-27, promovido em 2026-11-30 a pedido do
 * Rodrigo; em inglês desde 2026-12-30): uma versão do Nexo dentro do site para
 * demonstração de vendas. Página pública, no sitemap: o que o buscador lê é a
 * entrada (o que a demonstração é e o botão de começar). O link do e-mail traz
 * `?acesso=`, e o canonical aponta para o endereço limpo.
 *
 * Abre sem cadastro desde 2026-12-22; ele é opcional, no fecho.
 *
 * A entrada e a demonstração inteira ficam no componente de cliente; o menu
 * e o rodapé do site entram como filhos, para aparecerem só na entrada
 * (dentro da demonstração a tela é a do produto).
 */
export function metadataNexoDemo(lingua: Lingua): Metadata {
  const { meta } = textosDemo(lingua);
  return {
    title: { absolute: meta.titulo },
    description: meta.descricao,
    alternates: alternatesDe(ROTA_NEXO_DEMO, lingua),
    openGraph: ogDaPagina(rotaEm(lingua, ROTA_NEXO_DEMO), meta.titulo, meta.descricao, lingua),
  };
}

export function PaginaNexoDemo({ lingua }: { lingua: Lingua }) {
  definirLingua(lingua);
  const { meta, entrada } = textosDemo(lingua);
  const pagina = { nome: entrada.eyebrow, caminho: rotaEm(lingua, ROTA_NEXO_DEMO) };
  return (
    <>
      <JsonLd dados={trilhaJsonLd([pagina], lingua)} />
      <JsonLd dados={calculadoraJsonLd({ ...pagina, descricao: meta.descricao }, lingua)} />
      <NexoDemo nav={<Nav />} rodape={<Footer />} />
    </>
  );
}
