import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Molde } from "@/components/sections/ferramentas/Molde";
import { ferramentas } from "@/lib/content";

/** Índice da PRÉVIA das ferramentas gratuitas (2026-12-03). Mesmas travas das três páginas. */
const t = ferramentas.indice;

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <Molde kicker={t.kicker} titulo={t.titulo} lead={t.lead}>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {t.itens.map((i) => (
          <li key={i.id}>
            <Link href={i.rota} className="group flex h-full flex-col gap-3 border border-line p-6 transition-colors hover:border-fg">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent-text">{i.etiqueta}</span>
              <span className="text-xl font-medium tracking-[-0.02em] text-fg">{i.titulo}</span>
              <span className="leading-relaxed text-fg-muted">{i.texto}</span>
              <span className="mt-auto inline-flex items-center gap-2 pt-2 font-medium text-fg">
                {t.abrir}
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Molde>
  );
}
