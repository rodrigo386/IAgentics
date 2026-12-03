"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { VideoVitrine } from "@/components/ui/VideoVitrine";
import { nexo } from "@/lib/content";
import posterPassoAPasso from "@/public/nexo/nexo-compras-passos-v1-poster.jpg";

/**
 * PRÉVIA (2026-12-03): três possibilidades para a seção "Processo de Compras
 * no Nexo", pedido do Rodrigo ("está ruim, pense em 3 possibilidades"). O
 * problema da atual: 2.000 px de altura, a lista de sete passos correndo
 * sozinha à esquerda e o vídeo pequeno, preso num canto, com um vazio embaixo.
 * As três cabem em cerca de uma tela. Só em português (a prévia é pt).
 */
export type OpcaoFluxo = "a" | "b" | "c";

const passos = nexo.fluxo.passos;
const tempos = passos.map((p) => p.inicio);
const capituloEm = (s: number) => tempos.reduce((atual, inicio, i) => (s >= inicio ? i : atual), -1);

function Cabeca({ centro = false }: { centro?: boolean }) {
  return (
    <div className={centro ? "mx-auto max-w-[760px] text-center" : ""}>
      <h2 className={`flex items-center gap-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl ${centro ? "justify-center" : ""}`}>
        <Image src="/nexo-app-icon.svg" alt="" width={512} height={512} className="size-10 shrink-0 sm:size-12" />
        {nexo.fluxo.titulo}
      </h2>
      <p className={`mt-5 max-w-[52ch] text-lg leading-relaxed text-fg-muted ${centro ? "mx-auto" : ""}`}>{nexo.fluxo.lead}</p>
    </div>
  );
}

function useFilme() {
  const [ativo, setAtivo] = useState(0);
  const video = useRef<HTMLVideoElement | null>(null);
  function irPara(i: number) {
    setAtivo(i);
    const v = video.current;
    if (!v) return;
    v.currentTime = tempos[i];
    void v.play().catch(() => {});
  }
  const filme = (className: string) => (
    <VideoVitrine
      className={className}
      src={nexo.fluxo.video.src}
      poster={posterPassoAPasso}
      label={nexo.fluxo.video.label}
      textos={nexo.controlesVideo}
      controle={video}
      aoTempo={(s) => setAtivo(Math.max(0, capituloEm(s)))}
      semSom
    />
  );
  return { ativo, irPara, filme };
}

/* A: o trilho. Os sete passos numa linha numerada sobre o vídeo grande; o
   passo da vez acende e o texto dele aparece embaixo. */
function OpcaoA() {
  const { ativo, irPara, filme } = useFilme();
  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
      <Cabeca centro />
      <ol className="mx-auto mt-12 grid max-w-[1100px] grid-cols-7 border-t border-line-strong">
        {passos.map((p, i) => (
          <li key={p.n}>
            <button
              type="button"
              onClick={() => irPara(i)}
              aria-current={ativo === i ? "step" : undefined}
              aria-label={`${nexo.fluxo.video.irPara} ${p.nome}`}
              className={`-mt-px block w-full border-t-2 pb-4 pt-3 text-left transition-colors duration-300 ${ativo === i ? "border-accent" : "border-transparent hover:border-line-strong"}`}
            >
              <span className={`font-mono text-[11px] tracking-[0.16em] ${ativo === i ? "text-accent-text" : "text-fg-muted"}`}>{p.n}</span>
              <span className={`mt-1 hidden pr-3 text-sm leading-snug lg:block ${ativo === i ? "font-medium text-fg" : "text-fg-muted"}`}>{p.nome}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mx-auto max-w-[1100px]">
        {filme("aspect-video w-full")}
        <div className="mt-6 min-h-[5.5rem]">
          <h3 className="text-2xl font-medium tracking-[-0.02em] text-fg">
            <span className="mr-3 font-mono text-sm text-accent-text">{passos[ativo].n}</span>
            {passos[ativo].nome}
          </h3>
          <p className="mt-2 max-w-[70ch] text-lg leading-relaxed text-fg-muted">{passos[ativo].texto}</p>
        </div>
      </div>
    </div>
  );
}

/* B: os capítulos. Vídeo grande à esquerda; à direita, só os sete nomes, e
   o da vez abre com o texto. */
function OpcaoB() {
  const { ativo, irPara, filme } = useFilme();
  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
      <Cabeca />
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-8">{filme("aspect-video w-full")}</div>
        <ol className="border-t border-line-strong lg:col-span-4">
          {passos.map((p, i) => {
            const aceso = ativo === i;
            return (
              <li key={p.n} className={`border-b transition-colors duration-300 ${aceso ? "border-accent" : "border-line"}`}>
                <h3>
                  <button type="button" onClick={() => irPara(i)} aria-expanded={aceso} className="flex w-full items-baseline gap-4 py-3.5 text-left">
                    <span className={`font-mono text-[11px] tracking-[0.16em] ${aceso ? "text-accent-text" : "text-fg-muted"}`}>{p.n}</span>
                    <span className={`text-lg tracking-[-0.01em] ${aceso ? "font-medium text-fg" : "text-fg-muted"}`}>{p.nome}</span>
                  </button>
                </h3>
                {aceso ? <p className="pb-4 pl-[2.3rem] text-base leading-relaxed text-fg-muted">{p.texto}</p> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/* C: a esteira. Sem vídeo: sete cartões com a tela de cada passo, lado a
   lado, que a pessoa arrasta ou rola. Tudo à vista, sem esperar o filme. */
function OpcaoC() {
  return (
    <div>
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Cabeca />
      </div>
      <ol tabIndex={0} aria-label={nexo.fluxo.titulo} className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6" style={{ paddingInline: "max(1.25rem, calc((100vw - 1400px) / 2 + 2rem))", scrollPaddingInline: "max(1.25rem, calc((100vw - 1400px) / 2 + 2rem))" }}>
        {passos.map((p, i) => (
          <li key={p.n} className="w-[82vw] shrink-0 snap-start border border-line-strong sm:w-[520px]">
            <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-brand-paper">
              <Image src={`/nexo/telas/fluxo-0${i + 1}-v1.jpg`} alt="" width={1280} height={800} sizes="520px" className="absolute inset-0 size-full object-cover object-left-top" />
            </div>
            <div className="p-6">
              <span className="font-mono text-[11px] tracking-[0.16em] text-accent-text">{p.n}</span>
              <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-fg">{p.nome}</h3>
              <p className="mt-3 text-base leading-relaxed text-fg-muted">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mx-auto max-w-[1400px] px-5 text-sm text-fg-muted sm:px-8">Arraste para o lado para ver os sete passos.</p>
    </div>
  );
}

export function FluxoOpcao({ opcao }: { opcao: OpcaoFluxo }) {
  return (
    <section id="fluxo-compras" className="border-t border-line py-20 sm:py-24">
      {opcao === "a" ? <OpcaoA /> : opcao === "b" ? <OpcaoB /> : <OpcaoC />}
    </section>
  );
}
