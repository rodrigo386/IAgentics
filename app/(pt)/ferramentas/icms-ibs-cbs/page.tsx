import type { Metadata } from "next";
import { Molde } from "@/components/sections/ferramentas/Molde";
import { CalculadoraIcms } from "@/components/sections/ferramentas/CalculadoraIcms";
import { ferramentas } from "@/lib/content";
import { ROTA_ICMS } from "@/lib/ferramentas/rotas";
import { ogDaPagina } from "@/lib/seo";

const t = ferramentas.icms;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  alternates: { canonical: ROTA_ICMS },
  openGraph: ogDaPagina(ROTA_ICMS, t.meta.titulo, t.meta.descricao),
};

export default function Page() {
  return (
    <Molde kicker={t.kicker} titulo={t.titulo} lead={t.lead} faq={t.faq} leituras={t.leituras} seo={{ nome: "Calculadora de IBS e CBS na base do ICMS", descricao: t.meta.descricao, caminho: ROTA_ICMS, aplicativo: true }}>
      <CalculadoraIcms />
    </Molde>
  );
}
