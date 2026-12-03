import { Fragment } from "react";
import Image from "next/image";
import { nexoPaginas as t } from "@/lib/nexo-paginas";
import { capasNexo } from "@/lib/nexo-capas";
import { BotaoContato, BotaoDemo, Rotulo, type ChaveTela } from "./Pecas";

/* Três propostas de capa para as páginas do Nexo (prévia, 2026-12-03). Todas
   escuras, superfície reta, só CSS; o estado sem animação é o completo. */

export type Produto = "compras" | "ativos";
export type Opcao = "a" | "b" | "c";

function dados(p: Produto) {
  const extra = capasNexo[p];
  const base = p === "compras" ? t.compras.hero : t.gestaoAtivos.hero;
  /* A manchete nova (três verbos) abre a capa; a pergunta de hoje vira apoio. */
  return { capa: { ...base, titulo: extra.manchete, texto: `${base.titulo.join(" ")} ${base.texto}` }, extra };
}

function Titulo({ linhas, className = "" }: { linhas: readonly string[]; className?: string }) {
  return (
    <h1 className={`font-medium leading-[1.06] tracking-[-0.03em] ${className}`}>
      {linhas.map((l, i) => (
        <Fragment key={l}>
          <span className="block">{l}</span>
          {i < linhas.length - 1 ? " " : null}
        </Fragment>
      ))}
    </h1>
  );
}

function Botoes({ p }: { p: Produto }) {
  return (
    <div className="mt-10 flex flex-wrap gap-3">
      <BotaoContato principal />
      {p === "compras" ? <BotaoDemo escuro /> : null}
    </div>
  );
}

function img(chave: string) {
  return t.telas[chave as ChaveTela];
}

/* A: o painel em perspectiva. Três telas reais empilhadas num plano inclinado,
   sobre a malha e um brilho violeta, com avisos do agente que sobem e descem. */
function CapaA({ p }: { p: Produto }) {
  const { capa, extra } = dados(p);
  return (
    <section className="capa-a relative overflow-hidden bg-brand-ink text-brand-paper">
      <div aria-hidden="true" className="capa-malha absolute inset-0" />
      <div aria-hidden="true" className="capa-brilho absolute -right-40 top-0 size-[900px] rounded-full" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-24 sm:px-8 lg:min-h-[640px] lg:grid-cols-[1fr_1.1fr] lg:py-28">
        <div>
          <Rotulo className="text-white/60">{capa.eyebrow}</Rotulo>
          <Titulo linhas={capa.titulo} className="mt-6 max-w-[22ch] text-[min(8vw,2.3rem)] sm:text-5xl lg:text-6xl" />
          <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-white/75">{capa.texto}</p>
          <Botoes p={p} />
        </div>
        <div aria-hidden="true" className="capa-a-palco relative mx-auto h-[360px] w-full max-w-[640px] sm:h-[440px]">
          {extra.telas.map((c, i) => {
            const tela = img(c);
            return (
              <div key={c} className="capa-a-tela absolute border border-white/20 bg-white" style={{ ["--i" as string]: i }}>
                <Image src={tela.src} alt="" width={tela.w} height={tela.h} sizes="(min-width: 1024px) 40vw, 90vw" priority={i === 0} className="block h-auto w-full" />
              </div>
            );
          })}
          {extra.avisos.map((a, i) => (
            <span key={a} className="capa-a-aviso absolute bg-accent px-3.5 py-2 text-xs font-medium text-accent-on" style={{ ["--i" as string]: i }}>
              {a}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* B: do caos à ordem. À esquerda o que entra (arquivos e recados soltos,
   tortos e riscados), à direita o que o Nexo entrega, alinhado e com visto.
   Uma linha violeta varre as linhas e cada uma "endireita" na sua vez. */
function CapaB({ p }: { p: Produto }) {
  const { capa, extra } = dados(p);
  return (
    <section className="relative overflow-hidden bg-brand-ink text-brand-paper">
      <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-28">
        <Rotulo className="text-white/60">{capa.eyebrow}</Rotulo>
        <Titulo linhas={capa.titulo} className="mt-6 max-w-[24ch] text-[min(8vw,2.3rem)] sm:text-5xl lg:text-7xl" />
        <p className="mt-8 max-w-[58ch] text-lg leading-relaxed text-white/75 sm:text-xl">{capa.texto}</p>
        <Botoes p={p} />
        <div aria-hidden="true" className="mt-16 grid grid-cols-1 gap-x-10 md:grid-cols-[1fr_auto_1fr]">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">{extra.caosTitulo}</p>
          <span className="hidden md:block" />
          <p className="mb-3 hidden font-mono text-[11px] uppercase tracking-[0.2em] text-brand-periwinkle md:block">{extra.ordemTitulo}</p>
          {extra.caos.map((l, i) => (
            <Fragment key={l.de}>
              <div className="capa-b-caos border border-dashed border-white/25 px-4 py-3 text-sm text-white/55 line-through decoration-white/30" style={{ ["--i" as string]: i }}>
                {l.de}
              </div>
              <span className="capa-b-fio hidden self-center md:block" style={{ ["--i" as string]: i }} />
              <div className="capa-b-ordem mt-2 flex items-center gap-3 border border-brand-periwinkle/60 bg-white/5 px-4 py-3 text-sm font-medium md:mt-0" style={{ ["--i" as string]: i }}>
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] text-accent-on">✓</span>
                {l.para}
              </div>
              <div className="h-3 md:col-span-3" />
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

/* C: a órbita (a ideia da hero da dgenny, com a nossa linguagem). O Nexo no
   centro e as etapas do processo em órbita, de pé enquanto giram. */
function CapaC({ p }: { p: Produto }) {
  const { capa, extra } = dados(p);
  const n = extra.etapas.length;
  return (
    <section className="relative overflow-hidden bg-brand-ink text-brand-paper">
      <div aria-hidden="true" className="capa-malha absolute inset-0 opacity-60" />
      <div aria-hidden="true" className="capa-brilho absolute left-1/2 top-1/2 size-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-24 sm:px-8 lg:min-h-[680px] lg:grid-cols-[1fr_1fr] lg:py-28">
        <div>
          <Rotulo className="text-white/60">{capa.eyebrow}</Rotulo>
          <Titulo linhas={capa.titulo} className="mt-6 text-[min(8vw,2.3rem)] sm:text-5xl lg:text-7xl" />
          <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-white/75">{capa.texto}</p>
          <Botoes p={p} />
        </div>
        <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[520px]">
          <div className="absolute inset-[22%] rounded-full border border-white/10" />
          <div className="absolute inset-0 rounded-full border border-white/15" />
          <div className="absolute inset-[34%] grid place-items-center rounded-full bg-accent shadow-[0_0_80px_rgba(118,7,232,0.7)]">
            <Image src="/nexo-icone-branco.svg" alt="" width={72} height={72} className="size-[45%]" />
          </div>
          <div className="capa-o-anel absolute inset-0">
            {extra.etapas.map((e, i) => (
              <span key={e} className="capa-o-chip absolute left-1/2 top-1/2" style={{ ["--a" as string]: `${(360 / n) * i - 90}deg` }}>
                <span className="block -translate-x-1/2 -translate-y-1/2"><span className="capa-o-contra block whitespace-nowrap border border-brand-periwinkle/50 bg-brand-ink px-3 py-1.5 text-xs text-white sm:text-sm">{e}</span></span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Seis sinais, no estilo da seção de dor da dgenny: o que a pessoa
   reconhece da rotina dela antes de ouvir falar do produto. */
export function Sinais({ produto }: { produto: Produto }) {
  const { extra } = dados(produto);
  return (
    <section className="bg-brand-paper py-16 text-brand-ink sm:py-20">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Rotulo className="text-brand-ink/60">Sinais de que está na hora</Rotulo>
        <ul className="mt-8 grid grid-cols-1 gap-px border border-brand-ink/15 bg-brand-ink/15 sm:grid-cols-2 lg:grid-cols-3">
          {extra.sinais.map((s, i) => (
            <li key={s} className="flex gap-4 bg-brand-paper p-6 text-lg leading-snug">
              <span className="font-mono text-sm text-accent-text">{String(i + 1).padStart(2, "0")}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CapaProposta({ opcao, produto }: { opcao: Opcao; produto: Produto }) {
  if (opcao === "a") return <CapaA p={produto} />;
  if (opcao === "b") return <CapaB p={produto} />;
  return <CapaC p={produto} />;
}
