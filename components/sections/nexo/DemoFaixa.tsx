import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { LinkMedido } from "@/components/site/LinkMedido";
import { Reveal } from "@/components/ui/Reveal";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";
import { textos } from "@/lib/textos";

/**
 * Faixa do Nexo Demo, logo depois do fluxo de Compras (2026-12-02, pedido do
 * Rodrigo: "inclui o CTA para a demo na página"). Quem acabou de ver o passo
 * a passo encontra aqui o convite para fazer o mesmo caminho com as próprias
 * mãos. Faixa violeta cheia nos dois temas, como o depoimento da /cursos: é
 * o único bloco de ação no meio da página.
 *
 * <a> comum, e não <Link>: a demonstração só existe em português, e de
 * /en/nexo a ida troca de layout raiz.
 */
export function NexoDemoFaixa() {
  const { nexoPage } = textos();
  const t = nexoPage.demo;
  return (
    <section id="demo" className="bg-accent text-accent-on">
      <Reveal className="mx-auto flex max-w-[1400px] flex-col gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">{t.eyebrow}</p>
          <h2 className="mt-4 text-3xl font-medium tracking-[-0.02em] sm:text-4xl">{t.titulo}</h2>
          <p className="mt-4 max-w-[56ch] text-base leading-relaxed opacity-90 sm:text-lg">{t.texto}</p>
        </div>
        <LinkMedido
          href={ROTA_NEXO_DEMO}
          evento="demo_convite_nexo"
          prefetch={false}
          className="group inline-flex shrink-0 items-center gap-2 self-start rounded-control bg-brand-paper px-7 py-3.5 font-medium text-brand-ink lg:self-center"
        >
          <span className="whitespace-nowrap">{t.cta}</span>
          <ArrowRight size={17} weight="regular" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
        </LinkMedido>
      </Reveal>
    </section>
  );
}
