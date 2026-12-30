import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { LinkMedido } from "@/components/site/LinkMedido";
import { ClientesRow } from "@/components/ui/ClientesRow";
import { rotaEm } from "@/lib/i18n";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";
import { linguaAtual, textos } from "@/lib/textos";
import { PainelNexo } from "./PainelNexo";
import { Sala } from "./Sala";

/**
 * A primeira tela da home, nos dois idiomas: o texto à esquerda e o painel da
 * MIA à direita (2026-12-30, plano da análise do Jesse, aprovada pelo Rodrigo).
 * Substituiu a versão centrada de 2026-12-16, com o painel em cima. No celular,
 * o texto e os botões vêm antes do painel. Os clientes fecham a tela.
 *
 * Fundo branco nos dois temas. Atrás, a sala em perspectiva por onde documentos
 * de Compras deslizam (`Sala`), parada sob reduced motion.
 */
export function HeroPalco() {
  const { cta, clientes, hero: t } = textos();
  const { logo } = t.premio;
  /* O inglês é mais largo: um degrau a menos. */
  const tamanho =
    linguaAtual() === "en"
      ? "text-[clamp(1.75rem,9vw,2.25rem)] sm:text-5xl lg:text-[3.1rem] xl:text-[3.6rem]"
      : "text-[clamp(1.75rem,9.4vw,2.3rem)] sm:text-5xl lg:text-[3.25rem] xl:text-[3.8rem]";
  return (
    <section id="topo" className="palco palco-branco relative isolate overflow-hidden bg-white text-brand-ink">
      <Sala />
      {/* O texto fica à esquerda, fora da névoa do meio da sala: sem este véu os documentos passariam atrás das letras. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-white/85 lg:bg-transparent lg:bg-[linear-gradient(to_right,#ffffff_42%,rgb(255_255_255/0)_62%)]" />

      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-[1400px] flex-col justify-center px-5 pb-10 pt-24 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-x-12 gap-y-14 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <h1 className={`hero-slide max-w-[15em] text-balance font-medium leading-[1.08] tracking-[-0.03em] ${tamanho}`}>{t.titulo}</h1>

            <p className="hero-slide mt-5 max-w-[54ch] text-pretty text-base leading-relaxed text-brand-ink/75 sm:mt-6 sm:text-lg" style={{ animationDelay: "80ms" }}>
              {t.texto}
            </p>

            <div className="hero-fade mt-7 flex flex-wrap items-center gap-3 sm:mt-8" style={{ animationDelay: "160ms" }}>
              <LinkMedido
                href={rotaEm(linguaAtual(), ROTA_NEXO_DEMO)}
                evento="demo_convite_home"
                className="group inline-flex items-center gap-2 rounded-control bg-brand-violet px-6 py-3 font-medium text-brand-paper hover:bg-brand-indigo"
              >
                <span className="whitespace-nowrap">{t.demo}</span>
                <ArrowRight size={16} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
              </LinkMedido>
              <a href="#contato" className="inline-flex items-center rounded-control border border-brand-ink/25 px-6 py-3 font-medium text-brand-ink hover:border-brand-ink">
                <span className="whitespace-nowrap">{cta.contact}</span>
              </a>
            </div>
            <p className="hero-fade mt-4 text-sm text-brand-ink/70" style={{ animationDelay: "220ms" }}>
              {t.erps}
            </p>

            {/* A seção é branca nos dois temas: o logo oficial entra sem placa e sem recolorir. */}
            <div className="hero-fade mt-8 flex max-w-[540px] items-center gap-5 border-t border-brand-ink/15 pt-6 sm:gap-6" style={{ animationDelay: "300ms" }}>
              <Image src={logo.src} alt={logo.alt} width={logo.w} height={logo.h} sizes="160px" className="h-auto w-[116px] shrink-0 sm:w-[150px]" />
              <p className="text-pretty text-[13px] leading-snug text-brand-ink/75 sm:text-sm">
                <span className="font-medium text-brand-ink">{t.premio.titulo}.</span> {t.premio.apoio}.
              </p>
            </div>
          </div>

          <div className="hero-fade flex min-w-0 justify-center lg:col-span-6" style={{ animationDelay: "120ms" }}>
            <PainelNexo />
          </div>
        </div>

        <div className="mt-16 w-full">
          <p className="hero-fade mb-3 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-brand-ink/60" style={{ animationDelay: "360ms" }}>
            {clientes.label}
          </p>
          <div className="mx-auto max-w-[1000px]">
            <ClientesRow />
          </div>
        </div>
      </div>
    </section>
  );
}
