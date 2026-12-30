"use client";

import { useState } from "react";
import { X } from "@phosphor-icons/react";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { SPEND } from "@/lib/nexo-demo/dados";
import { lider, recortar, type Dimensao, type Filtro } from "@/lib/nexo-demo/spend";
import { Barra, Colunas, Lista, TituloTela, cartao, linque, rotulo } from "./pecas";
import { useDemo } from "./useDemo";

/**
 * Spend Análise do Nexo Demo (refeito em 2026-12-22, como no Nexo 1.8): os
 * títulos dizem o achado e clicar numa barra filtra a tela inteira. Os
 * números saem do cubo de lib/nexo-demo/spend.ts.
 */

export function TelaSpend() {
  const { milhoes, porcento, t, dado } = useDemo();
  const s = t.spendAnalise;
  const [filtro, setFiltro] = useState<Filtro>({});
  const r = recortar(filtro);
  const alternar = (d: Dimensao, nome: string) =>
    setFiltro((f) => {
      const { [d]: atual, ...resto } = f;
      return atual === nome ? resto : { ...resto, [d]: nome };
    });
  const ativos = Object.entries(filtro) as [Dimensao, string][];
  const cat = lider(r, "categoria", filtro);
  const forn = lider(r, "fornecedor", filtro);
  const uni = lider(r, "unidade", filtro);
  const mes = lider(r, "mes", filtro);
  const cotado = 1 - r.semCotacao / r.total;
  const barras = (d: Exclude<Dimensao, "mes">) => {
    const maior = Math.max(...r.por[d].map((f) => f.centavos));
    return (
      <ul className="flex flex-col gap-1.5">
        {r.por[d].map((f) => (
          <Barra key={f.nome} nome={dado(f.nome)} valor={`${milhoes(f.centavos)} · ${porcento(f.fracao)}`} fracao={f.centavos / maior} acao={{ rotulo: s.filtrar(dado(f.nome)), ativa: filtro[d] === f.nome, apagada: Boolean(filtro[d]) && filtro[d] !== f.nome, clicar: () => alternar(d, f.nome) }} />
        ))}
      </ul>
    );
  };
  const maiorMes = Math.max(...r.por.mes.map((m) => m.centavos));
  return (
    <>
      <TituloTela titulo={s.titulo} sub={s.sub} />
      {ativos.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-fg-muted">{s.filtrando}</span>
          {ativos.map(([d, nome]) => (
            <button key={d} type="button" onClick={() => alternar(d, nome)} aria-label={s.tirar(dado(nome))} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-medium text-white hover:bg-accent-hover">
              {dado(nome)}
              <X size={12} weight="bold" aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={() => setFiltro({})} className={linque}>
            {s.limpar}
          </button>
        </div>
      ) : null}
      <section className="flex flex-col gap-4" aria-live="polite">
        <dl className="flex flex-wrap items-end gap-x-10 gap-y-4">
          <Numero nome={s.numeros.total} valor={milhoes(r.total)} n={r.total} grande />
          <Numero nome={s.numeros.semCotacao} valor={porcento(1 - cotado)} n={1 - cotado} />
          <Numero nome={s.numeros.maior} valor={dado(forn.nome)} />
          {ativos.length === 0 ? <Numero nome={s.numeros.tail} valor={porcento(SPEND.tailSpend)} /> : null}
        </dl>
        <p key={JSON.stringify(filtro)} className="revela border-l-2 border-accent pl-4 text-sm leading-relaxed text-fg">
          {s.leitura(dado(cat.nome), porcento(cat.fracao), dado(forn.nome), porcento(forn.fracao), dado(uni.nome), porcento(uni.fracao)).map(([nome, resto]) => (
            <span key={resto}>
              <strong className="font-semibold">{nome}</strong>
              {resto}{" "}
            </span>
          ))}
        </p>
      </section>
      <div className="grid gap-5 *:min-w-0 lg:grid-cols-[2fr_1fr]">
        <section className={`${cartao} flex flex-col gap-4`}>
          <h2 className="text-sm font-semibold text-fg">{s.mensal(dado(mes.nome), milhoes(mes.centavos))}</h2>
          <Colunas itens={r.por.mes.map((m) => ({ id: m.nome, nome: dado(m.nome), valor: milhoes(m.centavos), fracao: m.centavos / maiorMes }))} clicar={(nome) => alternar("mes", nome)} ativa={filtro.mes} rotuloAcao={(nome) => s.filtrar(dado(nome))} />
        </section>
        <section className={`${cartao} flex flex-col gap-4`}>
          <div>
            <h2 className="text-sm font-semibold tabular-nums text-fg">{s.cobertura(porcento(cotado))}</h2>
            <p className="text-xs text-fg-muted">{s.coberturaSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <svg viewBox="0 0 42 42" className="size-28 -rotate-90" aria-hidden="true">
              <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#d9480f" strokeWidth="6" />
              <circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--accent)" strokeWidth="6" strokeDasharray={`${cotado * 100} ${100 - cotado * 100}`} />
            </svg>
            <ul className="flex flex-col gap-1.5 text-sm text-fg">
              <li className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm bg-accent" aria-hidden="true" />
                {s.comCotacao}: <NumeroVivo valor={r.total - r.semCotacao} texto={milhoes(r.total - r.semCotacao)} />
              </li>
              <li className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm bg-[#d9480f]" aria-hidden="true" />
                {s.direta}: <NumeroVivo valor={r.semCotacao} texto={milhoes(r.semCotacao)} />
              </li>
            </ul>
          </div>
        </section>
      </div>
      <div className="grid items-start gap-5 *:min-w-0 lg:grid-cols-2">
        <section className={`${cartao} flex flex-col gap-4`}>
          <h2 className="text-sm font-semibold text-fg">{s.categoria(dado(cat.nome), porcento(cat.fracao))}</h2>
          {barras("categoria")}
        </section>
        <div className="flex flex-col gap-5">
          <section className={`${cartao} flex flex-col gap-4`}>
            <h2 className="text-sm font-semibold text-fg">{s.unidade(dado(uni.nome), porcento(uni.fracao))}</h2>
            {barras("unidade")}
          </section>
          <section className={`${cartao} flex flex-col gap-4`}>
            <h2 className="text-sm font-semibold text-fg">{s.fornecedores}</h2>
            {barras("fornecedor")}
          </section>
        </div>
      </div>
      <section className={`${cartao} border-l-2 !border-l-accent-text`}>
        <Lista titulo={t.paineis.spend.oportunidades} itens={t.paineis.spend.oportunidadesItens} />
      </section>
    </>
  );
}

/** `n`: o valor por trás do texto, quando ele muda com o filtro (diz se o número rola para cima ou para baixo). */
function Numero({ nome, valor, n, grande = false }: { nome: string; valor: string; n?: number; grande?: boolean }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className={rotulo}>{nome}</dt>
      <dd className={`font-semibold tabular-nums tracking-[-0.01em] text-fg ${grande ? "text-4xl" : "text-xl"}`}>{n === undefined ? valor : <NumeroVivo valor={n} texto={valor} />}</dd>
    </div>
  );
}
