import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ClientesRow } from "@/components/ui/ClientesRow";
import { Reveal } from "@/components/ui/Reveal";
import { NexoFluxoCompras } from "@/components/sections/nexo/FluxoCompras";
import { NexoDemoFaixa } from "@/components/sections/nexo/DemoFaixa";
import { NexoComparativo } from "@/components/sections/nexo/Comparativo";
import { NexoAssurance } from "@/components/sections/nexo/Assurance";
import { nexoPaginas as t } from "@/lib/nexo-paginas";
import { nexo, solutions } from "@/lib/content";
import { VideoVitrine } from "@/components/ui/VideoVitrine";
import posterAtivos from "@/public/nexo/nexo-ativos-passos-v2-poster.jpg";
import { BotaoContato, BotaoDemo, FaixaContato, PorQue, Rotulo, Tela, type ChaveTela } from "./Pecas";
import { CalculadoraTrabalho } from "./Calculadora";

/* As páginas do Nexo e as soluções da home, no desenho do cenário 3
   (2026-12-03). Ver lib/nexo-paginas.ts. */

type Capa = { eyebrow: string; titulo: readonly string[]; texto: string };
type AntesDepois = { eyebrow: string; titulo: string; colunas: readonly string[]; linhas: readonly { antes: string; depois: string }[] };

function CapaEscura({ capa, children }: { capa: Capa; children: React.ReactNode }) {
  return (
    <section className="bg-brand-ink py-24 text-brand-paper sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Rotulo className="text-white/60">{capa.eyebrow}</Rotulo>
        <h1 className="mt-6 max-w-[22ch] text-[min(8vw,2.3rem)] font-medium leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-7xl">
          {capa.titulo.map((l, i) => (
            <Fragment key={l}>
              <span className="block">{l}</span>
              {i < capa.titulo.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>
        <p className="mt-8 max-w-[58ch] text-lg leading-relaxed text-white/75 sm:text-xl">{capa.texto}</p>
        <div className="mt-10 flex flex-wrap gap-3">{children}</div>
      </div>
    </section>
  );
}

function SecaoAntesDepois({ dados }: { dados: AntesDepois }) {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <Rotulo>{dados.eyebrow}</Rotulo>
          <h2 className="mt-4 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{dados.titulo}</h2>
        </Reveal>
        <div className="mt-12 border-t border-line-strong">
          <div className="hidden grid-cols-2 gap-8 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted sm:grid">
            <span>{dados.colunas[0]}</span>
            <span className="text-accent-text">{dados.colunas[1]}</span>
          </div>
          {dados.linhas.map((l) => (
            <Reveal key={l.antes} className="grid grid-cols-1 gap-2 border-t border-line py-6 sm:grid-cols-2 sm:gap-8">
              <p className="text-lg text-fg-muted line-through decoration-fg-subtle/60">{l.antes}</p>
              <p className="text-lg font-medium text-fg">{l.depois}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-10"><BotaoContato principal /></div>
      </div>
    </section>
  );
}

function FaixaClientes() {
  return (
    <section className="border-b border-line py-14">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Rotulo>{t.compras.clientes}</Rotulo>
        <div className="mt-6"><ClientesRow /></div>
      </div>
    </section>
  );
}

/** Nexo Compras: a dor, a conta, o produto como prova, a demo e o contato. */
export function PaginaCompras() {
  const c = t.compras;
  return (
    <>
      <CapaEscura capa={c.hero}>
        <BotaoContato principal />
        <BotaoDemo escuro />
      </CapaEscura>
      <SecaoAntesDepois dados={c.antesDepois} />
      <section className="bg-brand-ink py-20 text-brand-paper sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-white/60">{c.calculadora.eyebrow}</Rotulo>
          <h2 className="mt-4 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{c.calculadora.titulo}</h2>
          <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-white/75">{c.calculadora.texto}</p>
          <div className="mt-12"><CalculadoraTrabalho /></div>
        </div>
      </section>
      <FaixaClientes />
      <div id="fluxo-compras"><NexoFluxoCompras /></div>
      <section className="pb-20 sm:pb-24">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-5 sm:px-8 md:grid-cols-3">
          <Tela chave="abrir" />
          <Tela chave="cotacoes" />
          <Tela chave="spend" />
          <p className="text-sm text-fg-muted md:col-span-3">{c.fluxo.legenda}</p>
        </div>
      </section>
      <NexoDemoFaixa />
      <NexoComparativo />
      <NexoAssurance />
      <PorQue escuro />
      <FaixaContato comDemo />
    </>
  );
}

/** Nexo Gestão de Ativos: a mesma estrutura, com as telas do módulo. */
export function PaginaAtivos() {
  const a = t.gestaoAtivos;
  return (
    <>
      <CapaEscura capa={a.hero}>
        <BotaoContato principal />
      </CapaEscura>
      <SecaoAntesDepois dados={a.antesDepois} />
      {/* O filme do produto (remotion/nexo-filmes, 2026-12-03): mudo, em laço,
          um capítulo por tela. */}
      <section aria-labelledby="video-ativos" className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-brand-blue">{a.video.eyebrow}</Rotulo>
          <h2 id="video-ativos" className="mt-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{a.video.titulo}</h2>
          <VideoVitrine className="mt-10 aspect-video w-full max-w-[1100px]" src={a.video.src} poster={posterAtivos} label={a.video.label} textos={nexo.controlesVideo} semSom />
        </div>
      </section>
      <section className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-brand-blue">{a.telas.eyebrow}</Rotulo>
          <h2 className="mt-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{a.telas.titulo}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
            {a.telas.itens.map((i) => (
              <li key={i.nome}>
                <Reveal>
                  <Tela chave={i.tela as ChaveTela} />
                  <h3 className="mt-6 text-2xl font-medium tracking-[-0.02em] text-fg">{i.nome}</h3>
                  <p className="mt-2 max-w-[52ch] text-base leading-relaxed text-fg-muted">{i.texto}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-sm text-fg-muted">{a.telas.legenda}</p>
        </div>
      </section>
      <FaixaClientes />
      <NexoAssurance />
      <PorQue escuro />
      <FaixaContato />
    </>
  );
}

/** O palco do cartão: quatro telas do produto que se revezam em fade, cada
 *  uma com o nome sobre ela. CSS puro (.palco-tela, globals.css); sem
 *  movimento fica a primeira, parada. O cartão inteiro é aria-hidden: as
 *  telas são ilustração, o nome e a promessa estão escritos abaixo. */
function PalcoTelas({ itens, defasagem = 0 }: { itens: readonly { tela: string; rotulo: string }[]; defasagem?: number }) {
  return (
    <div className="palco-telas absolute inset-0">
      {itens.map((i, n) => {
        const tela = t.telas[i.tela as ChaveTela];
        return (
          <div key={i.tela} className="palco-tela absolute inset-0" style={{ animationDelay: `${n * 3 - 0.4 + defasagem}s`, opacity: n === 0 ? 1 : 0 }}>
            <Image src={tela.src} alt="" width={tela.w} height={tela.h} sizes="(min-width: 1024px) 33vw, 100vw" priority={n === 0} className="absolute inset-0 size-full object-cover object-left-top" />
            <span className="absolute bottom-3 left-3 bg-brand-ink/85 px-3 py-1.5 text-xs font-medium tracking-wide text-white">{i.rotulo}</span>
          </div>
        );
      })}
    </div>
  );
}

/** As soluções da home com TRÊS cartões: os dois produtos do Nexo e a Academy. */
export function SolucoesTres() {
  const academy = solutions.items.find((i) => i.id === "academy")!;
  const cartoes = [
    ...t.home.itens.map((i) => ({ ...i, midia: i.id === "compras" ? <PalcoTelas itens={t.home.palco.compras} /> : <PalcoTelas itens={t.home.palco.ativos} defasagem={1.5} /> })),
    {
      id: academy.id,
      nome: academy.name,
      promessa: academy.promise,
      cta: academy.cta,
      href: academy.href,
      segundo: { rotulo: solutions.assinaturaAcademy.cta, href: "/cursos" },
      midia: <video src={academy.filme} poster={academy.capa} muted loop playsInline autoPlay preload="none" tabIndex={-1} className="absolute inset-0 size-full object-contain" />,
    },
  ];
  return (
    <section id="solucoes" className="pb-24 sm:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <h2 className="text-3xl font-medium tracking-[-0.02em] text-fg sm:text-4xl lg:text-5xl">{t.home.titulo}</h2>
        </Reveal>
        <ol className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {cartoes.map((c) => (
            <li key={c.id} className="flex flex-col border border-line-strong">
              <div aria-hidden="true" className="relative aspect-[16/10] overflow-hidden border-b border-line bg-brand-paper">{c.midia}</div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <h3 className="text-3xl font-medium tracking-[-0.03em] text-fg">{c.nome}</h3>
                <p className="mt-3 text-lg text-fg">{c.promessa}</p>
                <div className="mt-auto flex flex-col items-start gap-3 pt-8">
                  <Link href={c.href} className="group inline-flex items-center gap-2 rounded-control bg-accent px-6 py-3 font-medium text-accent-on transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98]">
                    <span className="whitespace-nowrap">{c.cta}</span>
                    <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  {c.segundo ? (
                    <a href={c.segundo.href} className="inline-flex items-center rounded-control border border-line-strong px-6 py-3 font-medium text-fg transition-colors duration-200 hover:border-fg active:scale-[0.98]">
                      {c.segundo.rotulo}
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
