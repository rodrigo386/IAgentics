"use client";

import { ArrowRight, Check, Robot, Sparkle } from "@phosphor-icons/react";
import { useState } from "react";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { Desfazer, useDesfazer } from "@/components/ui/desfazer";
import { COMPRAS_AGENTE, FORNECEDORES, type CompraAgente } from "@/lib/nexo-demo/dados";
import { esperaDecisao, nomeDaCompra, pedidoDaCompra, situacaoDe, totalDaCompra, type SituacaoAgente } from "@/lib/nexo-demo/agentes";
import { isoEm, itemDoCatalogo } from "@/lib/nexo-demo/regras";
import { Selo, TituloTela, botaoLinha, botaoVerde, cartao, rotulo, type PropsTela, type Tom } from "./pecas";
import { useDemo } from "./useDemo";

/**
 * Agente Autônomo do Nexo Demo (2026-12-22, como no Nexo 1.8): as compras
 * recorrentes e, na aba "Compras em andamento pelo agente" das Cotações, o
 * que ele fez e o que espera a pessoa. O agente nunca aprova: a decisão é
 * uma ação da pessoa (`decidirAgente`, regras.ts).
 */
const TOM: Record<SituacaoAgente, Tom> = { aguardando: "ambar", devolvida: "vermelho", andamento: "azul", concluida: "neutro", aprovada: "verde", reprovada: "neutro" };
const fornecedor = (c: CompraAgente) => FORNECEDORES.find((f) => f.id === c.fornecedor)!.nome;

export function TelaAgente({ e, hoje, verCompras }: PropsTela & { verCompras: () => void }) {
  const { t, reais, dataCurta, dado } = useDemo();
  const a = t.agente;
  const [ligado, setLigado] = useState(true);
  return (
    <>
      <TituloTela
        titulo={a.titulo}
        sub={a.sub}
        lado={
          <button type="button" onClick={verCompras} className={`${botaoLinha} !py-2`}>
            {a.verCompras}
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </button>
        }
      />
      <div className={`${cartao} flex flex-wrap items-center gap-x-4 gap-y-3 !p-4`}>
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${ligado ? "bg-[#dcf5e7] text-[#0b6b3a]" : "bg-[#eef0f6] text-fg-muted"}`} aria-hidden="true">
          <Robot size={20} weight="fill" />
        </span>
        <p role="status" className="flex-1 text-sm text-fg">
          {a.estado}: <strong className="font-semibold">{ligado ? a.ligado : a.pausado}</strong>
          {ligado ? <span className="text-fg-muted"> · {a.rotina}</span> : null}
        </p>
        <button type="button" onClick={() => setLigado(!ligado)} className={`${botaoLinha} !py-2`}>
          {ligado ? a.pausar : a.retomar}
        </button>
      </div>
      <section className={`${cartao} flex flex-col gap-3`}>
        <h2 className="text-sm font-semibold text-fg">{a.recorrentes(COMPRAS_AGENTE.length)}</h2>
        <div className="esmaece-x -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr>
                {Object.values(a.colunas).map((c) => (
                  <th key={c} scope="col" className={`${rotulo} px-2 py-2`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPRAS_AGENTE.map((c) => {
                const s = situacaoDe(c, e);
                return (
                  <tr key={c.id} className="border-t border-line align-top">
                    <th scope="row" className="px-2 py-3 font-medium text-fg">
                      {dado(nomeDaCompra(c))}
                      <span className="mt-1 block text-xs font-normal text-fg-muted">
                        {a.modos[c.modo]} · {c.qtd} {dado(itemDoCatalogo(c.item)!.unidade)}
                      </span>
                    </th>
                    <td className="px-2 py-3 text-fg">{fornecedor(c)}</td>
                    <td className="px-2 py-3 tabular-nums text-fg">
                      {reais(c.combinadoCentavos)}
                      <span className="block text-xs text-fg-muted">{a.maximo(reais(c.maximoCentavos))}</span>
                    </td>
                    <td className="px-2 py-3 text-fg">
                      {dado(c.frequencia)}
                      <span className="block text-xs text-fg-muted">{a.proximo(dataCurta(isoEm(hoje, c.proximoEm)))}</span>
                    </td>
                    <td className="px-2 py-3">
                      <Selo tom={TOM[s]}>{a.situacao[s]}</Selo>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className={`${cartao} flex flex-col gap-3`}>
        <h2 className="flex items-center gap-2 text-sm font-semibold text-fg">
          <Sparkle size={16} weight="fill" className="text-accent-text" aria-hidden="true" />
          {a.regrasTitulo}
        </h2>
        <ul className="grid gap-2 text-sm text-fg sm:grid-cols-2">
          {a.regras.map((r) => (
            <li key={r} className="flex items-start gap-2">
              <Check size={14} weight="bold" className="mt-1 shrink-0 text-[#0f8a4b]" aria-hidden="true" />
              {r}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** As compras do agente, com a linha do tempo e a decisão. Quem espera a pessoa vem primeiro. */
export function ComprasDoAgente({ e, despachar }: Pick<PropsTela, "e" | "despachar">) {
  const { t, reais, dado } = useDemo();
  const a = t.agente;
  /** Reprovar acontece na hora; a volta fica na própria compra até a pessoa decidir outra. */
  const volta = useDesfazer();
  const [reprovada, setReprovada] = useState<string | null>(null);
  const decidir = (compra: string, decisao: "aprovada" | "reprovada") => {
    despachar({ tipo: "decidirAgente", compra, decisao });
    volta.retirar();
    if (decisao === "aprovada") return;
    setReprovada(compra);
    volta.oferecer(a.reprovadaTexto, () => despachar({ tipo: "desfazerAgente", compra }), true);
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-fg-muted">{a.abaSub}</p>
      <ul className="filhos-em-ordem flex flex-col gap-4" aria-label={a.aba}>
        {COMPRAS_AGENTE.map((c) => {
          const s = situacaoDe(c, e);
          const espera = esperaDecisao(c, e);
          const acima = c.precoCentavos > c.maximoCentavos;
          const baixou = (c.primeiraCentavos - c.precoCentavos) * c.qtd;
          return (
            <li key={c.id} className={`${cartao} flex flex-col gap-3 ${espera ? "!border-accent" : ""}`} data-compra={c.id}>
              <div className="flex flex-wrap items-center gap-2">
                <Selo tom={TOM[s]}>{a.situacao[s]}</Selo>
                <h2 className="text-sm font-semibold text-fg">{dado(nomeDaCompra(c))}</h2>
                <span className="text-xs text-fg-muted">· {dado(c.frequencia)}</span>
              </div>
              <p className="text-sm text-fg">
                {fornecedor(c)} · <span className="tabular-nums">{a.linha(`${c.qtd} ${dado(itemDoCatalogo(c.item)!.unidade)}`, reais(c.precoCentavos))}</span> = <strong className="font-semibold tabular-nums">{reais(totalDaCompra(c))}</strong>
              </p>
              {s === "andamento" ? null : (
                <p className={`rounded-lg px-4 py-2.5 text-sm ${acima ? "bg-[#fde4e1] text-[#a1201a]" : "bg-[#e9f8ef] text-[#0b6b3a]"}`}>
                  {acima ? a.acimaDoMaximo(reais(c.precoCentavos), reais(c.maximoCentavos)) : a.dentroDoMaximo(reais(c.precoCentavos), reais(c.maximoCentavos))}
                  {baixou > 0 ? ` ${a.economia(reais(baixou))}` : ""}
                </p>
              )}
              {s === "reprovada" && volta.oferta && reprovada === c.id ? (
                <Desfazer oferta={volta.oferta} retirar={volta.retirar} />
              ) : (
                <div role="status" className="flex items-center gap-1.5 text-sm font-medium text-fg empty:hidden">
                  {s === "aprovada" ? <CheckDesenhado size={16} traco={3} className="shrink-0 text-[#0b6b3a]" /> : null}
                  {s === "aprovada" || s === "concluida" ? a.pedido(dado(pedidoDaCompra(c))) : s === "reprovada" ? a.reprovadaTexto : null}
                </div>
              )}
              <details className="group">
                <summary className="cursor-pointer text-sm font-medium text-accent hover:underline">{a.verPassos}</summary>
                <ol className="mt-3 flex flex-col gap-3 border-l-2 border-line pl-4">
                  {c.passos.map((p) => (
                    <li key={p.quando + p.texto} className="text-sm text-fg">
                      <span className="block text-xs text-fg-muted">{dado(p.quando)}</span>
                      {dado(p.texto)}
                    </li>
                  ))}
                </ol>
              </details>
              {espera ? (
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => decidir(c.id, "aprovada")} className={`${botaoVerde} !py-2`} aria-label={`${a.aprovar}: ${dado(nomeDaCompra(c))}`}>
                    {a.aprovar}
                  </button>
                  <button type="button" onClick={() => decidir(c.id, "reprovada")} className={`${botaoLinha} !py-2`} aria-label={`${a.reprovar}: ${dado(nomeDaCompra(c))}`}>
                    {a.reprovar}
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
