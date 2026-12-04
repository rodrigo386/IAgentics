import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ferramentas } from "@/lib/content";
import { BASE_FERRAMENTAS } from "@/lib/ferramentas/rotas";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";

/**
 * Moldura das ferramentas gratuitas (2026-12-03): menu, capa, a ferramenta,
 * "como ler" e o convite ao Nexo, igual nas três páginas. Servidor, sem estado.
 */
export function Molde({ kicker, titulo, lead, notas, privacidade = true, children }: { kicker: string; titulo: string; lead: string; notas?: { titulo: string; itens: readonly string[] }; privacidade?: boolean; children: ReactNode }) {
  const c = ferramentas.comum;
  return (
    <>
      <Nav />
      <main id="conteudo" className="pt-16">
        <section className="border-b border-line py-16 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Link href={BASE_FERRAMENTAS} className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted hover:text-fg">
              {c.todas}
            </Link>
            <p className="hero-fade mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-text" style={{ animationDelay: "40ms" }}>
              {kicker}
            </p>
            <h1 className="mt-4 max-w-[22ch] text-[min(9vw,3rem)] font-medium leading-[1.08] tracking-[-0.04em] text-fg sm:text-[min(7vw,4rem)] lg:text-[4.25rem]">
              <span className="block overflow-hidden pb-[0.14em]">
                <span className="hero-line block" style={{ animationDelay: "120ms" }}>
                  {titulo}
                </span>
              </span>
            </h1>
            <p className="hero-fade mt-8 max-w-[62ch] text-lg leading-relaxed text-fg-muted sm:text-xl" style={{ animationDelay: "260ms" }}>
              {lead}
            </p>
          </div>
        </section>

        <section className="border-b border-line py-14 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            {children}
            {privacidade ? <p className="mt-10 max-w-[70ch] text-sm text-fg-muted">{c.privacidade}</p> : null}
          </div>
        </section>

        {notas ? (
          <section className="border-b border-line py-14 sm:py-16">
            <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
              <h2 className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">{notas.titulo}</h2>
              <ul className="mt-6 flex max-w-[70ch] flex-col gap-3">
                {notas.itens.map((n) => (
                  <li key={n} className="leading-relaxed text-fg-muted">
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <section className="bg-surface py-14 sm:py-16">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex max-w-[70ch] flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">{c.nexo.titulo}</h2>
              <p className="leading-relaxed text-fg-muted">{c.nexo.texto}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/nexo" className="group inline-flex items-center gap-2 rounded-control bg-accent px-7 py-3.5 font-medium text-accent-on transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98]">
                <span className="whitespace-nowrap">{c.nexo.cta}</span>
                <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link href={ROTA_NEXO_DEMO} className="inline-flex items-center rounded-control border border-line-strong px-7 py-3.5 font-medium text-fg transition-colors duration-200 hover:border-fg active:scale-[0.98]">
                <span className="whitespace-nowrap">{c.nexo.demo}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export const rotulo = "font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted";
export const campo = "w-full rounded-control border border-line bg-bg px-4 py-3 text-fg outline-none focus-visible:border-fg";
export const botao =
  "group inline-flex items-center justify-center gap-2 rounded-control bg-accent px-7 py-3.5 font-medium text-accent-on transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60";
export const botaoLinha =
  "inline-flex items-center justify-center gap-2 rounded-control border border-line-strong px-5 py-3 font-medium text-fg transition-colors duration-200 hover:border-fg active:scale-[0.98]";
