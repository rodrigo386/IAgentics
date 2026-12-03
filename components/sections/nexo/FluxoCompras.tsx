"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { VideoVitrine } from "@/components/ui/VideoVitrine";
import { nexo as nexoPt } from "@/lib/content";
import { nexo as nexoEn } from "@/lib/content-en/nexo";
import { useLingua } from "@/lib/lingua-cliente";
import posterPassoAPasso from "@/public/nexo/nexo-compras-passos-v1-poster.jpg";

/**
 * O fluxo de compras de ponta a ponta, no desenho "trilho" (2026-12-03,
 * opção A de três, escolha do Rodrigo: a seção anterior tinha 2.000 px, com a
 * lista de sete passos correndo à esquerda e o vídeo pequeno preso num canto).
 *
 * Os sete passos ficam numa linha numerada sobre o vídeo, grande e
 * centralizado. Quem manda é o TEMPO DO VÍDEO (desde 2026-10-07):
 *   - o passo cujo capítulo está passando acende (`inicio` em content.ts,
 *     que sai de lib/nexo-filme-tempos.ts) e o texto dele aparece embaixo;
 *   - clicar num passo leva o vídeo até o capítulo dele.
 * No celular o trilho mostra só os números; o nome e o texto do passo da vez
 * estão logo abaixo do vídeo. Sem JavaScript fica o passo 01.
 */
/* Os tempos (`inicio`) são os mesmos nos dois idiomas: o vídeo é um só. */
const tempos = nexoPt.fluxo.passos.map((p) => p.inicio);
const capituloEm = (s: number) => tempos.reduce((atual, inicio, i) => (s >= inicio ? i : atual), -1);

export function NexoFluxoCompras() {
  const lingua = useLingua();
  const nexo = lingua === "en" ? nexoEn : nexoPt;
  const passos = nexo.fluxo.passos;
  const [ativo, setAtivo] = useState(0);
  const video = useRef<HTMLVideoElement | null>(null);

  function irPara(i: number) {
    setAtivo(i);
    const v = video.current;
    if (!v) return;
    v.currentTime = tempos[i];
    void v.play().catch(() => {});
  }

  return (
    <section className="border-t border-line py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="mx-auto max-w-[760px] text-center">
          {/* Lockup com o ícone do app, como no hero: o título carrega a marca. */}
          <h2 className="flex items-center justify-center gap-4 text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">
            <Image src="/nexo-app-icon.svg" alt="" width={512} height={512} className="size-10 shrink-0 sm:size-12" />
            {nexo.fluxo.titulo}
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-lg leading-relaxed text-fg-muted">{nexo.fluxo.lead}</p>
        </div>

        <ol className="mx-auto mt-12 grid max-w-[1100px] grid-cols-7 border-t border-line-strong">
          {passos.map((p, i) => (
            <li key={p.n}>
              <button
                type="button"
                onClick={() => irPara(i)}
                aria-current={ativo === i ? "step" : undefined}
                aria-label={`${nexo.fluxo.video.irPara} ${p.nome}`}
                className={`-mt-px block w-full border-t-2 pb-4 pt-3 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${ativo === i ? "border-accent" : "border-transparent hover:border-line-strong"}`}
              >
                <span className={`font-mono text-[11px] tracking-[0.16em] ${ativo === i ? "text-accent-text" : "text-fg-muted"}`}>{p.n}</span>
                <span className={`mt-1 hidden pr-3 text-sm leading-snug lg:block ${ativo === i ? "font-medium text-fg" : "text-fg-muted"}`}>{p.nome}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mx-auto max-w-[1100px]">
          <VideoVitrine
            className="aspect-video w-full"
            src={nexo.fluxo.video.src}
            poster={posterPassoAPasso}
            label={nexo.fluxo.video.label}
            textos={nexo.controlesVideo}
            controle={video}
            aoTempo={(s) => setAtivo(Math.max(0, capituloEm(s)))}
            semSom
          />
          <div className="mt-6 min-h-[7rem]">
            <h3 className="text-2xl font-medium tracking-[-0.02em] text-fg">
              <span className="mr-3 font-mono text-sm text-accent-text">{passos[ativo].n}</span>
              {passos[ativo].nome}
            </h3>
            <p className="mt-2 max-w-[70ch] text-lg leading-relaxed text-fg-muted">{passos[ativo].texto}</p>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted">{nexo.fluxo.video.legenda}</p>
        </div>
      </div>
    </section>
  );
}
