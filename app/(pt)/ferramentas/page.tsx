import type { Metadata } from "next";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Molde, cartao } from "@/components/sections/ferramentas/Molde";
import { LinkQueExpande } from "@/components/ui/LinkQueExpande";
import { ferramentas } from "@/lib/content";
import { BASE_FERRAMENTAS } from "@/lib/ferramentas/rotas";
import { ogDaPagina } from "@/lib/seo";

const t = ferramentas.indice;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  alternates: { canonical: BASE_FERRAMENTAS },
  openGraph: ogDaPagina(BASE_FERRAMENTAS, t.meta.titulo, t.meta.descricao),
};

export default function Page() {
  return (
    <Molde kicker={t.kicker} titulo={t.titulo} lead={t.lead} privacidade={false} seo={{ nome: "Ferramentas gratuitas de Compras", descricao: t.meta.descricao, caminho: BASE_FERRAMENTAS }}>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {t.itens.map((i) => (
          <li key={i.id}>
            <LinkQueExpande href={i.rota} className={`group flex h-full flex-col gap-3 p-6 ${cartao}`}>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-text">{i.etiqueta}</span>
              <span className="text-xl font-medium tracking-[-0.02em] text-fg transition-colors group-hover:text-accent-text">{i.titulo}</span>
              <span className="leading-relaxed text-fg-muted">{i.texto}</span>
              <span className="mt-auto inline-flex items-center gap-2 pt-2 font-medium text-fg">
                {t.abrir}
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </LinkQueExpande>
          </li>
        ))}
      </ul>
    </Molde>
  );
}
