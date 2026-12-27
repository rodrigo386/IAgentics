"use client";

import { useId, useRef, useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react";
import { Desfazer, useDesfazer } from "@/components/ui/desfazer";
import { ErroCampo } from "@/components/ui/erros";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { ferramentas, interacao } from "@/lib/content";
import { tremer } from "@/lib/movimento";
import { LIMITE_LINHAS, analisar, lerLinhas, type Analise, type Classe, type Colunas, type Grupo } from "@/lib/ferramentas/gasto";
import { pct, reais } from "@/lib/reforma";
import { botao, botaoLinha, campoLongo, cartao, rotulo } from "./Molde";

const t = ferramentas.raioX;
const MOSTRAR = 15;
const COR: Record<Classe, string> = { A: "bg-accent", B: "bg-[#8b7bd8]", C: "bg-line-strong" };

type Estado = { analise: Analise; colunas: Colunas; descartadas: number } | { erro: string } | null;

const p1 = (n: number) => pct(Math.round(n * 1000) / 10);

function csv(grupos: Grupo[]): string {
  const aspas = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const linhas = [t.csvCabecalho.map(aspas).join(";")];
  grupos.forEach((g, i) => linhas.push([i + 1, aspas(g.nome), g.valor.toFixed(2).replace(".", ","), (g.parte * 100).toFixed(2).replace(".", ","), (g.acumulado * 100).toFixed(2).replace(".", ","), g.classe].join(";")));
  return "﻿" + linhas.join("\n");
}

function baixar(nome: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

function BarraClasses({ resumo }: { resumo: Analise["porClasseFornecedor"] }) {
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden" aria-hidden="true">
        {(["A", "B", "C"] as const).map((c) => (
          <span key={c} className={COR[c]} style={{ width: `${resumo[c].parte * 100}%` }} />
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3">
        {(["A", "B", "C"] as const).map((c) => (
          <div key={c} className="flex flex-col gap-0.5">
            <dt className="flex items-center gap-2 text-sm text-fg-muted">
              <span className={`size-2.5 ${COR[c]}`} aria-hidden="true" />
              {t.resultado.classes[c]}
            </dt>
            <dd className="font-mono text-lg font-medium tabular-nums text-fg">
              <NumeroVivo valor={resumo[c].parte} texto={p1(resumo[c].parte)} />
            </dd>
            <dd className="text-xs text-fg-muted">{resumo[c].quantidade.toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Tabela({ grupos, titulo, arquivo }: { grupos: Grupo[]; titulo: string; arquivo: string }) {
  const c = t.resultado.colunasTabela;
  /* A lista para nos 15 maiores. Uma linha a mais, sumindo, mostra que ela continua no CSV. */
  const temMais = grupos.length > MOSTRAR;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="button" onClick={() => baixar(arquivo, csv(grupos))} className={`${botaoLinha} !px-4 !py-2 text-sm`}>
          <DownloadSimple size={16} aria-hidden="true" />
          {t.resultado.baixar}
        </button>
      </div>
      <div className="esmaece-x overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <caption className="sr-only">{titulo}</caption>
          <thead>
            <tr className="border-b-2 border-fg">
              {[c.posicao, c.nome, c.valor, c.parte, c.acumulado, c.classe].map((h) => (
                <th key={h} scope="col" className="py-2 pr-4 font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grupos.slice(0, MOSTRAR + 1).map((g, i) => (
              <tr key={g.nome} aria-hidden={i === MOSTRAR || undefined} className={i === MOSTRAR ? "opacity-30 [mask-image:linear-gradient(#000,transparent)]" : "border-b border-line"}>
                <td className="py-2 pr-4 font-mono tabular-nums text-fg-muted">{i + 1}</td>
                <th scope="row" className="max-w-[28ch] truncate py-2 pr-4 font-medium text-fg">
                  {g.nome}
                </th>
                <td className="py-2 pr-4 font-mono tabular-nums text-fg">{reais(g.valor)}</td>
                <td className="py-2 pr-4 font-mono tabular-nums text-fg">{p1(g.parte)}</td>
                <td className="py-2 pr-4 font-mono tabular-nums text-fg">{p1(g.acumulado)}</td>
                <td className="py-2 pr-4">
                  <span className="inline-flex items-center gap-1.5 font-mono text-fg">
                    <span className={`size-2.5 ${COR[g.classe]}`} aria-hidden="true" />
                    {g.classe}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {temMais ? <p className="text-sm text-fg-muted">{t.resultado.mostrando(MOSTRAR, grupos.length)}</p> : null}
    </div>
  );
}

export function RaioXGasto() {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<Estado>(null);
  const arquivo = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const idErro = useId();
  const { oferta, oferecer, retirar } = useDesfazer();
  const erro = estado && "erro" in estado ? estado.erro : null;

  function rodar(origem: string) {
    const l = lerLinhas(origem);
    if (!l.ok) {
      const msg =
        l.erro === "vazio" ? t.erros.vazio : l.erro === "limite" ? t.erros.limite(LIMITE_LINHAS) : l.erro === "sem_valor" ? t.erros.semValor : l.faltam.map((f) => t.erros[f]).join(" ");
      setEstado({ erro: msg });
      if (erro) tremer(area.current);
      area.current?.focus();
      return;
    }
    setEstado({ analise: analisar(l.linhas), colunas: l.colunas, descartadas: l.descartadas });
  }

  /** Limpar e trocar pelo exemplo acontecem na hora; o relatório colado volta com um clique. */
  function guardar(frase: string) {
    if (!texto.trim() || texto === t.exemplos.produtos || texto === t.exemplos.servicos) return retirar();
    oferecer(frase, () => {
      setTexto(texto);
      setEstado(estado);
    });
  }

  async function lerArquivo(f: File | undefined) {
    if (!f) return;
    const conteudo = await f.text();
    guardar(interacao.trocadoArquivo);
    setTexto(conteudo);
    rodar(conteudo);
    if (arquivo.current) arquivo.current.value = "";
  }

  function usar(exemplo: string) {
    guardar(interacao.trocado);
    setTexto(exemplo);
    rodar(exemplo);
  }

  const a = estado && "analise" in estado ? estado.analise : null;
  const r = t.resultado;

  return (
    <div className="flex flex-col gap-14">
      <form className="flex flex-col gap-5" onSubmit={(e) => { e.preventDefault(); rodar(texto); }} aria-labelledby="raiox-entrada">
        <div className="flex flex-col gap-2">
          <h2 id="raiox-entrada" className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">
            {t.entrada.titulo}
          </h2>
          <p className="max-w-[70ch] leading-relaxed text-fg-muted">{t.entrada.instrucao}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.entrada.colar}</span>
            <textarea
              ref={area}
              value={texto}
              onChange={(e) => {
                retirar();
                setTexto(e.target.value);
                if (erro) setEstado(null);
              }}
              rows={8}
              spellCheck={false}
              aria-invalid={Boolean(erro)}
              aria-describedby={erro ? idErro : undefined}
              className={`${campoLongo} font-mono text-sm`}
            />
          </label>
          <ErroCampo id={idErro}>{erro ?? undefined}</ErroCampo>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={botao}>
            {t.entrada.analisar}
          </button>
          <label className={`${botaoLinha} cursor-pointer`}>
            {t.entrada.arquivo}
            <input ref={arquivo} type="file" accept=".csv,.txt,.tsv,text/csv,text/plain" className="sr-only" onChange={(e) => lerArquivo(e.target.files?.[0])} />
          </label>
          <button type="button" onClick={() => usar(t.exemplos.produtos)} className={botaoLinha}>
            {t.entrada.exemploProdutos}
          </button>
          <button type="button" onClick={() => usar(t.exemplos.servicos)} className={botaoLinha}>
            {t.entrada.exemploServicos}
          </button>
          <button type="button" onClick={() => { guardar(interacao.apagado); setTexto(""); setEstado(null); }} className="text-sm text-fg-muted underline underline-offset-4 hover:text-fg">
            {t.entrada.limpar}
          </button>
        </div>
        <Desfazer oferta={oferta} retirar={retirar} />
        <p className="text-sm text-fg-muted">{t.entrada.limite(LIMITE_LINHAS)}</p>
      </form>

      {a && estado && "analise" in estado ? (
        <div className="flex flex-col gap-12" aria-live="polite" id="resultado">
          <h2 className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">{r.titulo}</h2>

          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { rot: r.indicadores.total, valor: a.total, texto: reais(a.total) },
              { rot: r.indicadores.linhas, valor: a.linhas },
              { rot: r.indicadores.fornecedores, valor: a.fornecedores.length },
              { rot: r.indicadores.itens, valor: a.itens.length, texto: a.temItem ? undefined : "—" },
            ].map(({ rot, valor, texto: escrito }, i) => (
              <div key={rot} className="em-ordem flex flex-col-reverse gap-1 border-t-2 border-accent pt-3" style={{ "--i": i } as React.CSSProperties}>
                <dt className="text-sm text-fg-muted">{rot}</dt>
                <dd className="font-mono text-xl font-medium tabular-nums text-fg sm:text-2xl">
                  <NumeroVivo valor={valor} texto={escrito} />
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-1 text-sm text-fg-muted">
            <p>
              {t.leitura.colunas}: {t.leitura.fornecedor} “{estado.colunas.fornecedor}”, {t.leitura.valor} “{estado.colunas.valor}”
              {estado.colunas.item ? `, ${t.leitura.item} “${estado.colunas.item}”` : ""}
              {estado.colunas.quantidade ? `, ${t.leitura.quantidade} “${estado.colunas.quantidade}”` : ""}.
            </p>
            {estado.descartadas > 0 ? <p>{t.leitura.descartadas(estado.descartadas)}</p> : null}
            {a.fornecedoresMesclados > 0 ? <p>{r.mesclados(a.fornecedoresMesclados)}</p> : null}
          </div>

          <section className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-medium tracking-[-0.02em] text-fg">{r.curvaFornecedor}</h3>
              <p className="text-sm text-fg-muted">{r.regra}</p>
            </div>
            <BarraClasses resumo={a.porClasseFornecedor} />
            <Tabela grupos={a.fornecedores} titulo={r.curvaFornecedor} arquivo="curva-abc-fornecedores.csv" />
          </section>

          <section className={`${cartao} flex flex-col gap-3 p-6`}>
            <h3 className="text-xl font-medium tracking-[-0.02em] text-fg">{r.cauda.titulo}</h3>
            <p className="max-w-[70ch] leading-relaxed text-fg">
              {a.cauda.quantidade > 0 ? r.cauda.texto(a.cauda.quantidade, p1(a.cauda.proporcao), p1(a.cauda.parte)) : r.cauda.sem}
            </p>
          </section>

          {a.temItem ? (
            <>
              <section className="flex flex-col gap-5">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-fg">{r.curvaItem}</h3>
                <BarraClasses resumo={a.porClasseItem} />
                <Tabela grupos={a.itens} titulo={r.curvaItem} arquivo="curva-abc-itens.csv" />
              </section>

              <section className="flex flex-col gap-4">
                <h3 className="text-xl font-medium tracking-[-0.02em] text-fg">{r.varios.titulo}</h3>
                <p className="max-w-[70ch] leading-relaxed text-fg-muted">{r.varios.texto}</p>
                {a.itensEmVariosFornecedores.length === 0 ? (
                  <p className="text-fg-muted">{r.varios.nenhum}</p>
                ) : (
                  <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {a.itensEmVariosFornecedores.map((i) => (
                      <li key={i.item} className={`${cartao} flex flex-col gap-3 p-5`}>
                        <div className="flex items-start justify-between gap-3">
                          <span className="font-medium text-fg">{i.item}</span>
                          {i.diferenca !== null && i.diferenca > 0 ? (
                            <span className="shrink-0 text-right">
                              <span className="block font-mono font-medium tabular-nums text-accent-text">{reais(i.diferenca)}</span>
                              <span className="block text-xs text-fg-muted">{r.varios.diferenca}</span>
                            </span>
                          ) : null}
                        </div>
                        <ul className="flex flex-col gap-1 text-sm">
                          {i.fornecedores.map((f) => (
                            <li key={f.nome} className="flex justify-between gap-3 border-t border-line pt-1">
                              <span className="text-fg-muted">{f.nome}</span>
                              <span className="font-mono tabular-nums text-fg">
                                {reais(f.valor)}
                                {f.precoUnitario !== null ? ` · ${reais(f.precoUnitario)} ${r.varios.precoUnit}` : ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
                {estado.colunas.quantidade ? null : <p className="text-sm text-fg-muted">{r.varios.semQuantidade}</p>}
              </section>
            </>
          ) : (
            <p className="text-fg-muted">{r.semItem}</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
