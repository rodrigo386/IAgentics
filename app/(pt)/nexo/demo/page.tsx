import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { NexoDemo } from "@/components/sections/nexo-demo/NexoDemo";
import { nexoDemo } from "@/lib/content";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";
import { ogDaPagina } from "@/lib/seo";

/**
 * Nexo Demo (prévia em 2026-11-27, promovido em 2026-11-30 a pedido do
 * Rodrigo): uma versão do Nexo dentro do site para demonstração de vendas.
 * Página pública, no sitemap: o que o buscador lê é a entrada (o que a
 * demonstração é e o botão de começar). O link do e-mail traz `?acesso=`, e o
 * canonical aponta para o endereço limpo.
 *
 * Abre sem cadastro desde 2026-12-22; ele é opcional, no fecho.
 *
 * A entrada e a demonstração inteira ficam no componente de cliente; o menu
 * e o rodapé do site entram como filhos, para aparecerem só na entrada
 * (dentro da demonstração a tela é a do produto).
 */
export const metadata: Metadata = {
  title: { absolute: nexoDemo.meta.titulo },
  description: nexoDemo.meta.descricao,
  alternates: { canonical: ROTA_NEXO_DEMO },
  openGraph: ogDaPagina(ROTA_NEXO_DEMO, nexoDemo.meta.titulo, nexoDemo.meta.descricao),
};

export default function PaginaNexoDemo() {
  return <NexoDemo nav={<Nav />} rodape={<Footer />} />;
}
