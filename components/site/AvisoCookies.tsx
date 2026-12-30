"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { aplicarEscolha, escolherCookies, reabrirCookies, rotaComMedicao, useCookies, useCookiesReaberto, type EscolhaCookies } from "@/lib/cookies";
import type { Textos } from "@/lib/textos";

/**
 * O aviso de cookies (2026-12-30): fixo no pé da tela, sem travar a página. Os
 * dois botões têm o mesmo peso de propósito: recusar é tão fácil quanto aceitar.
 * Fica acima das barras fixas (40) e abaixo do menu (50). No HTML vem antes do
 * conteúdo, para quem usa teclado ou leitor de tela chegar nele primeiro.
 */
export function AvisoCookies({ textos: t, politica }: { textos: Textos["cookies"]; politica: string }) {
  const estado = useCookies();
  const reaberto = useCookiesReaberto();
  const medida = rotaComMedicao(usePathname());
  const caixa = useRef<HTMLElement>(null);
  const voltarPara = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (estado !== "lendo") aplicarEscolha(estado);
  }, [estado]);

  /* Reaberto pelo rodapé, o foco vem para o aviso e depois volta ao botão. */
  useEffect(() => {
    if (!reaberto) return;
    voltarPara.current = document.activeElement as HTMLElement | null;
    caixa.current?.focus();
  }, [reaberto]);

  if (!medida || !(estado === "pendente" || (reaberto && estado !== "lendo"))) return null;

  const escolher = (e: EscolhaCookies) => {
    escolherCookies(e);
    voltarPara.current?.focus();
    voltarPara.current = null;
  };
  const botao =
    "min-h-11 flex-1 rounded-control border border-line-strong px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-fg sm:flex-none sm:min-w-[7.5rem]";

  return (
    <section
      ref={caixa}
      id="aviso-cookies"
      tabIndex={-1}
      aria-label={t.titulo}
      className="hero-fade fixed inset-x-0 bottom-0 z-[45] border-t border-line bg-bg px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-fg shadow-[0_-12px_40px_rgb(var(--shadow-tint)/0.10)] outline-none sm:right-auto sm:bottom-6 sm:left-6 sm:max-w-[420px] sm:border-t-0 sm:p-5 sm:shadow-[0_16px_48px_rgb(var(--shadow-tint)/0.18)] dark:sm:border dark:sm:border-line-strong print:hidden"
    >
      <p className="text-pretty text-sm leading-relaxed text-fg-muted">
        {t.texto}{" "}
        {estado === "aceitou" || estado === "recusou" ? <span className="text-fg">{t.atual[estado]} </span> : null}
        <Link href={politica} prefetch={false} className="whitespace-nowrap text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg">
          {t.politica}
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" className={botao} onClick={() => escolher("recusou")}>{t.recusar}</button>
        <button type="button" className={botao} onClick={() => escolher("aceitou")}>{t.aceitar}</button>
      </div>
    </section>
  );
}

/** No rodapé, ao lado da política: rever a escolha a qualquer momento. */
export function BotaoCookies({ rotulo }: { rotulo: string }) {
  return (
    <button type="button" onClick={reabrirCookies} className="text-sm text-fg-subtle transition-colors duration-200 hover:text-fg">
      {rotulo}
    </button>
  );
}
