import { Fragment } from "react";
import { OrquestradorGraph } from "@/components/ui/OrquestradorGraph";
import { ClientesRow } from "@/components/ui/ClientesRow";
import { Reveal } from "@/components/ui/Reveal";
import { NexoFluxoCompras } from "@/components/sections/nexo/FluxoCompras";
import { NexoDemoFaixa } from "@/components/sections/nexo/DemoFaixa";
import { NexoComparativo } from "@/components/sections/nexo/Comparativo";
import { NexoAssurance } from "@/components/sections/nexo/Assurance";
import { nexoCenarios as t } from "@/lib/nexo-cenarios";
import { BlocoAtivos, BotaoContato, BotaoDemo, DoisProdutos, FaixaContato, PorQue, Rotulo, Tela, type ChaveTela } from "./Pecas";
import { CalculadoraTrabalho } from "./Calculadora";

const H1 = "font-medium tracking-[-0.03em]";

function Manchete({ linhas, className }: { linhas: readonly string[]; className: string }) {
  return (
    <h1 className={`${H1} ${className}`}>
      {linhas.map((l, i) => (
        <Fragment key={l}>
          <span className="block">{l}</span>
          {i < linhas.length - 1 ? " " : null}
        </Fragment>
      ))}
    </h1>
  );
}

/** Cenário 1: a demo é a capa. */
export function CenarioUm() {
  const c = t.um;
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line pt-16 sm:pt-20">
        <div className="cover-aurora -z-10" aria-hidden="true" />
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="mx-auto max-w-[900px] text-center">
            <Rotulo>{c.hero.eyebrow}</Rotulo>
            <Manchete linhas={c.hero.titulo} className="mt-5 text-[min(9vw,2.4rem)] leading-[1.08] text-fg sm:text-5xl lg:text-6xl" />
            <p className="mx-auto mt-6 max-w-[56ch] text-base leading-relaxed text-fg-muted sm:text-lg">{c.hero.texto}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <BotaoDemo />
              <BotaoContato />
            </div>
            <p className="mt-5 text-sm text-fg-muted">{c.hero.nota}</p>
          </div>
          <Tela chave="mia" prioridade className="mx-auto mt-12 max-w-[1100px] border-b-0" />
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Reveal>
            <Rotulo>{c.passos.eyebrow}</Rotulo>
            <h2 className="mt-4 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{c.passos.titulo}</h2>
          </Reveal>
          <ol className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {c.passos.itens.map((p, i) => (
              <li key={p.nome}>
                <Reveal>
                  <Tela chave={p.tela as ChaveTela} />
                  <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-text">0{i + 1}</p>
                  <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-fg">{p.nome}</h3>
                  <p className="mt-2 text-base leading-relaxed text-fg-muted">{p.texto}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-fg-muted">{t.telas.legenda}</p>
        </div>
      </section>

      <NexoDemoFaixa />
      <DoisProdutos />
      <div id="compras"><NexoFluxoCompras /></div>
      <BlocoAtivos />
      <PorQue />
      <FaixaContato comDemo />
    </>
  );
}

/** Cenário 2: os dois produtos com o mesmo peso. */
export function CenarioDois() {
  const c = t.dois;
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line py-20 sm:py-24">
        <div className="cover-aurora -z-10" aria-hidden="true" />
        <div className="cover-grain -z-10" aria-hidden="true" />
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Rotulo>{c.hero.eyebrow}</Rotulo>
            <Manchete linhas={c.hero.titulo} className="mt-5 text-[min(7.4vw,2.2rem)] leading-[1.1] text-fg sm:text-[2.6rem] lg:text-[min(3.6vw,3.2rem)]" />
            <p className="mt-8 max-w-[52ch] text-base leading-relaxed text-fg-muted sm:text-lg">{c.hero.texto}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <BotaoContato principal />
              <BotaoDemo />
            </div>
            <p className="mt-6 text-sm text-fg-muted">{c.hero.nota}</p>
          </div>
          <div className="lg:col-span-5 lg:pr-6"><OrquestradorGraph variante="home" /></div>
        </div>
      </section>

      <DoisProdutos />

      <section id="compras" className="border-t border-line pt-20 sm:pt-24">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <Rotulo className="text-accent-text">{c.compras.eyebrow}</Rotulo>
            <h2 className="mt-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{c.compras.titulo}</h2>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-fg-muted">{c.compras.texto}</p>
            <div className="mt-8"><BotaoDemo /></div>
          </Reveal>
          <Reveal className="lg:col-span-7">
            <Tela chave="abrir" />
            <p className="mt-3 text-sm text-fg-muted">{t.telas.legenda}</p>
          </Reveal>
        </div>
      </section>
      <NexoFluxoCompras />
      <NexoDemoFaixa />

      <BlocoAtivos />
      <NexoComparativo />
      <PorQue />
      <FaixaContato />
    </>
  );
}

/** Cenário 3: a dor e a conta primeiro, o produto como prova. */
export function CenarioTres() {
  const c = t.tres;
  return (
    <>
      <section className="bg-brand-ink py-24 text-brand-paper sm:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-white/60">{c.hero.eyebrow}</Rotulo>
          <Manchete linhas={c.hero.titulo} className="mt-6 max-w-[22ch] text-[min(8vw,2.3rem)] leading-[1.06] sm:text-5xl lg:text-7xl" />
          <p className="mt-8 max-w-[58ch] text-lg leading-relaxed text-white/75 sm:text-xl">{c.hero.texto}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <BotaoContato principal />
            <BotaoDemo escuro />
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Reveal>
            <Rotulo>{c.antesDepois.eyebrow}</Rotulo>
            <h2 className="mt-4 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{c.antesDepois.titulo}</h2>
          </Reveal>
          <div className="mt-12 border-t border-line-strong">
            <div className="hidden grid-cols-2 gap-8 py-4 font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted sm:grid">
              <span>{c.antesDepois.colunas[0]}</span>
              <span className="text-accent-text">{c.antesDepois.colunas[1]}</span>
            </div>
            {c.antesDepois.linhas.map((l) => (
              <Reveal key={l.antes} className="grid grid-cols-1 gap-2 border-t border-line py-6 sm:grid-cols-2 sm:gap-8">
                <p className="text-lg text-fg-muted line-through decoration-fg-subtle/60">{l.antes}</p>
                <p className="text-lg font-medium text-fg">{l.depois}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-10"><BotaoContato principal /></div>
        </div>
      </section>

      <section className="bg-brand-ink py-20 text-brand-paper sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-white/60">{c.calculadora.eyebrow}</Rotulo>
          <h2 className="mt-4 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{c.calculadora.titulo}</h2>
          <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-white/75">{c.calculadora.texto}</p>
          <div className="mt-12"><CalculadoraTrabalho /></div>
        </div>
      </section>

      <section className="border-b border-line py-14">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo>{c.clientes}</Rotulo>
          <div className="mt-6"><ClientesRow /></div>
        </div>
      </section>

      <DoisProdutos eyebrow={c.produtos.eyebrow} titulo={c.produtos.titulo} />
      <FaixaContato comDemo />
      <NexoComparativo />
      <NexoAssurance />
      <PorQue escuro />
    </>
  );
}
