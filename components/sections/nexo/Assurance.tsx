import Image from "next/image";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/ui/Reveal";
import { textos } from "@/lib/textos";

/**
 * Where the data stays - the first thing after the cover.
 *
 * The claim, where the data goes when the AI answers, and the platform the
 * claim is made about. The ISO/IEC 27001 and ITIL seals left on 2026-12-30,
 * until Desk Manager sends the current certificate and the right ITIL seal.
 *
 * Right column is a spec-sheet colophon: a mono label with hairline rules and
 * the Desk Manager plate with the periodic sheen (.selo-plataforma).
 *
 * Colour is set in globals.css (.assurance-band): brand ink in light mode,
 * --surface in dark (the page is already ink there). Hairlines use
 * border-current/20 so they read on both grounds. The plate is always light
 * (bg-brand-paper): the DM lockup is light-ground artwork and never gets
 * inverted or recoloured.
 */
export function NexoAssurance() {
  const { nexo } = textos();
  const dm = nexo.platforms[0];

  return (
    <section className="assurance-band py-20 sm:py-28">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-6 lg:self-center">
            <p className="flex max-w-[20ch] items-start gap-5 text-4xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              <ShieldCheck size={44} weight="regular" aria-hidden="true" className="mt-2 shrink-0 opacity-70" />
              {nexo.assurance}
            </p>
            <p className="mt-8 max-w-[48ch] text-pretty text-lg leading-relaxed opacity-80">{nexo.assuranceDetalhe}</p>
          </Reveal>
          <Reveal className="lg:col-span-6 lg:self-center">
            <div className="grid grid-cols-1 items-center gap-4 border-y border-current/20 py-8 sm:grid-cols-[9rem_1fr] sm:gap-8 sm:py-10">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] opacity-60">Plataforma</span>
              <div className="selo-plataforma flex items-center justify-center bg-brand-paper px-8 py-10 shadow-[0_8px_30px_rgb(123_94_237/0.12)] sm:py-12">
                <Image src={dm.src} alt={dm.name} width={dm.w} height={dm.h} className="max-h-14 w-auto object-contain sm:max-h-20" />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
