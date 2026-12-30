"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, PaperPlaneRight, Sparkle } from "@phosphor-icons/react";
import { useDesliza } from "@/lib/movimento";
import { gerarRelatorio, type BlocoRelatorio, type Formato, type Relatorio } from "@/lib/nexo-demo/agentes";
import { Barra, Colunas, Selo, TituloTela, Vazio, botaoLinha, botaoMia, cartao, rotulo } from "./pecas";
import { useDemo } from "./useDemo";

/**
 * Agente de Relatórios do Nexo Demo (2026-12-22, como no Nexo 1.8): a pessoa
 * escreve o que quer ver e a MIA monta um painel ou uma apresentação com os
 * dados fictícios. A leitura do pedido é por regras (lib/nexo-demo/agentes.ts).
 */

function Bloco({ b, grande = false }: { b: BlocoRelatorio; grande?: boolean }) {
  if (b.tipo === "numeros") {
    return (
      <dl className={`grid gap-4 sm:grid-cols-3 ${grande ? "content-center sm:min-h-64" : ""}`}>
        {b.itens.map((i) => (
          <div key={i.nome} className="flex flex-col-reverse justify-end gap-1">
            <dt className={rotulo}>{i.nome}</dt>
            <dd className={`font-semibold tabular-nums text-fg ${grande ? "text-3xl" : "text-2xl"}`}>{i.valor}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <h3 className={`font-semibold text-fg ${grande ? "text-xl" : "text-sm"}`}>{b.titulo}</h3>
      {b.tipo === "colunas" ? (
        <Colunas itens={b.itens} />
      ) : (
        <ul className="flex flex-col gap-3">
          {b.itens.map((i) => (
            <Barra key={i.nome} {...i} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Slides({ rel }: { rel: Relatorio }) {
  const { t } = useDemo();
  const r = t.relatorios;
  const [{ n, sentido }, setSlide] = useState({ n: 0, sentido: "" });
  const total = rel.blocos.length;
  return (
    <section className={`${cartao} nexo-demo-chega flex flex-col gap-5 !p-6 sm:!p-10`} aria-roledescription="slides" aria-label={rel.titulo}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-accent-text">{rel.titulo}</h2>
        <Selo>{rel.recorte ? r.recorte(rel.recorte) : r.semRecorte}</Selo>
      </div>
      <div className="min-h-72" aria-live="polite">
        <div key={n} className={sentido}>
          <Bloco b={rel.blocos[n]} grande />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-xs tabular-nums text-fg-muted">{r.slide(n + 1, total)}</p>
        <div className="flex gap-2">
          <button type="button" disabled={n === 0} onClick={() => setSlide({ n: n - 1, sentido: "vai-atras" })} className={`${botaoLinha} !px-3 !py-2`} aria-label={r.anterior}>
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          </button>
          <button type="button" disabled={n === total - 1} onClick={() => setSlide({ n: n + 1, sentido: "vai-adiante" })} className={`${botaoLinha} !px-3 !py-2`} aria-label={r.seguinte}>
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

/** `pedido`: o que a MIA mandou gerar ao trazer a pessoa para cá. */
export function TelaRelatorios({ pedido, consumirPedido }: { pedido: string | null; consumirPedido: () => void }) {
  const { t, l } = useDemo();
  const r = t.relatorios;
  const [texto, setTexto] = useState(pedido ?? "");
  const [formato, setFormato] = useState<Formato>("auto");
  const formatos = useDesliza<HTMLDivElement>(formato);
  const [rel, setRel] = useState<{ chave: number; valor: Relatorio } | null>(() => (pedido === null ? null : { chave: 0, valor: gerarRelatorio(pedido, "auto", l) }));
  useEffect(() => {
    consumirPedido();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao montar: o pedido da MIA vale uma vez.
  }, []);
  const gerar = (p: string, f: Formato) => {
    setTexto(p);
    setRel((x) => ({ chave: (x?.chave ?? 0) + 1, valor: gerarRelatorio(p, f, l) }));
  };
  const enviar = (ev: FormEvent) => {
    ev.preventDefault();
    if (texto.trim()) gerar(texto.trim(), formato);
  };
  return (
    <>
      <TituloTela titulo={r.titulo} sub={r.sub} />
      <section className="flex flex-col gap-3 rounded-xl border border-[#5b21e6]/20 bg-[#f4f1ff] p-5" aria-label={r.caixa}>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-fg">
          <Sparkle size={16} weight="fill" className="text-accent-text" aria-hidden="true" />
          {r.caixa}
        </h2>
        <p className="max-w-[80ch] text-sm text-fg-muted">{r.caixaSub}</p>
        <form onSubmit={enviar} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 focus-within:border-accent">
          <input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder={r.campo} aria-label={r.campo} maxLength={200} autoComplete="off" className="min-w-0 flex-1 basis-64 bg-transparent px-2.5 py-2 text-sm text-fg outline-none" />
          <div ref={formatos} role="group" aria-label={r.formatoRotulo} className="desliza flex gap-1 rounded-[10px] bg-bg p-1 [--destaque-sombra:0_1px_2px_rgb(19_23_35/0.12)] [--destaque:var(--surface)]">
            {(Object.keys(r.formatos) as Formato[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={formato === f}
                data-aba=""
                data-ativa={formato === f ? "" : undefined}
                onClick={() => {
                  setFormato(f);
                  if (rel && texto.trim()) gerar(texto.trim(), f);
                }}
                className={`rounded-md px-2.5 py-1.5 text-xs ${formato === f ? "font-semibold text-accent-text" : "text-fg-muted hover:text-fg"}`}
              >
                <span>{r.formatos[f]}</span>
              </button>
            ))}
          </div>
          <button type="submit" className={`${botaoMia} !rounded-[10px] !py-2`}>
            <PaperPlaneRight size={14} weight="fill" aria-hidden="true" />
            {r.gerar}
          </button>
        </form>
        <p className={rotulo}>{r.sugestoesRotulo}</p>
        <ul className="flex flex-wrap gap-2">
          {r.sugestoes.map((s) => (
            <li key={s}>
              <button type="button" onClick={() => gerar(s, formato)} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-left text-sm font-medium text-accent-text hover:border-line-strong">
                {s}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <p role="status" className="sr-only">
        {rel ? r.pronto(rel.valor.blocos.length) : ""}
      </p>
      {rel === null ? (
        <div className={cartao}>
          <Vazio>{r.vazio}</Vazio>
        </div>
      ) : rel.valor.formato === "slides" ? (
        <Slides key={rel.chave} rel={rel.valor} />
      ) : (
        <section key={rel.chave} className="flex flex-col gap-4" aria-label={rel.valor.titulo}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-fg">{rel.valor.titulo}</h2>
            <Selo>{rel.valor.recorte ? r.recorte(rel.valor.recorte) : r.semRecorte}</Selo>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {rel.valor.blocos.map((b, i) => (
              <div key={i} className={`${cartao} nexo-demo-chega ${b.tipo === "barras" ? "" : "lg:col-span-2"}`} style={{ animationDelay: `${i * 90}ms` }}>
                <Bloco b={b} />
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
