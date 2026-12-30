"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { useDesliza } from "@/lib/movimento";
import { SEMENTES } from "@/lib/nexo-demo/dados";
import type { nexoDemo } from "@/lib/nexo-demo/textos";
import { pendentesDoAgente } from "@/lib/nexo-demo/agentes";
import { NUMERO, codigoRfq, cotacoes, estadoDaSemente, estimadoCentavos, faseDe, itemDoCatalogo, semAcento, statusDaRfq, type Estado, type StatusRfq } from "@/lib/nexo-demo/regras";
import { DetalheRfq, type Rfq } from "./DetalheRfq";
import { ComprasDoAgente } from "./TelaAgente";
import { Selo, TOM_URGENCIA, TituloTela, Vazio, botao, botaoLinha, campo, cartao, destaque, rotulo, type PropsTela } from "./pecas";
import { useDemo } from "./useDemo";

/**
 * Cotações do Nexo Demo (2026-11-27; funil, chips de atenção, próxima ação e
 * a aba do Agente Autônomo em 2026-12-22, como no Nexo 1.8): as cotações de
 * uma operação que já existe (`SEMENTES`, mais a da pessoa), nas visões
 * Lista, Cartões e Kanban. O detalhe abre em janela (DetalheRfq).
 */

/** Todas as cotações na tela: a da pessoa (quando a RC já foi aprovada) na frente das da operação. */
export function todasAsRfqs(e: Estado, nome: string, hoje: Date, voce: string): Rfq[] {
  const outras: Rfq[] = SEMENTES.map((s) => ({ numero: s.numero, e: estadoDaSemente(s, hoje), solicitante: s.solicitante, comprador: s.comprador, diasAberto: s.diasAberto, sua: false }));
  return e.rc && e.rcAprovada ? [{ numero: NUMERO, e, solicitante: nome, comprador: voce, diasAberto: 0, sua: true }, ...outras] : outras;
}

const COLUNAS: StatusRfq[][] = [["setup"], ["convites", "aguardando"], ["propostas"], ["aprovacao"], ["concluida"]];

/** As etapas do funil: "andamento" é tudo o que ainda não virou ordem de compra. */
type Etapa = keyof typeof nexoDemo.cotacoes.funil;
const etapaDaRfq = (r: Rfq): Exclude<Etapa, "andamento"> => {
  const st = statusDaRfq(r.e);
  return st === "convites" ? "aguardando" : st;
};
const COR: Record<Etapa, string> = { andamento: "#1238f5", setup: "#767c8c", aguardando: "#c77700", propostas: "#1238f5", aprovacao: "#0f766e", concluida: "#0f8a4b" };
const ANDOU: Record<Exclude<Etapa, "andamento">, number> = { setup: 1, aguardando: 2, propostas: 3, aprovacao: 4, concluida: 5 };
const estimado = (r: Rfq) => estimadoCentavos(r.e.rc!);
const semResposta = (r: Rfq) => r.e.convitesEnviados && cotacoes(r.e).length === 0;
const CHIPS: Record<keyof typeof nexoDemo.cotacoes.chips, (r: Rfq) => boolean> = {
  criticas: (r) => r.e.rc!.urgencia === "Crítica" && !r.e.ocGerada,
  atrasadas: (r) => r.diasAberto > 10 && !r.e.ocGerada,
  semResposta,
  analisar: (r) => statusDaRfq(r.e) === "propostas",
};
const ORDEM: Record<keyof typeof nexoDemo.cotacoes.ordens, (a: Rfq, b: Rfq) => number> = {
  antigas: (a, b) => b.diasAberto - a.diasAberto,
  recentes: (a, b) => a.diasAberto - b.diasAberto,
  valor: (a, b) => estimado(b) - estimado(a),
};

/** O andamento da cotação em cinco traços. */
function Tracos({ r }: { r: Rfq }) {
  const etapa = etapaDaRfq(r);
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="h-1 w-6 rounded-full" style={{ backgroundColor: i <= ANDOU[etapa] ? COR[etapa] : "#e3e6f2" }} />
      ))}
    </span>
  );
}

export function TelaCotacoes({ e, despachar, ir, nome, hoje, aberta, abrir, agente, verAgente }: PropsTela & { aberta: string | null; abrir: (numero: string | null) => void; agente: boolean; verAgente: (v: boolean) => void }) {
  const { t, reais, milhoes, nomeItem, dado } = useDemo();
  const c = t.cotacoes;
  const [visao, setVisao] = useState<keyof typeof c.visoes>("lista");
  const [busca, setBusca] = useState("");
  const [etapa, setEtapa] = useState<Etapa>("andamento");
  const [chip, setChip] = useState<keyof typeof CHIPS | null>(null);
  const [ordem, setOrdem] = useState<keyof typeof c.ordens>("antigas");
  const [comprador, setComprador] = useState("");
  const [categoria, setCategoria] = useState("");
  const sementes = useMemo(() => todasAsRfqs({ rc: null } as Estado, nome, hoje, c.voce), [nome, hoje, c.voce]);
  const rfqs: Rfq[] = e.rc && e.rcAprovada ? [{ numero: NUMERO, e, solicitante: nome, comprador: c.voce, diasAberto: 0, sua: true }, ...sementes] : sementes;
  const categoriasDe = (r: Rfq) => r.e.rc!.itens.map((l) => itemDoCatalogo(l.item)!.categoria);
  const naEtapa = (r: Rfq, x: Etapa) => (x === "andamento" ? !r.e.ocGerada : etapaDaRfq(r) === x);
  const n = semAcento(busca);
  const visiveis = rfqs
    .filter(
      (r) =>
        /* O Kanban já separa por etapa: "Em andamento" nele mostra tudo, até as concluídas. */
        ((visao === "kanban" && etapa === "andamento") || naEtapa(r, etapa)) &&
        (!chip || CHIPS[chip](r)) &&
        (!comprador || r.comprador === comprador) &&
        (!categoria || categoriasDe(r).includes(categoria)) &&
        (n === "" || semAcento([codigoRfq(r.numero), r.solicitante, ...r.e.rc!.itens.map((l) => nomeItem(l.item))].join(" ")).includes(n)),
    )
    /* A da pessoa vem sempre na frente: é a que o guia manda abrir. */
    .sort((a, b) => Number(b.sua) - Number(a.sua) || ORDEM[ordem](a, b));
  const andamento = rfqs.filter((r) => !r.e.ocGerada);
  const selecionada = rfqs.find((r) => r.numero === aberta);
  const pendentes = pendentesDoAgente(e).length;
  const abas = useDesliza<HTMLDivElement>(agente);
  const funil = useDesliza<HTMLDivElement>(etapa);
  const chips = useDesliza<HTMLDivElement>(chip);
  const visoes = useDesliza<HTMLDivElement>(visao);

  const botaoAbrir = (r: Rfq) => {
    const acao = c.proximas[statusDaRfq(r.e)];
    return (
      <button type="button" onClick={() => abrir(r.numero)} className={`${r.sua ? botao : botaoLinha} !px-3 !py-1.5 !text-xs ${destaque(r.sua && ["convidar", "mapa", "selecionar"].includes(faseDe(r.e)))}`} aria-label={`${acao}: ${c.abrir(codigoRfq(r.numero))}`}>
        {acao}
        <ArrowRight size={12} weight="bold" aria-hidden="true" />
      </button>
    );
  };
  const dias = (r: Rfq) => <Selo tom={r.diasAberto > 10 ? "vermelho" : "neutro"}>{c.diasAberto(r.diasAberto)}</Selo>;
  const urgencia = (r: Rfq) => <Selo tom={TOM_URGENCIA[r.e.rc!.urgencia]}>{dado(r.e.rc!.urgencia)}</Selo>;
  const titulo = (r: Rfq) => (
    <h3 className="text-sm font-semibold text-fg">
      {nomeItem(r.e.rc!.itens[0].item)}
      {r.e.rc!.itens.length > 1 ? <span className="font-normal text-fg-muted"> {c.maisItens(r.e.rc!.itens.length - 1)}</span> : null}
    </h3>
  );
  const respostas = (r: Rfq) => {
    const convidados = r.e.convitesEnviados ? r.e.convidados.length : 0;
    return { texto: c.responderam(cotacoes(r.e).length, convidados), fracao: convidados > 0 ? cotacoes(r.e).length / convidados : 0 };
  };

  const linhaRfq = (r: Rfq) => (
    <li key={r.numero} data-cartao="" className={`grid gap-x-4 gap-y-2.5 border-l-[3px] px-4 py-3.5 lg:grid-cols-[2.3fr_1.2fr_1.2fr_1fr_1.1fr_auto] lg:items-center ${r.sua ? "bg-[#f7f5ff]" : ""}`} style={{ borderLeftColor: COR[etapaDaRfq(r)] }}>
      <div className="min-w-0">
        {titulo(r)}
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
          {codigoRfq(r.numero)} · {r.solicitante} {r.sua ? <Selo tom="violeta">{c.sua}</Selo> : null}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm text-fg">{c.status[statusDaRfq(r.e)]}</span>
        <Tracos r={r} />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm text-fg">{respostas(r).texto}</span>
        <span className="block h-1 w-28 rounded-full bg-[#e3e6f2]" aria-hidden="true">
          <span className="block h-1 rounded-full bg-[#0f8a4b]" style={{ width: `${respostas(r).fracao * 100}%` }} />
        </span>
      </div>
      <span className="text-sm font-semibold tabular-nums text-fg">{reais(estimado(r))}</span>
      <span className="flex flex-wrap gap-1.5">
        {dias(r)}
        {urgencia(r)}
      </span>
      <span className="lg:w-48 lg:text-right">{botaoAbrir(r)}</span>
    </li>
  );
  const cartaoRfq = (r: Rfq, compacto = false) => (
    <li key={r.numero} data-cartao="" className={`${cartao} flex flex-col gap-2.5 !border-t-[3px] ${compacto ? "!p-3" : "!p-4"} ${r.sua ? "!border-accent" : ""}`} style={{ borderTopColor: COR[etapaDaRfq(r)] }}>
      <p className="flex flex-wrap items-center gap-1.5 text-xs text-fg-muted">
        {codigoRfq(r.numero)} {urgencia(r)} {r.sua ? <Selo tom="violeta">{c.sua}</Selo> : null}
      </p>
      {titulo(r)}
      {compacto ? null : (
        <>
          <Tracos r={r} />
          <p className="text-xs text-fg-muted">
            {c.status[statusDaRfq(r.e)]} · {respostas(r).texto}
          </p>
        </>
      )}
      <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold tabular-nums text-fg">
        {reais(estimado(r))} {dias(r)}
      </p>
      <span className="mt-auto pt-1">{botaoAbrir(r)}</span>
    </li>
  );

  const limpar = () => {
    setBusca("");
    setEtapa("andamento");
    setChip(null);
    setComprador("");
    setCategoria("");
  };

  return (
    <>
      <TituloTela titulo={c.titulo} sub={c.resumo(andamento.length, milhoes(andamento.reduce((s, r) => s + estimado(r), 0)), Math.round(andamento.reduce((s, r) => s + r.diasAberto, 0) / Math.max(1, andamento.length)))} />
      <div ref={abas} className="desliza desliza-embaixo esmaece-x flex gap-1 overflow-x-auto border-b border-line" role="group" aria-label={c.titulo}>
        {[false, true].map((v) => (
          <button key={String(v)} type="button" aria-pressed={agente === v} data-aba="" data-ativa={agente === v ? "" : undefined} onClick={() => verAgente(v)} className={`flex shrink-0 items-center gap-2 px-3 py-2.5 text-sm ${agente === v ? "font-semibold text-accent" : "text-fg-muted hover:text-fg"}`}>
            <span>{v ? t.agente.aba : t.agente.abaCotacoes}</span>
            {v && pendentes > 0 ? <Selo tom="ambar">{pendentes}</Selo> : null}
          </button>
        ))}
      </div>

      {agente ? (
        <ComprasDoAgente e={e} despachar={despachar} />
      ) : (
        <>
          {/* Canto de fora = canto de dentro (8) + o vão (4), regra 15. */}
          <div ref={funil} role="group" aria-label={c.funilRotulo} className="desliza esmaece-x flex gap-1 overflow-x-auto rounded-[12px] bg-[#e3e6f6] p-1 [--destaque-sombra:0_1px_2px_rgb(19_23_35/0.12)] [--destaque:var(--surface)]">
            {(Object.keys(c.funil) as Etapa[]).map((x) => {
              const dela = rfqs.filter((r) => naEtapa(r, x));
              return (
                <button key={x} type="button" aria-pressed={etapa === x} data-aba="" data-ativa={etapa === x ? "" : undefined} onClick={() => setEtapa(x)} className={`flex min-w-36 flex-1 flex-col gap-0.5 rounded-lg px-3 py-2.5 text-left ${etapa === x ? "" : "hover:bg-white/50"}`}>
                  <span className="flex items-center gap-1.5 text-xs text-fg">
                    <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: COR[x] }} aria-hidden="true" />
                    {c.funil[x]}
                  </span>
                  <span className={`text-2xl font-semibold tabular-nums ${etapa === x ? "text-accent" : dela.length === 0 ? "text-fg-subtle" : "text-fg"}`}>
                    <NumeroVivo valor={dela.length} />
                  </span>
                  <span className="text-xs tabular-nums text-fg-muted">{dela.length === 0 ? "—" : c.estimados(milhoes(dela.reduce((s, r) => s + estimado(r), 0)))}</span>
                </button>
              );
            })}
          </div>
          <div ref={chips} className="desliza flex flex-wrap items-center gap-2 [--destaque-recuo:-1px] [--destaque-sombra:inset_0_0_0_1px_var(--accent)] [--destaque:#e8ecff]">
            <span className="text-xs text-fg-muted">{c.atencao}</span>
            {(Object.keys(CHIPS) as (keyof typeof CHIPS)[]).map((k) => {
              const q = rfqs.filter(CHIPS[k]).length;
              return (
                <button key={k} type="button" aria-pressed={chip === k} data-aba="" data-ativa={chip === k ? "" : undefined} onClick={() => setChip(chip === k ? null : k)} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${chip === k ? "border-transparent font-semibold text-accent" : "border-line bg-surface text-fg hover:border-line-strong"}`}>
                  <span>{c.chips[k]}</span> <span className="font-semibold tabular-nums">{q}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder={c.buscar} aria-label={c.buscar} className={`${campo} min-w-[200px] flex-1 basis-64`} />
            <select value={comprador} onChange={(ev) => setComprador(ev.target.value)} aria-label={c.todosCompradores} className={`${campo} flex-1 basis-40 sm:max-w-48`}>
              <option value="">{c.todosCompradores}</option>
              {[...new Set(rfqs.map((r) => r.comprador))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select value={categoria} onChange={(ev) => setCategoria(ev.target.value)} aria-label={c.todasCategorias} className={`${campo} flex-1 basis-40 sm:max-w-52`}>
              <option value="">{c.todasCategorias}</option>
              {[...new Set(rfqs.flatMap(categoriasDe))].map((x) => (
                <option key={x} value={x}>
                  {dado(x)}
                </option>
              ))}
            </select>
            <select value={ordem} onChange={(ev) => setOrdem(ev.target.value as keyof typeof c.ordens)} aria-label={c.ordemRotulo} className={`${campo} flex-1 basis-40 sm:max-w-52`}>
              {Object.entries(c.ordens).map(([id, rot]) => (
                <option key={id} value={id}>
                  {rot}
                </option>
              ))}
            </select>
            <button type="button" onClick={limpar} className={botaoLinha}>
              {c.limpar}
            </button>
            <div ref={visoes} role="group" aria-label={c.visoesRotulo} className="desliza flex gap-1 rounded-[11px] border border-line bg-surface p-1 [--destaque:var(--fg)]">
              {(Object.keys(c.visoes) as (keyof typeof c.visoes)[]).map((v) => (
                <button key={v} type="button" aria-pressed={visao === v} data-aba="" data-ativa={visao === v ? "" : undefined} onClick={() => setVisao(v)} className={`rounded-md px-3 py-1.5 text-sm ${visao === v ? "font-medium text-white" : "text-fg hover:bg-bg"}`}>
                  <span>{c.visoes[v]}</span>
                </button>
              ))}
            </div>
          </div>

          {visiveis.length === 0 ? (
            <div className={cartao}>
              <Vazio>{c.vazio}</Vazio>
            </div>
          ) : visao === "lista" ? (
            <div className={`${cartao} overflow-hidden !p-0`}>
              <div className="hidden gap-x-4 border-b border-line bg-bg px-4 py-2.5 pl-[19px] lg:grid lg:grid-cols-[2.3fr_1.2fr_1.2fr_1fr_1.1fr_auto]" aria-hidden="true">
                {Object.entries(c.colunasLista).map(([id, rot]) => (
                  <span key={id} className={`${rotulo} ${id === "acao" ? "w-48 text-right" : ""}`}>
                    {rot}
                  </span>
                ))}
              </div>
              <ul className="filhos-em-ordem divide-y divide-line" aria-label={c.lista}>
                {visiveis.map(linhaRfq)}
              </ul>
            </div>
          ) : visao === "cartoes" ? (
            <ul className="filhos-em-ordem grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label={c.lista}>
              {visiveis.map((r) => cartaoRfq(r))}
            </ul>
          ) : (
            <div className="esmaece-x -mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
              <div className="filhos-em-ordem grid min-w-[1060px] grid-cols-5 gap-3">
                {COLUNAS.map((col) => {
                  const daColuna = visiveis.filter((r) => col.includes(statusDaRfq(r.e)));
                  return (
                    <section key={col[0]} className="flex flex-col gap-2 rounded-[20px] bg-[#e3e6f6] p-2" aria-label={c.status[col[0]]}>
                      <h2 className="flex items-center justify-between px-1 pt-1 text-xs font-semibold text-fg">
                        {c.status[col[0]]} <span className="tabular-nums text-fg-muted">{daColuna.length}</span>
                      </h2>
                      <ul className="flex flex-col gap-2">{daColuna.map((r) => cartaoRfq(r, true))}</ul>
                    </section>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {selecionada ? <DetalheRfq key={selecionada.numero} rfq={selecionada} despachar={selecionada.sua ? despachar : () => {}} leitura={!selecionada.sua} hoje={hoje} fechar={() => abrir(null)} sair={ir} /> : null}
    </>
  );
}
