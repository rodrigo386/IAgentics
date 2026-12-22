import type { Metadata } from "next";
import { Abertura } from "@/components/comprar-tem-nexo/Abertura";
import { Conversar } from "@/components/comprar-tem-nexo/Conversar";
import { Despedida } from "@/components/comprar-tem-nexo/Despedida";
import { Fecho } from "@/components/comprar-tem-nexo/Fecho";
import { Jornada } from "@/components/comprar-tem-nexo/Jornada";
import { Indice, Mudanca, Numeros, Perguntas, Rodape, Socios } from "@/components/comprar-tem-nexo/Secoes";
import { clientes, comprarTemNexo, contact, nexoPaginas } from "@/lib/content";
import { ogDaPagina } from "@/lib/seo";

/**
 * PRÉVIA (2026-12-22, pedido do Rodrigo): landing da IAgentics e do Nexo feita
 * do zero. Noindex, sem canonical, fora do sitemap e sem link no site. Só é
 * promovida com aprovação dele; o que falta para isso está em
 * docs/HISTORICO-PROJETO.md.
 */
const { meta } = comprarTemNexo;

export const metadata: Metadata = {
  title: { absolute: meta.titulo },
  description: meta.descricao,
  robots: { index: false, follow: false },
  openGraph: { ...ogDaPagina("/preview/comprar-tem-nexo", meta.titulo, meta.descricao), images: [meta.imagem] },
  twitter: { card: "summary_large_image" },
};

export default function Pagina() {
  return (
    <>
      <main id="conteudo">
        <Abertura />
        <Jornada erps={nexoPaginas.compras.erps.itens} />
        <Fecho clientes={clientes} />
        <Numeros />
        <Indice />
        <Mudanca />
        <Socios />
        <Perguntas />
        <Despedida />
        <Conversar whatsapp={{ href: contact.social[0].href, numero: contact.whatsapp.numero }} />
      </main>
      <Rodape />
    </>
  );
}
