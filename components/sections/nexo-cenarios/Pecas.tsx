import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/Reveal";
import { nexoCenarios as t } from "@/lib/nexo-cenarios";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";

/* Peças dos três cenários da prévia da /nexo (2026-12-03). Ver
   lib/nexo-cenarios.ts. Superfície reta, como o resto do site. */

export type ChaveTela = "mia" | "abrir" | "cotacoes" | "spend" | "sala";

const BOTAO = "group inline-flex items-center gap-2 rounded-control px-7 py-3.5 font-medium transition-[background-color,transform,border-color] duration-200 active:scale-[0.98]";

export function BotaoDemo({ escuro = false }: { escuro?: boolean }) {
  return (
    <a href={ROTA_NEXO_DEMO} className={`${BOTAO} ${escuro ? "border border-white/40 text-brand-paper hover:border-white" : "bg-accent text-accent-on hover:bg-accent-hover"}`}>
      <span className="whitespace-nowrap">{t.cta.demo}</span>
      <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
    </a>
  );
}

export function BotaoContato({ principal = false, escuro = false, rotulo = t.cta.contato }: { principal?: boolean; escuro?: boolean; rotulo?: string }) {
  const pele = principal
    ? "bg-accent text-accent-on hover:bg-accent-hover"
    : escuro
      ? "border border-white/40 text-brand-paper hover:border-white"
      : "border border-line-strong text-fg hover:border-fg";
  return (
    <a href="#contato" className={`${BOTAO} ${pele}`}>
      <span className="whitespace-nowrap">{rotulo}</span>
      {principal ? <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" /> : null}
    </a>
  );
}

/** Barra da prévia: troca de cenário sem voltar ao chat. */
export function SeletorCenario({ atual }: { atual: string }) {
  return (
    <nav aria-label={t.seletor.rotulo} className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">{t.seletor.rotulo}</p>
        <ul className="flex flex-wrap gap-2">
          {t.seletor.itens.map((i) => (
            <li key={i.id}>
              <Link
                href={`/preview/nexo/${i.id}`}
                aria-current={i.id === atual ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-control border px-4 py-1.5 text-sm transition-colors ${i.id === atual ? "border-accent bg-accent text-accent-on" : "border-line-strong text-fg hover:border-fg"}`}
              >
                <span className="font-medium">{i.nome}</span>
                <span className="hidden opacity-80 md:inline">{i.ideia}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** Tela do produto numa moldura reta, com sombra leve. */
export function Tela({ chave, prioridade = false, className = "" }: { chave: ChaveTela; prioridade?: boolean; className?: string }) {
  const tela = t.telas[chave];
  return (
    <div className={`overflow-hidden border border-line-strong bg-white shadow-[0_24px_60px_-30px_rgba(40,20,120,0.45)] ${className}`}>
      <Image src={tela.src} alt={tela.alt} width={1600} height={1000} priority={prioridade} sizes="(min-width: 1024px) 60vw, 100vw" className="block h-auto w-full" />
    </div>
  );
}

export function Rotulo({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.2em] ${className || "text-fg-muted"}`}>{children}</p>;
}

/** Lugar da imagem de Gestão de Ativos, que ainda não existe. */
export function TelaPendente({ className = "" }: { className?: string }) {
  return (
    <div className={`flex aspect-[16/10] flex-col justify-between border border-dashed border-brand-blue/60 bg-brand-blue/5 p-6 ${className}`}>
      <div className="grid grid-cols-4 gap-3" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <span key={i} className="h-12 border border-brand-blue/30 bg-brand-blue/10" />
        ))}
      </div>
      <p className="text-sm text-fg-muted">{t.avisoProvisorio}</p>
    </div>
  );
}

/** Os dois produtos lado a lado, cada um com o próprio botão. */
export function DoisProdutos({ titulo = t.produtos.titulo, eyebrow = t.produtos.eyebrow }: { titulo?: string; eyebrow?: string }) {
  const { compras, ativos } = t.produtos;
  return (
    <section id="produtos" className="border-t border-line py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <Rotulo>{eyebrow}</Rotulo>
          <h2 className="mt-4 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{titulo}</h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          <Reveal className="flex flex-col border border-line-strong border-t-4 border-t-accent bg-surface p-6 sm:p-8">
            <Tela chave="cotacoes" />
            <h3 className="mt-8 text-2xl font-medium tracking-[-0.02em] text-fg sm:text-3xl">{compras.nome}</h3>
            <p className="mt-3 text-lg leading-relaxed text-fg-muted">{compras.promessa}</p>
            <Lista itens={compras.pontos} />
            <div className="mt-8 flex flex-wrap gap-3">
              <BotaoDemo />
              <a href="#compras" className={`${BOTAO} border border-line-strong text-fg hover:border-fg`}><span className="whitespace-nowrap">{t.cta.verCompras}</span></a>
            </div>
          </Reveal>
          <Reveal className="flex flex-col border border-line-strong border-t-4 border-t-brand-blue bg-surface p-6 sm:p-8">
            <TelaPendente />
            <h3 className="mt-8 text-2xl font-medium tracking-[-0.02em] text-fg sm:text-3xl">{ativos.nome}</h3>
            <p className="mt-3 text-lg leading-relaxed text-fg-muted">{ativos.promessa}</p>
            <Lista itens={ativos.pontos} />
            <div className="mt-8 flex flex-wrap gap-3">
              <BotaoContato principal />
              <a href="#ativos" className={`${BOTAO} border border-line-strong text-fg hover:border-fg`}><span className="whitespace-nowrap">{t.cta.verAtivos}</span></a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Lista({ itens }: { itens: readonly string[] }) {
  return (
    <ul className="mt-6 flex flex-col gap-3">
      {itens.map((p) => (
        <li key={p} className="flex gap-3 text-base text-fg">
          <Check size={18} weight="bold" aria-hidden="true" className="mt-1 shrink-0 text-accent-text" />
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
}

/** Seção própria de Gestão de Ativos: texto, imagem pendente e contato. */
export function BlocoAtivos() {
  const a = t.ativos;
  return (
    <section id="ativos" className="border-t border-line py-20 sm:py-24">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <Rotulo className="text-brand-blue">{a.eyebrow}</Rotulo>
          <h2 className="mt-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{a.titulo}</h2>
          <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-fg-muted">{a.texto}</p>
          <Lista itens={t.produtos.ativos.pontos} />
          <div className="mt-8"><BotaoContato principal rotulo={a.cta} /></div>
        </Reveal>
        <Reveal className="lg:col-span-7"><TelaPendente /></Reveal>
      </div>
    </section>
  );
}

/** Quatro fatos que a /nexo já publica, em números grandes. */
export function PorQue({ escuro = false }: { escuro?: boolean }) {
  const p = t.porQue;
  return (
    <section className={escuro ? "bg-brand-ink py-20 text-brand-paper sm:py-24" : "border-t border-line py-20 sm:py-24"}>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <Rotulo className={escuro ? "text-white/60" : ""}>{p.eyebrow}</Rotulo>
          <h2 className={`mt-4 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] sm:text-5xl ${escuro ? "" : "text-fg"}`}>{p.titulo}</h2>
        </Reveal>
        <dl className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {p.itens.map((i) => (
            <Reveal key={i.numero} className={`border-t pt-6 ${escuro ? "border-white/25" : "border-line-strong"}`}>
              <dt className={`text-3xl font-medium tracking-[-0.02em] ${escuro ? "" : "text-fg"}`}>{i.numero}</dt>
              <dd className={`mt-3 text-base leading-relaxed ${escuro ? "text-white/70" : "text-fg-muted"}`}>{i.texto}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Faixa de contato que se repete entre os blocos. */
export function FaixaContato({ comDemo = false }: { comDemo?: boolean }) {
  const f = t.faixaContato;
  return (
    <section className="bg-accent text-accent-on">
      <Reveal className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-3xl font-medium tracking-[-0.02em] sm:text-4xl">{f.titulo}</h2>
          <p className="mt-4 max-w-[56ch] text-base leading-relaxed opacity-90 sm:text-lg">{f.texto}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a href="#contato" className={`${BOTAO} bg-brand-paper text-brand-ink`}>
            <span className="whitespace-nowrap">{t.cta.contato}</span>
            <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
          </a>
          {comDemo ? (
            <a href={ROTA_NEXO_DEMO} className={`${BOTAO} border border-white/50 hover:border-white`}><span className="whitespace-nowrap">{t.cta.demo}</span></a>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}
