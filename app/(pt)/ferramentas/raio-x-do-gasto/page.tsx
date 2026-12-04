import type { Metadata } from "next";
import { Molde } from "@/components/sections/ferramentas/Molde";
import { RaioXGasto } from "@/components/sections/ferramentas/RaioXGasto";
import { ferramentas } from "@/lib/content";
import { ROTA_RAIO_X } from "@/lib/ferramentas/rotas";
import { ogDaPagina } from "@/lib/seo";

const t = ferramentas.raioX;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  alternates: { canonical: ROTA_RAIO_X },
  openGraph: ogDaPagina(ROTA_RAIO_X, t.meta.titulo, t.meta.descricao),
};

export default function Page() {
  return (
    <Molde kicker={t.kicker} titulo={t.titulo} lead={t.lead} notas={t.notas} faq={t.faq} seo={{ nome: "Raio-x do gasto", descricao: t.meta.descricao, caminho: ROTA_RAIO_X, aplicativo: true }}>
      <RaioXGasto />
    </Molde>
  );
}
