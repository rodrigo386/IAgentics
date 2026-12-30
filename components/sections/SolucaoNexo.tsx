import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { LinkMedido } from "@/components/site/LinkMedido";
import { Reveal } from "@/components/ui/Reveal";
import { PalcoTelas } from "@/components/sections/nexo-paginas/Paginas";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";
import { rotaEm } from "@/lib/i18n";
import { linguaAtual, textos } from "@/lib/textos";

/**
 * O Nexo como UM produto na home (2026-12-16, reunião de revisão do site:
 * "juntar Nexo Compras e Gestão de Ativos como um produto só, o Nexo, com
 * banner próprio"). Substituiu os três cartões (Nexo Compras, Nexo Gestão de
 * Ativos e Academy) em português e os dois cartões (Nexo e Academy) em inglês.
 *
 * Uma moldura só: em cima o banner escuro com o ícone, o nome, a promessa e os
 * dois caminhos curtos (demo e conversa); embaixo as duas frentes, cada uma
 * com o palco de quatro telas que se revezam e o link para a página dela.
 * A Academy saiu do corpo da home junto com o botão de assinatura; continua
 * com página própria e link no menu.
 */
export function SolucaoNexo() {
  const { solutions } = textos();
  const n = solutions.nexo;
  return (
    <section id="solucoes" className="pb-24 sm:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <div className="shadow-cartao">
            <div className="relative isolate overflow-hidden bg-brand-ink px-6 py-10 text-white sm:px-10 sm:py-14">
              {/* Brilho violeta no canto: só textura, sem texto por trás. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    "radial-gradient(55% 120% at 88% 0%, color-mix(in srgb, var(--brand-violet) 55%, transparent), transparent 70%)",
                }}
              />
              <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-4">
                    <Image src="/nexo-icone-branco.svg" alt="" width={56} height={56} className="size-12 shrink-0 sm:size-14" />
                    <h2 className="text-5xl font-medium tracking-[-0.03em] sm:text-6xl lg:text-7xl">{n.titulo}</h2>
                  </div>
                  <p className="mt-6 max-w-[34ch] text-xl leading-snug sm:text-2xl">{n.promessa}</p>
                  <p className="mt-4 max-w-[58ch] leading-relaxed text-white/75">{n.texto}</p>
                </div>
                <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                  <LinkMedido
                    href={rotaEm(linguaAtual(), ROTA_NEXO_DEMO)}
                    evento="demo_convite_home"
                    className="group inline-flex items-center gap-2 rounded-control bg-brand-violet px-6 py-3 font-medium text-white hover:bg-brand-indigo"
                  >
                    <span className="whitespace-nowrap">{n.ctaDemo}</span>
                    <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                  </LinkMedido>
                  <a
                    href="#contato"
                    className="inline-flex items-center rounded-control border border-white/40 px-6 py-3 font-medium text-white hover:border-white"
                  >
                    {n.ctaContato}
                  </a>
                </div>
              </div>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-2">
              {n.frentes.map((f, i) => (
                <li key={f.id} className={`flex flex-col ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""}`}>
                  <div aria-hidden="true" className="relative aspect-[16/10] overflow-hidden border-b border-line bg-brand-paper">
                    <PalcoTelas itens={f.telas} defasagem={i * 1.5} />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <h3 className="text-3xl font-medium tracking-[-0.03em] text-fg">{f.nome}</h3>
                    <p className="mt-3 text-lg text-fg">{f.promessa}</p>
                    <div className="mt-auto pt-8">
                      <Link
                        href={f.href}
                        className="group inline-flex items-center gap-2 rounded-control border border-line-strong px-6 py-3 font-medium text-fg hover:border-fg"
                      >
                        <span>{f.cta}</span>
                        <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
