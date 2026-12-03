import { Fragment } from "react";
import Image from "next/image";
import { nexoPaginas as t } from "@/lib/nexo-paginas";
import { Rotulo, type ChaveTela } from "./Pecas";

/* A capa das páginas do Nexo (2026-12-03, opção A de três, escolha do
   Rodrigo): escura, com três telas reais empilhadas num plano inclinado sobre
   a malha e um brilho violeta, e avisos do agente que aparecem e somem. Só
   CSS (.capa-*, globals.css); o estado sem animação é o completo. */

type Capa = { eyebrow: string; titulo: readonly string[]; texto: string; telas: readonly string[]; avisos: readonly string[] };

export function CapaNexo({ capa, children }: { capa: Capa; children: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-brand-ink text-brand-paper">
      <div aria-hidden="true" className="capa-malha absolute inset-0" />
      <div aria-hidden="true" className="capa-brilho absolute -right-40 top-0 size-[900px] rounded-full" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-24 sm:px-8 lg:min-h-[640px] lg:grid-cols-[1fr_1.1fr] lg:py-28">
        <div>
          <Rotulo className="text-white/60">{capa.eyebrow}</Rotulo>
          <h1 className="mt-6 text-5xl font-medium leading-[1.06] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            {capa.titulo.map((l, i) => (
              <Fragment key={l}>
                <span className="block">{l}</span>
                {i < capa.titulo.length - 1 ? " " : null}
              </Fragment>
            ))}
          </h1>
          <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-white/75">{capa.texto}</p>
          <div className="mt-10 flex flex-wrap gap-3">{children}</div>
        </div>
        <div aria-hidden="true" className="capa-a-palco relative mx-auto h-[300px] w-full max-w-[640px] sm:h-[440px]">
          {capa.telas.map((c, i) => {
            const tela = t.telas[c as ChaveTela];
            return (
              <div key={c} className="capa-a-tela absolute border border-white/20 bg-white" style={{ ["--i" as string]: i }}>
                <Image src={tela.src} alt="" width={tela.w} height={tela.h} sizes="(min-width: 1024px) 40vw, 90vw" priority={i === capa.telas.length - 1} className="block h-auto w-full" />
              </div>
            );
          })}
          {capa.avisos.map((a, i) => (
            <span key={a} className="capa-a-aviso absolute bg-accent px-3.5 py-2 text-xs font-medium text-accent-on" style={{ ["--i" as string]: i }}>
              {a}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Seis sinais logo abaixo da capa (a ideia da seção de dor da dgenny): o que
   a pessoa reconhece da rotina dela antes de ouvir falar do produto. */
export function Sinais({ dados }: { dados: { titulo: string; itens: readonly string[] } }) {
  return (
    <section className="border-b border-line py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <h2 className="max-w-[22ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">{dados.titulo}</h2>
        <ul className="mt-10 grid grid-cols-1 gap-px border border-line-strong bg-line-strong sm:grid-cols-2 lg:grid-cols-3">
          {dados.itens.map((s, i) => (
            <li key={s} className="flex gap-4 bg-bg p-6 text-lg leading-snug text-fg">
              <span aria-hidden="true" className="font-mono text-sm text-accent-text">{String(i + 1).padStart(2, "0")}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
