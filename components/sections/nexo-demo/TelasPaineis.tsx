"use client";

import { useState } from "react";
import { ALCADAS, CATALOGO, FORNECEDORES, RCS_NA_FILA, SALA, SEMENTES } from "@/lib/nexo-demo/dados";
import { nomeDaCompra, pedidoDaCompra, pendentesDoAgente } from "@/lib/nexo-demo/agentes";
import { alcadaDe, codigoRfq, disponiveis, economiaCentavos, estimadoCentavos, itemDoCatalogo, semAcento, totalSelecionado } from "@/lib/nexo-demo/regras";
import { Barra, Selo, TituloTela, Vazio, campo, cartao, rotulo, type PropsTela, type Tom } from "./pecas";
import { useDemo } from "./useDemo";

/**
 * Sala de comando, Fornecedores e Alçada de compra do Nexo Demo
 * (2026-11-27; metas e "Precisa de decisão" em 2026-12-22). Números fictícios de lib/nexo-demo/dados.ts; a cotação
 * da pessoa entra onde faz sentido (economia, fila, faixa de alçada).
 * Gráficos em CSS puro, com o valor sempre escrito.
 */

const TOM_SITUACAO: Record<string, Tom> = { ok: "verde", atencao: "ambar", fora: "vermelho" };
const BORDA: Record<string, string> = { ok: "!border-t-[#0f8a4b]", atencao: "!border-t-[#c77700]", fora: "!border-t-[#c8281f]" };

/** A série dos últimos meses, sem eixo: o número e a variação já estão escritos no cartão. */
function Tendencia({ serie }: { serie: readonly number[] }) {
  const [menor, maior] = [Math.min(...serie), Math.max(...serie)];
  const pontos = serie.map((v, i) => `${(i / (serie.length - 1)) * 100},${22 - ((v - menor) / (maior - menor || 1)) * 20}`).join(" ");
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="mt-auto h-7 w-full" aria-hidden="true">
      <polyline points={pontos} fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Meta({ nome, valor, detalhe, variacao, melhora, meta, situacao, serie }: { nome: string; valor: string; detalhe: string; variacao: string; melhora?: boolean; meta?: string | null; situacao?: string | null; serie?: readonly number[] }) {
  const { t } = useDemo();
  const p = t.paineis;
  return (
    <div className={`${cartao} flex flex-col gap-1 !p-4 ${situacao ? `!border-t-[3px] ${BORDA[situacao]}` : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-1.5">
        <dt className="text-xs text-fg">{nome}</dt>
        {situacao ? <Selo tom={TOM_SITUACAO[situacao]}>{p.sala.situacao[situacao as keyof typeof p.sala.situacao]}</Selo> : null}
      </div>
      <dd className="text-2xl font-semibold tabular-nums text-fg">{valor}</dd>
      <dd className="text-xs text-fg-muted">{detalhe}</dd>
      <dd className={`text-xs font-medium ${melhora === undefined ? "text-fg-muted" : melhora ? "text-[#0b6b3a]" : "text-[#a1201a]"}`}>{variacao}</dd>
      {meta ? <dd className="text-xs text-fg-muted">{meta}</dd> : null}
      {serie ? <Tendencia serie={serie} /> : null}
    </div>
  );
}

export function TelaSala({ e, nome }: PropsTela) {
  const { t, codigoRc, porcento, milhoes, reais, nomeItem, dado } = useDemo();
  const p = t.paineis;
  const s = p.sala;
  const abertas = SEMENTES.filter((x) => x.ate !== "oc");
  const sua = e.rc && e.rcAprovada && !e.ocGerada ? 1 : 0;
  const seuSaving = e.ocGerada ? Math.max(0, economiaCentavos(e)) : 0;
  const maiorFunil = SALA.funil[0][1];
  const rcs = RCS_NA_FILA.filter((r) => r.situacao === "aguardando").length;
  /* O que está parado hoje: a vez da pessoa, o agente, as críticas e o que passou de 7 dias. */
  const decisoes: { tipo: keyof typeof s.decisaoTipos; tom: Tom; codigo: string; item: string; quem: string; dias: number }[] = [
    ...(e.rc && !e.ocGerada ? [{ tipo: "sua" as const, tom: "violeta" as const, codigo: e.rcAprovada ? codigoRfq() : codigoRc(), item: nomeItem(e.rc.itens[0].item), quem: nome, dias: 0 }] : []),
    ...pendentesDoAgente(e).map((c) => ({ tipo: "agente" as const, tom: "violeta" as const, codigo: dado(pedidoDaCompra(c)), item: dado(nomeDaCompra(c)), quem: nome, dias: c.situacao === "devolvida" ? 3 : 1 })),
    ...abertas
      .filter((x) => x.urgencia === "Crítica" || x.diasAberto > 7)
      .sort((a, b) => b.diasAberto - a.diasAberto)
      .map((x) => ({ tipo: x.urgencia === "Crítica" ? ("critica" as const) : ("sla" as const), tom: "vermelho" as const, codigo: codigoRfq(x.numero), item: nomeItem(x.itens[0].item), quem: x.comprador, dias: x.diasAberto })),
  ];
  return (
    <>
      <TituloTela titulo={s.titulo} sub={s.sub} />
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SALA.metas.map((m) => (
          <Meta key={m.id} nome={s.metas[m.id]} valor={dado(m.valor)} detalhe={dado(m.detalhe)} variacao={s.anterior(`${m.variacao > 0 ? "+" : "−"}${porcento(Math.abs(m.variacao))}`)} melhora={m.variacao > 0 === m.bom} meta={m.meta && dado(m.meta)} situacao={m.situacao} serie={m.serie} />
        ))}
        <Meta nome={s.metas.backlog} valor={String(rcs + abertas.length + sua)} detalhe={s.backlog(rcs, abertas.length + sua)} variacao={s.hoje} />
        <Meta nome={s.metas.economia} valor={milhoes(SALA.savingAnoCentavos + seuSaving)} detalhe={s.acumulada} variacao={seuSaving > 0 ? s.suaParte(reais(seuSaving)) : ""} melhora={seuSaving > 0 ? true : undefined} />
      </dl>
      <section className={`${cartao} flex flex-col gap-3`}>
        <div>
          <h2 className="text-sm font-semibold text-fg">{s.decisao}</h2>
          <p className="text-xs text-fg-muted">{s.decisaoSub(decisoes.length)}</p>
        </div>
        <div className="esmaece-x -mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr>
                {Object.values(s.decisaoColunas).map((c) => (
                  <th key={c} scope="col" className={`${rotulo} px-2 py-2`}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {decisoes.map((d) => (
                <tr key={d.codigo} className="border-t border-line">
                  <td className="px-2 py-2.5">
                    <Selo tom={d.tom}>{s.decisaoTipos[d.tipo]}</Selo>
                  </td>
                  <th scope="row" className="whitespace-nowrap px-2 py-2.5 font-medium text-fg">
                    {d.codigo}
                  </th>
                  <td className="px-2 py-2.5 text-fg">{d.item}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-fg-muted">{d.quem}</td>
                  <td className="px-2 py-2.5 tabular-nums text-fg">{d.dias}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="grid gap-5 *:min-w-0 lg:grid-cols-2">
        <section className={`${cartao} flex flex-col gap-4`}>
          <h2 className="text-sm font-semibold text-fg">{s.funil}</h2>
          <ul className="flex flex-col gap-3">
            {SALA.funil.map(([nome, n]) => (
              <Barra key={nome} nome={dado(nome)} valor={`${n} · ${porcento(n / maiorFunil)}`} fracao={n / maiorFunil} />
            ))}
          </ul>
        </section>
        <section className={`${cartao} flex flex-col gap-3`}>
          <h2 className="text-sm font-semibold text-fg">{s.compradores}</h2>
          <div className="esmaece-x -mx-5 overflow-x-auto px-5">
            <table className="w-full min-w-[400px] text-left text-sm">
              <thead>
                <tr>
                  {Object.values(s.colunas).map((c) => (
                    <th key={c} scope="col" className={`${rotulo} px-2 py-2`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SALA.compradores.map((c) => (
                  <tr key={c.nome} className="border-t border-line">
                    <th scope="row" className="px-2 py-2.5 font-medium text-fg">
                      {c.nome}
                    </th>
                    <td className="px-2 py-2.5 text-fg-muted">{dado(c.carteira)}</td>
                    <td className="px-2 py-2.5 tabular-nums text-fg">{abertas.filter((x) => x.comprador === c.nome).length}</td>
                    <td className="px-2 py-2.5 tabular-nums text-fg">{porcento(c.saving)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

export function TelaFornecedores({ e }: PropsTela) {
  const { t, dado } = useDemo();
  const p = t.paineis;
  const b = p.base;
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const categoriasDe = (id: string) => [...new Set(CATALOGO.filter((i) => i.fornecedores[id]).map((i) => i.categoria))];
  /* A base e quem a pessoa trouxe na cotação dela (busca com IA ou cadastro), ainda sem homologação. */
  const todos = [...FORNECEDORES, ...disponiveis(e).filter((f) => !f.homologado && e.convidados.includes(f.id))];
  const n = semAcento(busca);
  const visiveis = todos.filter((f) => (n === "" || semAcento(`${f.nome} ${f.email}`).includes(n)) && (!categoria || categoriasDe(f.id).includes(categoria)));
  return (
    <>
      <TituloTela titulo={b.titulo} sub={b.sub} />
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <input value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder={b.buscar} aria-label={b.buscar} className={campo} />
        <select value={categoria} onChange={(ev) => setCategoria(ev.target.value)} aria-label={b.todasCategorias} className={campo}>
          <option value="">{b.todasCategorias}</option>
          {[...new Set(CATALOGO.map((i) => i.categoria))].map((c) => (
            <option key={c} value={c}>
              {dado(c)}
            </option>
          ))}
        </select>
      </div>
      <p role="status" className="text-xs text-fg-muted">
        {b.contagem(visiveis.length, todos.length)}
      </p>
      {/* Quem rola e esmaece é a caixa de dentro: no próprio cartão, o fundo e a sombra esmaeceriam junto. */}
      <div className={`${cartao} overflow-clip !p-0`}>
        {visiveis.length === 0 ? (
          <div className="p-5">
            <Vazio>{b.vazio}</Vazio>
          </div>
        ) : (
          <div className="esmaece-x overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-bg">
                <tr>
                  {Object.values(b.colunas).map((c) => (
                    <th key={c} scope="col" className={`${rotulo} px-4 py-3`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visiveis.map((f) => (
                  <tr key={f.id} className="border-t border-line align-top">
                    <th scope="row" className="px-4 py-3 font-semibold text-fg">
                      {f.nome}
                      <span className="block text-xs font-normal text-fg-muted">{f.email}</span>
                    </th>
                    <td className="px-4 py-3">
                      <ul className="flex flex-wrap gap-1.5">
                        {categoriasDe(f.id).map((c) => (
                          <li key={c}>
                            <Selo>{dado(c)}</Selo>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-3">
                      <Selo tom={f.homologado ? "verde" : "ambar"}>{f.homologado ? b.homologadoSelo : b.semFicha}</Selo>
                    </td>
                    <td className="px-4 py-3">{f.homologado ? <Selo tom="verde">{b.liberado}</Selo> : <span className="text-fg-muted">{b.naoLiberado}</span>}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-fg">{dado(f.pagamento)}</td>
                    <td className="px-4 py-3 text-fg">{f.homologado ? b.emDia : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export function TelaAlcada({ e }: PropsTela) {
  const { t, reais, dado } = useDemo();
  const p = t.paineis;
  const a = p.alcada;
  const total = e.rc ? (e.selecaoEnviada ? totalSelecionado(e) : estimadoCentavos(e.rc)) : null;
  const atual = total === null ? null : alcadaDe(total);
  return (
    <>
      <TituloTela titulo={a.titulo} sub={a.sub} />
      <section className={`${cartao} flex flex-col gap-4`}>
        <p className="text-sm text-fg">{a.gestor}</p>
        <div className="esmaece-x overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="bg-bg">
              <tr>
                <th scope="col" className={`${rotulo} px-3 py-2.5`}>
                  {a.colunas.faixa}
                </th>
                <th scope="col" className={`${rotulo} px-3 py-2.5`}>
                  {a.colunas.aprovador}
                </th>
              </tr>
            </thead>
            <tbody>
              {ALCADAS.map((x) => (
                <tr key={x.aprovador} className={`border-t border-line ${atual === x ? "bg-[#f4f1ff]" : ""}`}>
                  <th scope="row" className="px-3 py-3 font-medium text-fg">
                    {dado(x.faixa)}
                  </th>
                  <td className="px-3 py-3 text-fg">
                    {dado(x.aprovador)} {atual === x ? <Selo tom="violeta">{`${a.atual}: ${reais(total!)}`}</Selo> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-fg-muted">{a.nota}</p>
      </section>
    </>
  );
}
