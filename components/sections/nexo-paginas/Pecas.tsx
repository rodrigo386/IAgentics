import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { LinkMedido } from "@/components/site/LinkMedido";
import { Reveal } from "@/components/ui/Reveal";
import { nexoPaginas as t } from "@/lib/nexo-paginas";
import { borrao } from "@/lib/borroes";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";

/* Peças dos três cenários da prévia da /nexo (2026-12-03). Ver
   lib/nexo-cenarios.ts. Superfície reta, como o resto do site. */

export type ChaveTela = Exclude<keyof typeof t.telas, "legenda">;

const BOTAO = "group inline-flex items-center gap-2 rounded-control px-7 py-3.5 font-medium";

export function BotaoDemo({ escuro = false }: { escuro?: boolean }) {
  return (
    <LinkMedido href={ROTA_NEXO_DEMO} evento="demo_convite_nexo" prefetch={false} className={`${BOTAO} ${escuro ? "border border-white/40 text-brand-paper hover:border-white" : "bg-accent text-accent-on hover:bg-accent-hover"}`}>
      <span className="whitespace-nowrap">{t.cta.demo}</span>
      <ArrowRight size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
    </LinkMedido>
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

/** Tela do produto sobre uma sombra leve, sem moldura. */
export function Tela({ chave, prioridade = false, className = "" }: { chave: ChaveTela; prioridade?: boolean; className?: string }) {
  const tela = t.telas[chave];
  return (
    <div className={`overflow-hidden bg-white shadow-[0_0_1px_rgb(var(--shadow-tint)/0.4),0_24px_60px_-30px_rgba(40,20,120,0.45)] ${className}`}>
      <Image src={tela.src} alt={tela.alt} width={tela.w} height={tela.h} priority={prioridade} sizes="(min-width: 1024px) 60vw, 100vw" {...borrao(tela.src)} className="block h-auto w-full" />
    </div>
  );
}

export function Rotulo({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.2em] ${className || "text-fg-muted"}`}>{children}</p>;
}

/** Quatro fatos que a /nexo já publica, em números grandes. */
export function PorQue({ escuro = false, eyebrow }: { escuro?: boolean; eyebrow?: string }) {
  const p = t.porQue;
  return (
    <section className={escuro ? "bg-brand-ink py-20 text-brand-paper sm:py-24" : "border-t border-line py-20 sm:py-24"}>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <Rotulo className={escuro ? "text-white/60" : ""}>{eyebrow ?? p.eyebrow}</Rotulo>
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
            <LinkMedido href={ROTA_NEXO_DEMO} evento="demo_convite_nexo" prefetch={false} className={`${BOTAO} border border-white/50 hover:border-white`}><span className="whitespace-nowrap">{t.cta.demo}</span></LinkMedido>
          ) : null}
        </div>
      </Reveal>
    </section>
  );
}
