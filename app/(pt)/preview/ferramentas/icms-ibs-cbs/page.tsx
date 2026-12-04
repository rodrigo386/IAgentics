import type { Metadata } from "next";
import { Molde } from "@/components/sections/ferramentas/Molde";
import { CalculadoraIcms } from "@/components/sections/ferramentas/CalculadoraIcms";
import { ferramentas } from "@/lib/content";

/**
 * PRÉVIA (2026-12-03, pedido do Rodrigo: replicar de forma gratuita as
 * ferramentas de compras que ainda não tínhamos). As travas de toda prévia:
 * noindex, /preview/ no Disallow do robots.txt, fora do sitemap, sem link no
 * site e fora do contador de visitas. Sem canonical. Para promover, ver
 * lib/ferramentas/rotas.ts.
 */
const t = ferramentas.icms;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Molde kicker={t.kicker} titulo={t.titulo} lead={t.lead}>
      <CalculadoraIcms />
    </Molde>
  );
}
