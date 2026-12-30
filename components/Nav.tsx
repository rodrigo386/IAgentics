"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { LinkMedido } from "@/components/site/LinkMedido";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TrocaIcone } from "@/components/ui/TrocaIcone";
import { nav as navPt, cta as ctaPt, ui as uiPt } from "@/lib/content";
import { nav as navEn, cta as ctaEn } from "@/lib/content-en/geral";
import { ui as uiEn } from "@/lib/content-en/ui";
import { rotaEm, rotaNoOutroIdioma } from "@/lib/i18n";
import { ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";
import { useLingua } from "@/lib/lingua-cliente";

/**
 * Desktop nav is a single 64px line: lockup, five links, theme control, the
 * demo (outline, 2026-12-22) and one filled CTA.
 * Below lg it collapses to a sheet so nothing ever wraps to a second line.
 *
 * `contato`: para onde vai o "Vamos conversar". O padrão é o formulário da
 * home (/#contato), que serve em qualquer página; as páginas que têm o próprio
 * <Contact> (home, /nexo, /academy, /spend-lab) passam "#contato". Era
 * "#contato" fixo, e na /cursos, nos artigos e na privacidade o botão não
 * levava a lugar nenhum (revisão de 2026-10-14). Decidido por página, no
 * servidor: descobrir no cliente deixaria o HTML inicial com o link quebrado.
 */
export function Nav({ contato: contatoPedido }: { contato?: string } = {}) {
  const lingua = useLingua();
  const rota = usePathname() ?? "/";
  const contato = contatoPedido ?? (lingua === "en" ? "/en#contato" : "/#contato");
  const [nav, cta, ui] = lingua === "en" ? [navEn, ctaEn, uiEn] : [navPt, ctaPt, uiPt];
  /* Na própria entrada da demo o botão não levaria a lugar nenhum. */
  const demo = rotaEm(lingua, ROTA_NEXO_DEMO);
  const mostraDemo = rota !== demo;
  /* null: ainda não abriu nesta página. A folha só entra no HTML na primeira
     abertura e depois fica, escondida, para também poder fechar com movimento. */
  const [open, setOpen] = useState<boolean | null>(null);

  // Locks background scroll while the mobile sheet is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[50] border-b border-line bg-bg/85 backdrop-blur-md">
      <nav
        aria-label={ui.principal}
        className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-5 sm:px-8"
      >
        <Link href={lingua === "en" ? "/en" : "/"} className="canto relative shrink-0 text-fg [--ate-baixo:1rem] [--ate-cima:1rem] [--ate-esquerda:1.25rem] sm:[--ate-esquerda:2rem]" aria-label={ui.inicio}>
          <Logo className="w-[132px]" />
        </Link>

        <ul className="ml-auto hidden items-center gap-5 lg:flex xl:gap-7">
          {nav.links.map((link) => {
            const filhos = "filhos" in link ? link.filhos : null;
            return (
              <li key={link.href} className={filhos ? "relative" : undefined}>
                <Link
                  href={link.href}
                  className={`text-sm text-fg-muted transition-colors duration-200 hover:text-fg ${filhos ? "relative z-20" : ""}`}
                >
                  {link.label}
                </Link>
                {filhos ? (
                  /* Abre com o mouse ou com o foco do teclado; sem JavaScript. O
                     link fica por cima do funil do submenu, para seguir clicável. */
                  <ul className="submenu">
                    <li className="min-w-[220px] bg-bg py-2 shadow-cartao">
                      {filhos.map((f) => (
                        <Link key={f.href} href={f.href} className="block whitespace-nowrap px-4 py-2 text-sm text-fg-muted transition-colors duration-200 hover:text-fg">
                          {f.label}
                        </Link>
                      ))}
                    </li>
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          {/* O idioma de destino, com o nome por extenso para leitor de tela
              (2026-11-06). Página sem versão em inglês leva à home em inglês. */}
          <Link
            href={rotaNoOutroIdioma(rota)}
            hrefLang={ui.idioma.lingua}
            lang={ui.idioma.lingua}
            aria-label={ui.idioma.nome}
            className="grid h-10 place-items-center rounded-control border border-line px-3 font-mono text-xs tracking-[0.12em] text-fg hover:border-line-strong"
          >
            {ui.idioma.rotulo}
          </Link>
          <ThemeToggle />

          {mostraDemo ? (
            <LinkMedido
              href={demo}
              evento="demo_convite_menu"
              aria-label={cta.demoNome}
              className="hidden whitespace-nowrap rounded-control border border-line-strong px-4 py-2.5 text-sm font-medium text-fg hover:border-fg lg:inline-block"
            >
              {cta.demo}
            </LinkMedido>
          ) : null}
          <a
            href={contato}
            className="canto relative hidden whitespace-nowrap rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-on [--ate-cima:0.75rem] hover:bg-accent-hover sm:inline-block lg:[--ate-direita:2rem] min-[1401px]:[--ate-direita:calc(2rem+(100vw-1400px)/2)] min-[1465px]:[--ate-direita:0px]"
          >
            {cta.contact}
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open === true}
            aria-controls="menu-mobile"
            aria-label={open ? ui.fecharMenu : ui.abrirMenu}
            className="canto relative grid size-10 place-items-center rounded-control border border-line text-fg [--ate-cima:0.75rem] [--ate-direita:1.25rem] hover:border-line-strong sm:[--ate-direita:2rem] lg:hidden"
          >
            <TrocaIcone trocado={open === true} de={<List size={18} weight="regular" />} para={<X size={18} weight="regular" />} />
          </button>
        </div>
      </nav>

      {open !== null ? (
        <div
          id="menu-mobile"
          hidden={!open}
          className="menu-cresce border-t border-line bg-bg [--origem:calc(100%-2.5rem)_0] lg:hidden"
        >
          <ul className="mx-auto flex max-w-[1400px] flex-col px-5 sm:px-8">
            {nav.links.flatMap((link) =>
              "filhos" in link
                ? link.filhos.map((f) => ({ label: f.label, href: f.href }))
                : [{ label: link.label, href: link.href }],
            ).map((link) => (
              <li key={link.href} className="border-b border-line last:border-b-0">
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block py-4 text-lg text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mx-auto max-w-[1400px] px-5 pb-6 pt-5 sm:px-8">
            {mostraDemo ? (
              <LinkMedido
                href={demo}
                evento="demo_convite_menu"
                onClick={() => setOpen(false)}
                className="mb-3 block rounded-control border border-line-strong px-5 py-3 text-center font-medium text-fg"
              >
                {cta.demoNome}
              </LinkMedido>
            ) : null}
            <a
              href={contato}
              onClick={() => setOpen(false)}
              className="block rounded-control bg-accent px-5 py-3 text-center font-medium text-accent-on"
            >
              {cta.contact}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
