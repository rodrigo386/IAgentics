"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "@phosphor-icons/react";
import { atoDaCapa } from "@/lib/nexo-capa-tempos";
import { nexoPaginas as t } from "@/lib/nexo-paginas";
import { nexo } from "@/lib/content";
import poster from "@/public/nexo/nexo-capa-v1-poster.jpg";
import { Rotulo } from "./Pecas";

/**
 * PRÉVIA (2026-12-03, pedido do Rodrigo: "na hero, um vídeo estilizado do
 * Nexo funcionando ao vivo"; pediu as opções 1 e 3 em prévia). A capa do
 * Nexo Compras com o filme `nexo-capa` (telas reais, cursor e avisos
 * desenhados), em duas montagens:
 *   - "janela": o filme numa janela inclinada, no lugar das três telas;
 *   - "fundo": o filme atrás da manchete, escurecido, e o verbo do ato que
 *     está passando acende ("Peça. Compare. Aprove.").
 * Mudo, em laço, só com a capa na tela; sob reduced motion fica o pôster e o
 * botão de tocar. Tudo o que o filme diz está escrito na página, por isso o
 * vídeo é aria-hidden; o botão de pausa atende a WCAG 2.2.2.
 */
export function CapaFilme({ variante, children }: { variante: "janela" | "fundo"; children: React.ReactNode }) {
  const capa = t.compras.hero;
  const filme = t.compras.heroFilme;
  const ref = useRef<HTMLVideoElement | null>(null);
  const pausaDoVisitante = useRef(false);
  const pausaNossa = useRef(false);
  const [tocando, setTocando] = useState(false);
  const [pintado, setPintado] = useState(false);
  const [ato, setAto] = useState(0);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!pausaDoVisitante.current) void video.play().catch(() => {});
        } else if (!video.paused) {
          pausaNossa.current = true;
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  function alternar() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      pausaDoVisitante.current = false;
      void video.play().catch(() => {});
    } else {
      pausaDoVisitante.current = true;
      video.pause();
    }
  }

  const video = (
    <video
      ref={ref}
      aria-hidden="true"
      tabIndex={-1}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${pintado ? "opacity-100" : "opacity-0"}`}
      src={filme.src}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      onPlaying={() => {
        setPintado(true);
        setTocando(true);
      }}
      onPause={() => {
        if (!pausaNossa.current) pausaDoVisitante.current = true;
        pausaNossa.current = false;
        setTocando(false);
      }}
      onTimeUpdate={(e) => setAto(atoDaCapa(e.currentTarget.currentTime))}
    />
  );
  const botao = (
    <button
      type="button"
      onClick={alternar}
      aria-label={tocando ? nexo.controlesVideo.pausar : nexo.controlesVideo.continuar}
      className="relative inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors duration-150 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {tocando ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
    </button>
  );
  /* No fundo, o verbo da vez fica aceso e os outros recuam; parado (antes do
     primeiro quadro, em pausa ou sem animação), a manchete fica inteira. */
  const acende = variante === "fundo" && tocando;
  const texto = (
    <div>
      <Rotulo className="text-white/60">{capa.eyebrow}</Rotulo>
      <h1 className="mt-6 text-5xl font-medium leading-[1.06] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
        {capa.titulo.map((l, i) => (
          <Fragment key={l}>
            <span className={`block transition-opacity duration-500 motion-reduce:transition-none ${acende && i !== ato ? "opacity-35" : "opacity-100"}`}>{l}</span>
            {i < capa.titulo.length - 1 ? " " : null}
          </Fragment>
        ))}
      </h1>
      <p className="mt-8 max-w-[52ch] text-lg leading-relaxed text-white/75">{capa.texto}</p>
      <div className="mt-10 flex flex-wrap gap-3">{children}</div>
    </div>
  );

  if (variante === "fundo") {
    return (
      <section className="relative overflow-hidden bg-brand-ink text-brand-paper">
        <div aria-hidden="true" className="absolute inset-0 lg:left-[36%]">
          <Image src={poster} alt="" fill priority placeholder="blur" sizes="100vw" className="object-cover" />
          {video}
        </div>
        <div aria-hidden="true" className="capa-v-veu absolute inset-0" />
        <div className="relative mx-auto flex max-w-[1400px] flex-col justify-center px-5 py-24 sm:px-8 lg:min-h-[640px] lg:py-28">
          <div className="max-w-[640px]">{texto}</div>
          <div className="mt-12 flex items-center gap-4 lg:absolute lg:bottom-8 lg:right-8 lg:mt-0">
            <p className="max-w-[44ch] text-xs leading-relaxed text-white/75 lg:bg-brand-ink/80 lg:px-3 lg:py-2 lg:text-right">{filme.legenda}</p>
            {botao}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-brand-ink text-brand-paper">
      <div aria-hidden="true" className="capa-malha absolute inset-0" />
      <div aria-hidden="true" className="capa-brilho absolute -right-40 top-0 size-[900px] rounded-full" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-24 sm:px-8 lg:min-h-[640px] lg:grid-cols-[1fr_1.1fr] lg:py-28">
        {texto}
        <div>
          <div className="capa-v-palco mx-auto w-full max-w-[680px]">
            <div className="capa-v-janela border border-white/20 bg-[#eef2fb]">
              <div aria-hidden="true" className="flex h-7 items-center gap-1.5 border-b border-black/10 bg-white px-3">
                <span className="size-2 rounded-full bg-black/15" />
                <span className="size-2 rounded-full bg-black/15" />
                <span className="size-2 rounded-full bg-black/15" />
              </div>
              <div className="relative aspect-video">
                <Image src={poster} alt="" fill priority placeholder="blur" sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
                {video}
              </div>
            </div>
          </div>
          <div className="mx-auto mt-8 flex w-full max-w-[680px] items-center justify-between gap-4">
            <p className="text-xs leading-relaxed text-white/60">{filme.legenda}</p>
            {botao}
          </div>
        </div>
      </div>
    </section>
  );
}
