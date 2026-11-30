import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Broadcast,
  CalendarCheck,
  CalendarDots,
  EnvelopeSimple,
  InstagramLogo,
  ListNumbers,
  PencilSimpleLine,
  SealCheck,
  SealPercent,
  Star,
  Tag,
  Target,
  Timer,
  UsersThree,
  WhatsappLogo,
} from "@phosphor-icons/react/dist/ssr";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Marquee } from "@/components/ui/Marquee";
import { PausaAnimacao } from "@/components/ui/PausaAnimacao";
import { Reveal } from "@/components/ui/Reveal";
import { FilmeHero } from "@/components/sections/cursos/FilmeHero";
import { DepoimentoAluna } from "@/components/sections/cursos/DepoimentoAluna";
import { SecaoFaq } from "@/components/sections/Faq";
import { BarraBolsas } from "@/components/sections/bolsas/BarraBolsas";
import { Contagem } from "@/components/sections/bolsas/Contagem";
import { InscricaoForm } from "@/components/sections/bolsas/InscricaoForm";
import { MEDICAO_BOLSAS, MedidorPagina } from "@/components/site/MedidorPagina";
import { JsonLd } from "@/components/seo/JsonLd";
import { bolsas as t, cursos, PRECO_FUNDADOR, PRECO_MENSAL } from "@/lib/content";
import { agoraBolsas, descontoFundador, faseDasInscricoes, INSCRICOES_ABREM, INSCRICOES_FECHAM } from "@/lib/bolsas/regras";
import { VALOR_ASSINATURA_CENTAVOS } from "@/lib/assinatura/regras";
import { faqJsonLd, ogDaPagina } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: t.meta.titulo },
  description: t.meta.descricao,
  alternates: { canonical: "/bolsas" },
  openGraph: ogDaPagina("/bolsas", t.meta.titulo, t.meta.descricao),
};

/* Dinâmica porque o formulário e a contagem dependem da hora: abre em 23/11 e
   fecha às 23h59 de 05/12. Estática, a página ficaria presa na fase do build. */
export const dynamic = "force-dynamic";

/**
 * Desafio Prova Real (/bolsas). Nasceu em 2026-11-03 como Desafio das 50
 * Bolsas e foi refeito em 2026-11-18 a partir do mapa da campanha.
 *
 * Desenho de 2026-11-03 (pedidos do Rodrigo: "falta um botão grande para
 * cadastro, a página tá muito poluída, precisa ser mais visual e convidativa,
 * use motions"): capa escura com a oferta, o botão grande e a contagem; cada
 * seção com UMA imagem que diz o essencial (linha do tempo, os números da
 * entrega, os critérios, os passos da bolsa) e o detalhe nas perguntas
 * frequentes e no regulamento. Um botão fixo acompanha a rolagem até o
 * formulário.
 *
 * Desde 2026-11-30 as bolsas vão para as 50 primeiras inscrições e a
 * inscrição pede só o e-mail e o E-Proc da empresa (pedidos do Rodrigo:
 * "vamos reduzir a fricção" e "dar as bolsas a 50 primeiras inscricoes"). A
 * seção dos quatro critérios virou a da ordem de chegada.
 */
const eyebrow = "font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted";
const h2 = "mt-5 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl lg:text-6xl";
const ICONES_GANHA = [CalendarCheck, WhatsappLogo, Tag];
const ICONES_EXCLUSIVO = [UsersThree, Timer, SealPercent, CalendarDots];
const ICONES_ETAPA = [PencilSimpleLine, SealCheck, Broadcast, CalendarCheck];
const ICONES_ORDEM = [EnvelopeSimple, ListNumbers, Broadcast];
const ICONES_PASSO = [CalendarCheck, Target, Star, Tag];

/* A vitrine da /cursos, achatada: as capas da faixa e os números da seção
   "O que a bolsa abre" saem dela, então mudam sozinhos quando ela muda. */
type CapaVitrine = { nome: string; capa: string; emBreve?: boolean };
const capas: CapaVitrine[] = cursos.vitrine.linhas.flatMap((l): CapaVitrine[] => [...l.cursos]);
const cursosNoAr = capas.filter((c) => !c.emBreve).length;
const cursosChegando = capas.length - cursosNoAr;
const trilhas = cursos.vitrine.linhas.length;

export default function PaginaBolsas() {
  const agora = agoraBolsas();
  const fase = faseDasInscricoes(agora);
  const { capa, oferta } = t;
  const desconto = descontoFundador(VALOR_ASSINATURA_CENTAVOS);
  const contagem =
    fase === "antes"
      ? { alvo: INSCRICOES_ABREM.getTime(), rotulo: "abre" as const }
      : fase === "abertas"
        ? { alvo: INSCRICOES_FECHAM.getTime(), rotulo: "fecha" as const }
        : null;

  return (
    <>
      <JsonLd dados={faqJsonLd(t.faq.itens)} />
      <Nav />
      <main id="conteudo" className="pt-16">
        {/* CAPA (redesenhada em 2026-11-03, pedido do Rodrigo: "mais destaque
            aos benefícios", "mostrar exclusividade", "ser mais ousado no
            layout", sem animação na capa). A foto sangra até a borda direita;
            a oferta é a manchete; o "50" vazado e a faixa de baixo dizem que
            é exclusivo. Superfície escura nos dois temas (.bolsas-capa). */}
        <section className="bolsas-capa relative isolate flex min-h-[calc(100dvh-4rem)] flex-col overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 -z-10 lg:left-auto lg:w-[60%] lg:[mask-image:linear-gradient(to_right,transparent_0%,black_50%)]">
            <Image src={oferta.foto.src} alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-[70%_center] opacity-35 lg:opacity-100" />
            {/* No desktop a foto se dissolve no fundo por máscara (um degradê de
                cor deixava emenda, porque o fundo da capa não é uma cor só); no
                celular ela fica atrás do texto, escurecida. */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1017] via-[#0d1017]/40 to-transparent lg:hidden" />
            <p className="bolsas-contorno absolute right-6 bottom-24 hidden text-[13rem] leading-[0.8] font-medium tracking-[-0.06em] lg:block xl:text-[16rem]">
              {oferta.vagasNumero}
            </p>
          </div>

          <div className="relative mx-auto flex w-full max-w-[1400px] flex-1 items-center px-5 py-12 sm:px-8 sm:py-14">
            <div className="max-w-[640px]">
              <p className="hero-fade font-mono text-[11px] uppercase tracking-[0.22em] text-brand-paper/70" style={{ animationDelay: "40ms" }}>
                {capa.kicker}
              </p>
              <h1 className="mt-6 text-brand-paper">
                <span className="block overflow-hidden pb-[0.08em]">
                  <span
                    className="hero-line block text-[min(19vw,5.5rem)] font-medium leading-[0.92] tracking-[-0.055em] text-brand-sky sm:text-[6.5rem] xl:text-[7.25rem]"
                    style={{ animationDelay: "100ms" }}
                  >
                    {oferta.gratis}
                  </span>
                </span>{" "}
                <span
                  className="hero-fade mt-4 block max-w-[26ch] text-[min(7vw,1.75rem)] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[2rem]"
                  style={{ animationDelay: "200ms" }}
                >
                  {capa.titulo}.
                </span>
              </h1>

              <div className="hero-fade mt-7 flex flex-wrap items-end gap-x-5 gap-y-3" style={{ animationDelay: "300ms" }}>
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-brand-paper">
                  <span className="text-xl text-brand-paper/75">{oferta.depois}</span>{" "}
                  <span className="sr-only">{oferta.de}</span>{" "}
                  <del className="tnum text-2xl text-brand-paper/50 decoration-2">{PRECO_MENSAL}</del>{" "}
                  <span className="sr-only">{oferta.por}</span>{" "}
                  <strong className="tnum text-6xl font-medium tracking-[-0.04em]">{PRECO_FUNDADOR}</strong>{" "}
                  <span className="text-lg text-brand-paper/75">{oferta.porMes}</span>
                </p>
                <p className="mb-2 -rotate-6 bg-brand-sky px-3 py-1.5 font-mono text-lg font-medium text-brand-ink">
                  <span aria-hidden="true">{oferta.desconto(desconto)}</span>
                  <span className="sr-only">{oferta.descontoLongo(desconto)}</span>
                </p>
              </div>
              <p className="hero-fade mt-3 max-w-[52ch] text-sm leading-relaxed text-brand-paper/65" style={{ animationDelay: "320ms" }}>
                {oferta.nota}
              </p>

              <div className="hero-fade mt-8 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-10" style={{ animationDelay: "400ms" }}>
                {fase !== "encerradas" ? (
                  <a
                    id="cta-bolsas"
                    href="#inscricao"
                    className="bolsas-cta group inline-flex w-full shrink-0 items-center justify-center gap-3 rounded-control bg-accent px-10 py-5 text-lg font-medium text-accent-on transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98] sm:w-fit sm:px-12 sm:text-xl"
                  >
                    <span className="whitespace-nowrap">{capa.cta}</span>
                    <ArrowDown size={22} weight="bold" className="transition-transform duration-300 group-hover:translate-y-1" />
                  </a>
                ) : (
                  <p className="max-w-[46ch] text-lg font-medium text-brand-paper">{t.fases.encerradas}</p>
                )}
                {/* No celular a contagem fica aqui; no desktop, no selo sobre a foto. */}
                {contagem ? (
                  <div className="lg:hidden">
                    <Contagem alvo={contagem.alvo} agora={agora.getTime()} rotulo={contagem.rotulo} claro />
                  </div>
                ) : null}
              </div>
              {fase !== "encerradas" ? <p className="mt-4 text-sm text-brand-paper/60">{capa.gratis}</p> : null}
            </div>
            {contagem ? (
              <div className="cinehero-chip absolute top-12 right-8 hidden p-6 lg:block">
                <Contagem alvo={contagem.alvo} agora={agora.getTime()} rotulo={contagem.rotulo} claro />
              </div>
            ) : null}
          </div>

          {/* A faixa da exclusividade, de ponta a ponta no pé da capa. */}
          <div className="relative border-t border-white/10 bg-black/30 backdrop-blur-sm">
            <ul className="mx-auto flex max-w-[1400px] flex-wrap gap-x-10 gap-y-3 px-5 py-5 sm:px-8">
              {oferta.exclusivos.map((item, i) => {
                const Icone = ICONES_EXCLUSIVO[i] ?? Star;
                return (
                  <li key={item} className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.14em] text-brand-paper/85">
                    <Icone size={18} aria-hidden="true" className="text-brand-sky" />
                    {item}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* O QUE A BOLSA ABRE (pedido do Rodrigo: "use prints e vídeos do site
            cursos"): o filme da hero da /cursos e as capas da vitrine
            correndo, com os números calculados da própria vitrine. */}
        <section aria-labelledby="plataforma" className="bolsas-capa relative overflow-hidden py-24 sm:py-32">
          <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-paper/65">{t.plataforma.eyebrow}</p>
              <h2 id="plataforma" className="mt-5 max-w-[18ch] text-4xl font-medium tracking-[-0.03em] text-brand-paper sm:text-5xl lg:text-6xl">
                {t.plataforma.titulo}
              </h2>
              <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-brand-paper/75">{t.plataforma.texto}</p>
              <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
                {[
                  [cursosNoAr, t.plataforma.cursosNoAr],
                  [trilhas, t.plataforma.trilhas],
                  [cursosChegando, t.plataforma.chegando],
                ].map(([n, rotulo]) => (
                  <div key={rotulo} className="flex flex-col-reverse gap-1">
                    <dt className="text-sm leading-snug text-brand-paper/65">{rotulo}</dt>
                    <dd className="tnum text-5xl font-medium tracking-[-0.04em] text-brand-sky sm:text-6xl">{n}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            {/* O filme tem fundo claro: numa faixa escura, solto, parecia um
                bloco branco. Na moldura escura, lê como a tela de um tablet. */}
            <div className="lg:col-span-5 lg:col-start-8">
              <div className="mx-auto w-fit rounded-[2rem] border border-white/10 bg-brand-ink p-3 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] sm:p-4">
                <div className="w-[min(78vw,440px)] overflow-hidden rounded-[1.25rem]">
                  <FilmeHero src={cursos.filmeHero.video} poster={cursos.filmeHero.poster} rotulos={t.plataforma.filme} />
                </div>
              </div>
            </div>
          </div>
          <PausaAnimacao textos={t.plataforma.faixa} className="mt-20 flex flex-col gap-3">
            <p className="sr-only">{t.plataforma.faixa.rotulo}</p>
            {[capas.slice(0, Math.ceil(capas.length / 2)), capas.slice(Math.ceil(capas.length / 2))].map((fileira, f) => (
              <Marquee key={f} duration={f === 0 ? "120s" : "140s"} className={f === 1 ? "[&_.marquee-track]:[animation-direction:reverse]" : ""}>
                {fileira.map((c) => (
                  <Image key={c.capa} src={c.capa} alt={c.nome} width={140} height={213} sizes="140px" className="h-[213px] w-[140px] shrink-0" />
                ))}
              </Marquee>
            ))}
          </PausaAnimacao>
        </section>

        {/* COMO FUNCIONA: a linha do tempo se desenha com a rolagem. */}
        <section aria-labelledby="etapas" className="py-24 sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Reveal>
              <p className={eyebrow}>{t.etapas.eyebrow}</p>
              <h2 id="etapas" className={h2}>
                {t.etapas.titulo}
              </h2>
            </Reveal>
            <div className="relative mt-16">
              <div aria-hidden="true" className="absolute top-7 right-0 left-0 hidden h-0.5 bg-line lg:block">
                <div className="bolsas-barra h-full bg-accent" />
              </div>
              <ol className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                {t.etapas.itens.map((e, i) => {
                  const Icone = ICONES_ETAPA[i] ?? CalendarCheck;
                  return (
                    <li key={e.nome} className="relative">
                      <Reveal>
                        <span aria-hidden="true" className="relative grid size-14 place-items-center rounded-full bg-accent text-accent-on shadow-[0_12px_30px_-12px_rgba(118,7,232,0.8)]">
                          <Icone size={26} />
                        </span>
                        <p className="mt-6 font-mono text-sm uppercase tracking-[0.12em] text-accent-text">{e.quando}</p>
                        <h3 className="mt-2 text-2xl font-medium tracking-[-0.02em] text-fg">{e.nome}</h3>
                        <p className="mt-2 max-w-[30ch] text-fg-muted">{e.texto}</p>
                      </Reveal>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>

        {/* A TROCA: o que se entrega em três números; o que se ganha em blocos. */}
        <section aria-labelledby="trocas" className="border-t border-line bg-surface py-24 sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Reveal>
              <p className={eyebrow}>{t.trocas.eyebrow}</p>
              <h2 id="trocas" className={h2}>
                {t.trocas.titulo}
              </h2>
            </Reveal>
            <div className="mt-16 grid gap-16 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <h3 className={eyebrow}>{t.trocas.entrega.titulo}</h3>
                <ul className="mt-6 flex flex-col">
                  {t.trocas.numeros.map((n) => (
                    <li key={n.rotulo} className="border-t border-line">
                      <Reveal className="flex items-baseline gap-6 py-5">
                        <span className="tnum min-w-[2.2ch] text-7xl font-medium leading-none tracking-[-0.05em] text-accent-text sm:text-8xl">{n.valor}</span>
                        <span className="text-xl leading-snug text-fg">{n.rotulo}</span>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-6 lg:col-start-7">
                <h3 className={eyebrow}>{t.trocas.ganha.titulo}</h3>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {t.trocas.ganha.itens.map((item, i) => {
                    const Icone = ICONES_GANHA[i] ?? Tag;
                    return (
                      <li key={item} className={i === t.trocas.ganha.itens.length - 1 ? "sm:col-span-2" : ""}>
                        <Reveal className={`flex h-full flex-col gap-5 border p-6 ${i === t.trocas.ganha.itens.length - 1 ? "border-accent bg-accent text-accent-on" : "border-line bg-bg"}`}>
                          <Icone size={30} aria-hidden="true" className={i === t.trocas.ganha.itens.length - 1 ? "" : "text-accent-text"} />
                          <span className={`text-lg leading-snug ${i === t.trocas.ganha.itens.length - 1 ? "" : "text-fg"}`}>{item}</span>
                        </Reveal>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            <Reveal className="mt-16 grid gap-6 border-t border-line pt-8 md:grid-cols-2 md:gap-10">
              <p className="max-w-[56ch] leading-relaxed text-fg-muted">{t.trocas.naoSelecionado}</p>
              <p className="max-w-[56ch] leading-relaxed text-fg-muted">
                <span className="font-medium text-fg">{t.quem.titulo}: </span>
                {t.quem.texto}
              </p>
            </Reveal>
          </div>
        </section>

        {/* A ORDEM DE CHEGADA (2026-11-30): substituiu os quatro critérios de
            seleção. Três blocos e o convite para seguir a Academy, sem peso. */}
        <section aria-labelledby="ordem" className="border-t border-line py-24 sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Reveal>
              <p className={eyebrow}>{t.ordem.eyebrow}</p>
              <h2 id="ordem" className={h2}>
                {t.ordem.titulo}
              </h2>
            </Reveal>
            <ul className="mt-16 grid gap-3 md:grid-cols-3">
              {t.ordem.itens.map((c, i) => {
                const Icone = ICONES_ORDEM[i] ?? ListNumbers;
                return (
                  <li key={c.nome}>
                    <Reveal className="flex h-full flex-col gap-4 border border-line bg-surface p-6">
                      <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-accent text-accent-on">
                        <Icone size={24} />
                      </span>
                      <h3 className="text-xl font-medium leading-snug text-fg">{c.nome}</h3>
                      <p className="text-fg-muted">{c.texto}</p>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
            <Reveal className="mt-10 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[60ch] leading-relaxed text-fg-muted">{t.ordem.nota}</p>
              <a
                href={t.ordem.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-control border border-line-strong px-6 py-3 font-medium text-fg transition-colors hover:border-fg"
              >
                <InstagramLogo size={20} aria-hidden="true" />
                {t.ordem.instagram.rotulo}
                <ArrowUpRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </Reveal>
          </div>
        </section>

        {/* A BOLSA: faixa escura, um passo por bloco, um ícone por passo. */}
        <section aria-labelledby="bolsa" className="bolsas-capa py-24 sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-paper/65">{t.bolsa.eyebrow}</p>
              <h2 id="bolsa" className="mt-5 max-w-[20ch] text-4xl font-medium tracking-[-0.03em] text-brand-paper sm:text-5xl lg:text-6xl">
                {t.bolsa.titulo}
              </h2>
              <p className="mt-5 text-lg text-brand-paper/70">{t.bolsa.periodo}</p>
            </Reveal>
            <ol className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {t.bolsa.passos.map((p, i) => {
                const Icone = ICONES_PASSO[i] ?? Target;
                return (
                  <li key={p.titulo}>
                    <Reveal className="flex h-full flex-col gap-4 border border-white/12 bg-white/[0.04] p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-sky/15 text-brand-sky">
                          <Icone size={24} />
                        </span>
                        <p className="bg-brand-sky px-2 py-1 text-right font-mono text-sm font-medium text-brand-ink">{p.quando}</p>
                      </div>
                      <h3 className="text-xl font-medium leading-snug text-brand-paper">{p.titulo}</h3>
                      <p className="text-brand-paper/70">{p.texto}</p>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Quem já fez um curso (depoimento da Denise, 2026-11-04). */}
        <DepoimentoAluna />

        {/* INSCRIÇÃO */}
        <section id="inscricao" aria-labelledby="inscricao-titulo" className="scroll-mt-16 border-t border-line bg-surface py-24 sm:py-32">
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
            <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
              <p className={eyebrow}>{t.formulario.eyebrow}</p>
              <h2 id="inscricao-titulo" className={h2}>
                {t.formulario.titulo}
              </h2>
              <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-fg-muted">
                {fase === "abertas" ? t.formulario.lead : t.fases[fase]}
              </p>
              {contagem ? (
                <div className="mt-10">
                  <Contagem alvo={contagem.alvo} agora={agora.getTime()} rotulo={contagem.rotulo} />
                </div>
              ) : null}
              <p className="mt-10 text-sm">
                <Link href="/bolsas/regulamento" className="text-fg underline" prefetch={false}>
                  {t.regulamentoPagina.titulo}
                </Link>
              </p>
              {/* Três capas da vitrine em leque: o que a inscrição pode abrir. */}
              <div aria-hidden="true" className="relative mt-14 hidden h-[260px] lg:block">
                {capas.slice(0, 3).map((c, i) => (
                  <Image
                    key={c.capa}
                    src={c.capa}
                    alt=""
                    width={150}
                    height={228}
                    sizes="150px"
                    className="absolute top-0 h-[228px] w-[150px] shadow-[0_24px_50px_-20px_rgba(19,23,35,0.55)]"
                    style={{ left: `${i * 110}px`, transform: `rotate(${(i - 1) * 6}deg) translateY(${i === 1 ? -10 : 8}px)`, zIndex: i === 1 ? 2 : 1 }}
                  />
                ))}
              </div>
            </div>
            {fase === "abertas" ? (
              <div className="border border-line bg-bg p-6 sm:p-8 lg:col-span-6 lg:col-start-7">
                <InscricaoForm />
              </div>
            ) : null}
          </div>
        </section>

        <SecaoFaq eyebrow={t.faq.eyebrow} titulo={t.faq.titulo} itens={t.faq.itens} />
      </main>
      {fase !== "encerradas" ? <BarraBolsas /> : null}
      <MedidorPagina medicao={MEDICAO_BOLSAS} />
      <Footer />
    </>
  );
}
