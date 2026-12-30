"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CornersIn, CornersOut, X } from "@phosphor-icons/react";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { TrocaIcone } from "@/components/ui/TrocaIcone";
import { CURVA, menosMovimento } from "@/lib/movimento";
import type { Acao, Estado, Tela } from "@/lib/nexo-demo/regras";
import { useDemo } from "./useDemo";

/** Peças comuns das telas do Nexo Demo (2026-11-27). As cores vêm dos tokens redefinidos em `.nexo-demo` (globals.css). */
export type { Tela };
export type PropsTela = { e: Estado; despachar: (a: Acao) => void; ir: (t: Tela) => void; nome: string; hoje: Date };

/* O cartão separa com sombra, sem borda (regra 14 de app/interacao.css). A borda fica transparente para quem a acende como estado ou etapa. */
export const cartao = "rounded-xl border border-transparent bg-surface p-5 shadow-cartao";
/** O cartão dentro de uma janela: um degrau menor de canto. */
export const caixa = "rounded-lg bg-surface p-4 shadow-cartao";
export const botao =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-on hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45";
export const botaoLinha =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-fg hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-45";
export const botaoVerde = `${botao} !bg-[#0f8a4b] hover:!bg-[#0b6b3a]`;
export const botaoMia = "inline-flex items-center justify-center gap-2 rounded-lg bg-accent-text px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-45";
export const linque = "text-sm font-medium text-accent hover:underline";
export const rotulo = "text-[11px] font-medium uppercase tracking-[0.08em] text-fg-muted";
export const campo = "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-fg outline-none focus-visible:border-accent aria-invalid:border-[#a1201a]";
/** O texto do erro ao lado do campo (ErroCampo). */
export const erroTexto = "text-xs text-[#a1201a]";
/** O botão que o guia manda clicar agora: anel que pulsa (globals.css). `destaque(cond)` liga só quando é a vez dele. */
export const proximo = "nexo-demo-proximo";
export const destaque = (vez: boolean) => (vez ? proximo : "");
export const secao = "text-[11px] font-semibold uppercase tracking-[0.08em] text-accent";

const TONS = {
  neutro: "bg-[#eef0f6] text-[#454b5a]",
  azul: "bg-[#dfe6ff] text-[#0b2bd0]",
  verde: "bg-[#dcf5e7] text-[#0b6b3a]",
  ambar: "bg-[#fdf0d5] text-[#8a5200]",
  vermelho: "bg-[#fde4e1] text-[#a1201a]",
  violeta: "bg-[#ece5ff] text-[#5b21e6]",
} as const;
export type Tom = keyof typeof TONS;

export function Selo({ tom = "neutro", children }: { tom?: Tom; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${TONS[tom]}`}>{children}</span>;
}

export const TOM_URGENCIA: Record<string, Tom> = { Baixa: "verde", Média: "azul", Alta: "ambar", Crítica: "vermelho" };

export function TituloTela({ titulo, sub, lado }: { titulo: string; sub?: string; lado?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-[-0.01em] text-fg">{titulo}</h1>
        {sub ? <p className="max-w-[80ch] text-sm text-fg-muted">{sub}</p> : null}
      </div>
      {lado}
    </header>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return <div className="rounded-lg bg-bg px-4 py-6 text-center text-sm text-fg-muted">{children}</div>;
}

/** Par rótulo/valor dos cabeçalhos de RC e RFQ. */
export function Dado({ nome, valor }: { nome: string; valor: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className={rotulo}>{nome}</dt>
      <dd className="text-sm font-medium text-fg">{valor}</dd>
    </div>
  );
}

export function Indicador({ nome, valor, alerta = false }: { nome: string; valor: ReactNode; alerta?: boolean }) {
  return (
    <div className={`${cartao} !p-4`}>
      <dd className={`text-2xl font-semibold tabular-nums ${alerta ? "text-[#a1201a]" : "text-fg"}`}>{valor}</dd>
      <dt className={rotulo}>{nome}</dt>
    </div>
  );
}

export function Lista({ titulo, itens, alerta = false }: { titulo: string; itens: readonly string[]; alerta?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className={secao}>{titulo}</h3>
      <ul className={`flex list-disc flex-col gap-1 pl-5 text-sm ${alerta ? "text-[#a1201a]" : "text-fg"}`}>
        {itens.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

/** Barra horizontal dos gráficos (CSS puro; o número vai escrito ao lado). Com `acao`, a linha inteira é um botão que filtra. */
export function Barra({ nome, valor, fracao, acao }: { nome: string; valor: string; fracao: number; acao?: { rotulo: string; ativa: boolean; apagada: boolean; clicar: () => void } }) {
  const dentro = (
    <>
      <span className={acao?.ativa ? "font-semibold text-accent" : "text-fg"}>{nome}</span>
      <NumeroVivo valor={fracao} texto={valor} className="text-fg-muted" />
      <span className="col-span-2 h-2 rounded-full bg-bg" aria-hidden="true">
        <span className={`block h-2 rounded-full transition-[width] duration-500 motion-reduce:transition-none ${acao?.apagada ? "bg-[#b9c6ff]" : "bg-accent"}`} style={{ width: `${Math.max(2, fracao * 100)}%` }} />
      </span>
    </>
  );
  const grade = "grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-sm";
  if (!acao) return <li className={grade}>{dentro}</li>;
  return (
    <li>
      <button type="button" aria-pressed={acao.ativa} title={acao.rotulo} onClick={acao.clicar} className={`${grade} -mx-2 w-[calc(100%+1rem)] rounded-lg px-2 py-1 text-left hover:bg-bg`}>
        {dentro}
      </button>
    </li>
  );
}

/** Colunas por mês. O valor aparece no topo a partir de `sm` e sempre para o leitor de tela. */
export function Colunas({ itens, clicar, ativa, rotuloAcao }: { itens: { /** O código, quando o nome na tela é outro (inglês). */ id?: string; nome: string; valor: string; fracao: number }[]; clicar?: (nome: string) => void; ativa?: string; rotuloAcao?: (nome: string) => string }) {
  return (
    <ol className="grid h-48 items-end gap-1.5 sm:gap-2.5" style={{ gridTemplateColumns: `repeat(${itens.length}, minmax(0, 1fr))` }}>
      {itens.map((i) => {
        const id = i.id ?? i.nome;
        const dentro = (
          <>
            <span className="text-[10px] tabular-nums text-fg-muted max-sm:hidden" aria-hidden="true">
              {i.valor.replace("R$", "").trim()}
            </span>
            <span className={`w-full rounded-t transition-[height] duration-500 motion-reduce:transition-none ${ativa && ativa !== id ? "bg-[#b9c6ff]" : "bg-accent"}`} style={{ height: `${Math.max(1, i.fracao * 76)}%` }} aria-hidden="true" />
            <span className={`text-[11px] ${ativa === id ? "font-semibold text-accent" : "text-fg-muted"}`}>
              {i.nome}
              <span className="sr-only">: {i.valor}</span>
            </span>
          </>
        );
        const coluna = "flex h-full w-full flex-col items-center justify-end gap-1";
        return (
          <li key={i.nome} className="h-full">
            {clicar ? (
              <button type="button" aria-pressed={ativa === id} title={rotuloAcao?.(id)} onClick={() => clicar(id)} className={`${coluna} rounded hover:bg-bg`}>
                {dentro}
              </button>
            ) : (
              <span className={coluna}>{dentro}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** O tempo da saída em app/interacao.css (`dialog.janela`): só depois dele a janela sai do estado de quem a abriu. */
const SAIDA_MS = 240;

/**
 * Janela sobre a tela, como o detalhe da cotação e a análise da RC no Nexo
 * real, com "Tela cheia". É um <dialog> nativo aberto com showModal(): o foco
 * fica preso dentro, Esc fecha e o resto da página fica inerte. Ela cresce do
 * cartão ou da linha de onde foi aberta (`data-cartao`, regra 25).
 */
export function Janela({ titulo, sobre, selos, fechar, children, larga = true }: { titulo: string; sobre?: string; selos?: ReactNode; fechar: () => void; children: ReactNode; larga?: boolean }) {
  const { t } = useDemo();
  const ref = useRef<HTMLDialogElement>(null);
  const [cheia, setCheia] = useState(false);
  useEffect(() => {
    const d = ref.current;
    const origem = menosMovimento() ? undefined : document.activeElement?.closest("[data-cartao]")?.getBoundingClientRect();
    if (d && !d.open) {
      // A transição de entrada do CSS venceria a animação abaixo: fica desligada até ela terminar.
      if (origem) d.style.transition = "none";
      d.showModal();
    }
    if (d && origem) {
      const r = d.getBoundingClientRect();
      d.style.transformOrigin = `${origem.left + origem.width / 2 - r.left}px ${origem.top + origem.height / 2 - r.top}px`;
      d.animate([{ scale: Math.min(0.9, Math.max(0.3, origem.width / r.width)), opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 360, easing: CURVA }).finished.then(
        () => d.style.removeProperty("transition"),
        () => {},
      );
    }
    return () => d?.close();
  }, []);
  const sair = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      onClose={() => !ref.current?.open && window.setTimeout(fechar, menosMovimento() ? 0 : SAIDA_MS)}
      onClick={(ev) => {
        if (ev.target === ref.current) sair();
      }}
      aria-label={titulo}
      className={`janela m-auto flex-col overflow-hidden bg-surface p-0 text-fg shadow-[0_24px_60px_rgb(19_23_35/0.25)] open:flex ${
        cheia ? "h-dvh max-h-none w-screen max-w-none rounded-none" : `max-h-[calc(100dvh-1.5rem)] max-w-none rounded-xl ${larga ? "w-[min(1180px,calc(100vw-1.5rem))]" : "w-[min(720px,calc(100vw-1.5rem))]"}`
      }`}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          {sobre ? <p className={secao}>{sobre}</p> : null}
          <h2 className="text-lg font-semibold text-fg">{titulo}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selos}
          <button type="button" onClick={() => setCheia(!cheia)} className={`${botaoLinha} !px-2.5 !py-1.5 max-sm:hidden`} aria-pressed={cheia}>
            <TrocaIcone trocado={cheia} de={<CornersOut size={14} />} para={<CornersIn size={14} />} />
            <span className="text-xs">{cheia ? t.app.janela.sairTelaCheia : t.app.janela.telaCheia}</span>
          </button>
          <button type="button" onClick={sair} className={`${botaoLinha} canto relative !px-2.5 !py-1.5`} style={{ "--ate-cima": "1rem", "--ate-direita": "1.25rem" } as CSSProperties} aria-label={t.app.janela.fechar}>
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="esmaece-y flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden px-5 py-5 [&>*]:shrink-0">{children}</div>
    </dialog>
  );
}
