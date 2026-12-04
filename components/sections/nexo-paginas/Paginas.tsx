import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { ClientesRow } from "@/components/ui/ClientesRow";
import { Reveal } from "@/components/ui/Reveal";
import { NexoFluxoCompras } from "@/components/sections/nexo/FluxoCompras";
import { NexoDemoFaixa } from "@/components/sections/nexo/DemoFaixa";
import { NexoAssurance } from "@/components/sections/nexo/Assurance";
import { nexoPaginas as t } from "@/lib/nexo-paginas";
import { nexo, solutions } from "@/lib/content";
import { VideoVitrine } from "@/components/ui/VideoVitrine";
import posterCapa from "@/public/nexo/nexo-capa-v2-poster.jpg";
import posterCapaAtivos from "@/public/nexo/nexo-capa-ativos-v1-poster.jpg";
import posterPainel from "@/public/nexo/nexo-painel-v1-poster.jpg";
import posterCopiloto from "@/public/nexo/nexo-copiloto-v1-poster.jpg";
import posterReports from "@/public/nexo/nexo-reports-v2-poster.jpg";
import posterAtivos from "@/public/nexo/nexo-ativos-passos-v2-poster.jpg";
import { BotaoContato, BotaoDemo, FaixaContato, PorQue, Rotulo, Tela, type ChaveTela } from "./Pecas";
import { CalculadoraTrabalho } from "./Calculadora";
import { Sinais } from "./Capas";
import { CapaFilme } from "./CapaFilme";

/* As páginas do Nexo e as soluções da home, no desenho do cenário 3
   (2026-12-03). Ver lib/nexo-paginas.ts. */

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

/** Nexo Compras (reorganizada em 2026-12-03, ideias tiradas da dgenny e tom
 *  de guerrilha, aprovada pelo Rodrigo em prévia; ordem dele do mesmo dia): capa, clientes,
 *  fluxo, sinais, perfis, calculadora, demo, ERPs, concorrência, cinco perguntas e
 *  segurança dos dados. */
export function PaginaCompras() {
  const c = t.compras;
  const g = c.guerra;
  const botoes = (
    <>
      <BotaoContato principal />
      <BotaoDemo escuro />
    </>
  );
  return (
    <>
      <CapaFilme capa={c.hero} filme={c.heroFilme} poster={posterCapa}>{botoes}</CapaFilme>
      <FaixaClientes />
      <div id="fluxo-compras"><NexoFluxoCompras /></div>
      <section className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <h2 className="max-w-[22ch] text-4xl font-medium leading-[1.04] tracking-[-0.03em] text-fg sm:text-6xl">{c.sinaisGuerra.titulo}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-x-12 border-t border-line-strong md:grid-cols-2">
            {c.sinaisGuerra.itens.map((s, n) => (
              <li key={s.forte} className="flex gap-5 border-b border-line py-7">
                <span aria-hidden="true" className="pt-1.5 font-mono text-sm text-accent-text">{String(n + 1).padStart(2, "0")}</span>
                <div>
                  <p className="text-2xl font-medium leading-tight tracking-[-0.02em] text-fg sm:text-3xl">
                    {s.forte} <span className="text-fg-muted">{s.resto}</span>
                  </p>
                  <p className="mt-4 border-l-2 border-accent pl-4 text-base leading-relaxed text-fg-muted">
                    <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-accent-text">{c.sinaisGuerra.rotuloNexo}</span>{" "}
                    {s.nexo}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <h2 className="text-4xl font-medium leading-[1.04] tracking-[-0.03em] text-fg sm:text-6xl">{c.perfis.titulo}</h2>
          <ol className="mt-12 grid grid-cols-1 gap-px border border-line-strong bg-line-strong sm:grid-cols-2 lg:grid-cols-4">
            {c.perfis.itens.map((i, n) => (
              <li key={i.papel} className="bg-bg p-6 sm:p-7">
                <span aria-hidden="true" className="font-mono text-sm text-accent-text">{String(n + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-mono text-[11px] font-normal uppercase tracking-[0.2em] text-fg-muted">{i.papel}</h3>
                <p className="mt-3 text-2xl font-medium leading-tight tracking-[-0.02em] text-fg sm:text-3xl">{i.golpe}</p>
                <p className="mt-5 border-t border-line pt-4 text-base leading-relaxed text-fg-muted">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-accent-text">{c.perfis.rotuloNexo}</span>{" "}
                  {i.texto}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      {/* Reports em tempo real (2026-12-03): o filme com a Spend Análise e a
          Sala de Comando, e as quatro perguntas dele escritas embaixo (o
          vídeo é mudo e aria-hidden não serve: o texto é o que se lê). */}
      <section id="reports" className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <h2 className="max-w-[20ch] text-4xl font-medium leading-[1.04] tracking-[-0.03em] text-fg sm:text-6xl">{c.reports.titulo}</h2>
          <VideoVitrine className="mt-12 aspect-video w-full max-w-[1100px]" src={c.reports.video.src} poster={posterReports} label={c.reports.video.label} textos={nexo.controlesVideo} semSom />
          <ol className="mt-12 grid grid-cols-1 gap-x-12 border-t border-line-strong md:grid-cols-2">
            {c.reports.itens.map((r, n) => (
              <li key={r.pergunta} className="flex gap-5 border-b border-line py-7">
                <span aria-hidden="true" className="pt-1.5 font-mono text-sm text-accent-text">{String(n + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-2xl font-medium leading-tight tracking-[-0.02em] text-fg sm:text-3xl">{r.pergunta}</h3>
                  <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-fg-muted">{r.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          {/* O segundo filme: a MIA montando um painel na lousa (capturas
              reais em sequência, não gravação de tela). */}
          <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="text-3xl font-medium leading-tight tracking-[-0.02em] text-fg sm:text-4xl">{c.reports.painel.titulo}</h3>
              <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-fg-muted">{c.reports.painel.texto}</p>
            </div>
            <VideoVitrine className="aspect-video w-full lg:col-span-8" src={c.reports.painel.src} poster={posterPainel} label={c.reports.painel.label} textos={nexo.controlesVideo} semSom />
          </div>
          <p className="mt-8 text-sm text-fg-muted">{c.reports.legenda}</p>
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
      <NexoDemoFaixa />
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo>{c.erps.eyebrow}</Rotulo>
          <h2 className="mt-4 max-w-[22ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{c.erps.titulo}</h2>
          <ul className="mt-10 grid grid-cols-2 gap-px border border-line-strong bg-line-strong lg:grid-cols-4">
            {c.erps.itens.map((e) => (
              <li key={e.nome} className="grid h-28 place-items-center bg-brand-paper px-6">
                <Image src={e.src} alt={e.nome} width={e.w} height={e.h} sizes="200px" className={`w-auto max-w-full object-contain ${e.w / e.h > 5 ? "max-h-6" : "max-h-12"}`} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      {/* Concorrência em tom de guerrilha: manchete que provoca, o lado
          deles riscado, o nosso em destaque. Tabela de verdade, como o
          comparativo que ela substitui. */}
      <section id="comparativo" className="bg-brand-ink py-24 text-brand-paper sm:py-32">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-brand-periwinkle">{g.eyebrow}</Rotulo>
          <h2 className="mt-5 max-w-[20ch] text-4xl font-medium leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            {g.titulo[0]} <span className="text-brand-periwinkle">{g.titulo[1]}</span>
          </h2>
          <p className="mt-8 max-w-[56ch] text-xl leading-relaxed text-white/80">{g.texto}</p>
          <div className="mt-14 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/30">
                  <th scope="col" className="w-3/12 py-4 pr-6" />
                  <th scope="col" className="w-4/12 py-4 pr-6 font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-white/50">{g.colunas[0]}</th>
                  <th scope="col" className="w-5/12 bg-accent px-5 py-4 font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-accent-on">{g.colunas[1]}</th>
                </tr>
              </thead>
              <tbody>
                {g.linhas.map((l) => (
                  <tr key={l.criterio} className="border-b border-white/15">
                    <th scope="row" className="py-6 pr-6 align-top font-mono text-[11px] font-normal uppercase tracking-[0.16em] text-white/60">{l.criterio}</th>
                    <td className="py-6 pr-6 align-top text-lg text-white/45 line-through decoration-white/30">{l.eles}</td>
                    <td className="bg-accent/20 px-5 py-6 align-top text-xl font-medium sm:text-2xl">{l.nos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <h2 className="max-w-[24ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{g.perguntas.titulo}</h2>
          <ol className="mt-10 border-t border-line-strong">
            {g.perguntas.itens.map((p, n) => (
              <li key={p} className="flex gap-6 border-b border-line py-6 text-xl font-medium leading-snug text-fg sm:text-2xl">
                <span aria-hidden="true" className="font-mono text-sm text-accent-text">{String(n + 1).padStart(2, "0")}</span>
                {p}
              </li>
            ))}
          </ol>
          <p className="mt-10 text-xl text-fg">{g.perguntas.fecho}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BotaoDemo />
            <BotaoContato />
          </div>
        </div>
      </section>
      <NexoAssurance />
    </>
  );
}

/** Nexo Gestão de Ativos: a mesma estrutura, com as telas do módulo. */
export function PaginaAtivos() {
  const a = t.gestaoAtivos;
  return (
    <>
      <CapaFilme capa={a.hero} filme={a.heroFilme} poster={posterCapaAtivos}>
        <BotaoContato principal />
      </CapaFilme>
      <Sinais dados={a.sinais} />
      {/* O filme do produto (remotion/nexo-filmes, 2026-12-03): mudo, em laço,
          um capítulo por tela. */}
      <section aria-labelledby="video-ativos" className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
          <Rotulo className="text-brand-blue">{a.video.eyebrow}</Rotulo>
          <h2 id="video-ativos" className="mt-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{a.video.titulo}</h2>
          <VideoVitrine className="mt-10 aspect-video w-full max-w-[1100px]" src={a.video.src} poster={posterAtivos} label={a.video.label} textos={nexo.controlesVideo} semSom />
        </div>
      </section>
      {/* O copiloto respondendo sobre o inventário (capturas reais em
          sequência, não gravação de tela): o par do filme do painel em Compras. */}
      <section id="copiloto" className="border-t border-line py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-3xl font-medium leading-tight tracking-[-0.02em] text-fg sm:text-4xl">{a.copiloto.titulo}</h2>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-fg-muted">{a.copiloto.texto}</p>
            <p className="mt-6 text-sm text-fg-muted">{a.copiloto.legenda}</p>
          </div>
          <VideoVitrine className="aspect-video w-full lg:col-span-8" src={a.copiloto.src} poster={posterCopiloto} label={a.copiloto.label} textos={nexo.controlesVideo} semSom />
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
