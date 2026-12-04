import type { Metadata } from "next";
import { Molde } from "@/components/sections/ferramentas/Molde";
import { PedidoCotacao } from "@/components/sections/ferramentas/PedidoCotacao";
import { ferramentas } from "@/lib/content";
import { ROTA_RFQ } from "@/lib/ferramentas/rotas";
import { ogDaPagina } from "@/lib/seo";

const t = ferramentas.rfq;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  alternates: { canonical: ROTA_RFQ },
  openGraph: ogDaPagina(ROTA_RFQ, t.meta.titulo, t.meta.descricao),
};

export default function Page() {
  return (
    <Molde kicker={t.kicker} titulo={t.titulo} lead={t.lead} notas={t.notas} faq={t.faq} seo={{ nome: "Gerador de pedido de cotação", descricao: t.meta.descricao, caminho: ROTA_RFQ, aplicativo: true }}>
      <PedidoCotacao />
    </Molde>
  );
}
