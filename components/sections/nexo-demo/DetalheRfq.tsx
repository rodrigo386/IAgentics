"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, DownloadSimple, Sparkle } from "@phosphor-icons/react";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { menosMovimento, useDesliza } from "@/lib/movimento";
import { numeroBr } from "@/lib/numero";
import { FORNECEDORES } from "@/lib/nexo-demo/dados";
import type { nexoDemo } from "@/lib/nexo-demo/textos";
import {
  AJUSTE_MAX,
  alcadaDe,
  centavosDe,
  codigoRfq,
  cotacoes,
  disponiveis,
  economiaCentavos,
  estimadoCentavos,
  fornecedorDe,
  insights,
  itemDoCatalogo,
  melhores,
  ordensDeCompra,
  quemNaoResponde,
  rodadaDe,
  selecaoCompleta,
  semAcento,
  semProposta,
  statusDaRfq,
  sugestaoPortal,
  totalSelecionado,
  type Acao,
  type Cotacao,
  type Estado,
} from "@/lib/nexo-demo/regras";
import { OrdemCompra } from "./OrdemCompra";
import { GuiaJanela } from "./Guia";
import { FilmeFornecedor } from "./FilmeFornecedor";
import { Dado, Janela, Selo, Vazio, botao, botaoLinha, botaoMia, botaoVerde, caixa, campo, destaque, erroTexto, linque, rotulo, type Tom } from "./pecas";
import { useDemo, type Demo } from "./useDemo";

/**
 * O detalhe da cotação no Nexo Demo (2026-11-27): a janela que abre sobre a
 * Central de Compras, com a régua de etapas e as abas do produto. Serve à
 * cotação da pessoa e às da operação de exemplo (`leitura`: só olhar).
 * Propostas, insights e ordens de compra saem de lib/nexo-demo/regras.ts.
 */
export type Aba = keyof typeof nexoDemo.cotacoes.abas;
export type Rfq = { numero: string; e: Estado; solicitante: string; comprador: string; diasAberto: number; sua: boolean };
type Props = { rfq: Rfq; despachar: (a: Acao) => void; leitura: boolean; hoje: Date };

export const TOM_RFQ: Record<string, Tom> = { setup: "ambar", convites: "azul", aguardando: "ambar", propostas: "azul", aprovacao: "ambar", concluida: "verde" };

/** Como está cada aba: a segunda linha do rótulo e se aquela etapa já foi feita. */
function andamentoDasAbas(c: Demo["t"]["cotacoes"], e: Estado, numero: string): Record<Aba, { sub: string; feita: boolean }> {
  const s = c.abasSub;
  const n = cotacoes(e).length;
  const ocs = e.ocGerada ? ordensDeCompra(e, numero).length : 0;
  return {
    fornecedores: { sub: e.convitesEnviados ? s.convidados(e.convidados.length) : s.naCaixa(e.convidados.length), feita: e.convitesEnviados },
    propostas: { sub: e.convitesEnviados ? s.recebidas(n, e.convidados.length) : s.falta, feita: e.convitesEnviados && n > 0 },
    mapa: { sub: e.mapaGerado ? s.ladoALado(n) : s.falta, feita: e.mapaGerado },
    selecao: { sub: e.ocGerada ? s.selecao.aprovada : e.selecaoEnviada ? s.selecao.enviada : selecaoCompleta(e) ? s.selecao.pronta : s.selecao.fazer, feita: e.selecaoEnviada },
    rodada: { sub: c.rodada(rodadaDe(e)), feita: e.negociados.length > 0 },
    oc: { sub: ocs > 0 ? s.ocs(ocs) : s.falta, feita: ocs > 0 },
  };
}
/** A ordem das abas é a do processo: ir adiante desliza para um lado, voltar desliza para o outro. */
const ORDEM: Aba[] = ["fornecedores", "propostas", "mapa", "selecao", "rodada", "oc"];
type Lugar = { aba: Aba; sentido: "" | "vai-adiante" | "vai-atras"; /** Aberta pelo botão que acabou de gerar o conteúdo. */ nova: boolean };
export const abaDaVez = (e: Estado): Aba => (e.ocGerada ? "oc" : e.selecaoEnviada ? "selecao" : e.mapaGerado ? "mapa" : e.convitesEnviados ? "propostas" : "fornecedores");

export function DetalheRfq({ rfq, despachar, leitura, hoje, fechar, sair }: Props & { fechar: () => void; sair: (para: "aprovacoes" | "fecho") => void }) {
  const { t, codigoRc, reais, dataCurta, nomeItem, dado, centroCurto } = useDemo();
  const c = t.cotacoes;
  const { e } = rfq;
  const [{ aba, sentido, nova }, setLugar] = useState<Lugar>({ aba: abaDaVez(e), sentido: "", nova: false });
  const setAba = (para: Aba, gerada = false) => setLugar((l) => (l.aba === para ? l : { aba: para, sentido: ORDEM.indexOf(para) > ORDEM.indexOf(l.aba) ? "vai-adiante" : "vai-atras", nova: gerada }));
  const abas = useDesliza<HTMLDivElement>(aba);
  /** O fornecedor cujo portal está aberto (a pessoa responde no lugar dele). */
  const [portal, setPortal] = useState<string | null>(null);
  const rc = e.rc!;
  const status = statusDaRfq(e);
  const andamento = andamentoDasAbas(c, e, rfq.numero);
  const primeiro = nomeItem(rc.itens[0].item);
  const props = { rfq, despachar, leitura, hoje, nova, irPara: setAba, abrirPortal: setPortal };
  return (
    <Janela
      titulo={`${codigoRfq(rfq.numero)} · ${primeiro}${rc.itens.length > 1 ? ` ${c.maisItens(rc.itens.length - 1)}` : ""}`}
      sobre={`${codigoRc(rfq.numero)} · ${c.cabecalho.requisitante}: ${rfq.solicitante} · ${c.cabecalho.comprador}: ${rfq.comprador}`}
      selos={
        <>
          <Selo tom="azul">{c.rodada(rodadaDe(e))}</Selo>
          <Selo tom={TOM_RFQ[status]}>{c.status[status]}</Selo>
        </>
      }
      fechar={fechar}
    >
      {leitura ? (
        <p className="rounded-lg bg-[#fdf0d5] px-4 py-2.5 text-sm text-[#8a5200]">{t.app.somenteLeitura}</p>
      ) : portal ? null : (
        <GuiaJanela e={e} aba={aba} irAba={setAba} sair={sair} nomeAba={(a) => c.abas[a as Aba]} />
      )}
      <dl className="grid grid-cols-2 gap-4 rounded-lg bg-bg p-4 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-4">
          <dt className={rotulo}>{c.cabecalho.itens}</dt>
          <dd>
            <ul className="mt-1 flex flex-col gap-0.5 text-sm font-medium text-fg">
              {rc.itens.map((l) => (
                <li key={l.item}>
                  {l.qtd} {dado(itemDoCatalogo(l.item)!.unidade)} · {nomeItem(l.item)} <span className="font-normal text-fg-muted">· {dado(itemDoCatalogo(l.item)!.categoria)}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <Dado nome={c.cabecalho.estimado} valor={<span className="tabular-nums">{reais(estimadoCentavos(rc))}</span>} />
        <Dado nome={c.cabecalho.centro} valor={centroCurto(rc.centro)} />
        <Dado nome={c.cabecalho.necessario} valor={dataCurta(rc.necessarioAte)} />
        <Dado nome={c.cabecalho.propostas} valor={<NumeroVivo valor={cotacoes(e).length} texto={`${cotacoes(e).length} / ${e.convitesEnviados ? e.convidados.length : 0}`} />} />
      </dl>

      {portal ? (
        <Portal rfq={rfq} fornecedor={portal} despachar={despachar} fechar={() => setPortal(null)} />
      ) : (
        <>
          <div ref={abas} role="tablist" aria-label={codigoRfq(rfq.numero)} className="desliza desliza-embaixo esmaece-x -mx-5 flex gap-1 overflow-x-auto border-b border-line px-5">
            {ORDEM.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`aba-${id}`}
                aria-selected={aba === id}
                aria-controls="painel-rfq"
                data-aba=""
                data-ativa={aba === id ? "" : undefined}
                onClick={() => setAba(id)}
                className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap px-3 py-2.5 text-left text-sm ${aba === id ? "" : "hover:bg-bg"}`}
              >
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${andamento[id].feita ? "bg-[#dcf5e7] text-[#0b6b3a]" : "bg-[#e3e6f2] text-fg-muted"}`} aria-hidden="true">
                  {andamento[id].feita ? <CheckDesenhado size={12} traco={3.4} /> : <span className="size-1.5 rounded-full bg-current" />}
                </span>
                <span>
                  <span className={`block ${aba === id ? "font-semibold text-accent" : "text-fg"}`}>{c.abas[id]}</span>{" "}
                  <span className="block text-xs text-fg-muted">{andamento[id].sub}</span>
                </span>
              </button>
            ))}
          </div>
          <div key={aba} role="tabpanel" id="painel-rfq" aria-labelledby={`aba-${aba}`} className={`flex flex-col gap-4 ${sentido}`}>
            {aba === "fornecedores" ? <AbaFornecedores {...props} /> : null}
            {aba === "propostas" ? <AbaPropostas {...props} /> : null}
            {aba === "mapa" ? <AbaMapa {...props} /> : null}
            {aba === "selecao" ? <AbaSelecao {...props} /> : null}
            {aba === "rodada" ? <AbaRodada {...props} /> : null}
            {aba === "oc" ? <AbaOc {...props} /> : null}
          </div>
        </>
      )}
    </Janela>
  );
}

type PropsAba = Props & { nova: boolean; irPara: (a: Aba, gerada?: boolean) => void; abrirPortal: (id: string) => void };
/** Um fornecedor por linha, cada um no seu cartão. */
const linhaFornecedor = "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-4 py-3 shadow-cartao";
type NovoCampo = keyof typeof nexoDemo.cotacoes.novoErros;
const serveNovo = (nome: NovoCampo, valor: string) => (nome === "nome" ? valor.trim().length >= 2 : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim()));

/* ---------- Fornecedores ---------- */

function AbaFornecedores({ rfq, despachar, leitura, irPara, abrirPortal }: PropsAba) {
  const { t, dataCurta, dado, nomeItem } = useDemo();
  const c = t.cotacoes;
  const { e } = rfq;
  const [modo, setModo] = useState<keyof typeof c.modos>("cadastro");
  const [filtro, setFiltro] = useState("");
  const [buscando, setBuscando] = useState(false);
  const erroNovo = useErrosPacientes<NovoCampo>((nome, valor) => (serveNovo(nome, valor) ? null : c.novoErros[nome]));
  const modos = useDesliza<HTMLDivElement>(modo);
  const rc = e.rc!;
  const nomeDe = (id: string) => fornecedorDe(e, id)?.nome ?? id;

  if (e.convitesEnviados) {
    const com = cotacoes(e).map((x) => x.fornecedor);
    const calado = quemNaoResponde(e);
    return (
      <>
        <h3 className="text-sm font-semibold text-fg">
          {c.jaConvidados} <span className="font-normal text-fg-muted">({e.convidados.length})</span>
        </h3>
        <ul className="flex flex-col gap-2">
          {disponiveis(e)
            .filter((f) => e.convidados.includes(f.id))
            .map((f) => (
              <li key={f.id} className={linhaFornecedor}>
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-fg">
                    {f.nome} <Selo tom={f.homologado ? "neutro" : "ambar"}>{f.homologado ? c.homologado : c.naoHomologado}</Selo>
                  </p>
                  <p className="text-xs text-fg-muted">{f.email}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Selo tom={com.includes(f.id) ? "verde" : "neutro"}>{com.includes(f.id) ? c.respondido : e.propostasChegaram && f.id === calado ? c.semResposta : c.aguardando}</Selo>
                  {!leitura && !e.selecaoEnviada ? (
                    <button type="button" onClick={() => abrirPortal(f.id)} className={`${botaoLinha} !py-1.5`} aria-label={`${c.portalVer}: ${f.nome}`}>
                      {c.portalVer}
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
        </ul>
        <button type="button" onClick={() => irPara("propostas")} className={`${botao} self-end`}>
          {c.abas.propostas}
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </button>
      </>
    );
  }

  const itemFornecedor = (id: string) => {
    const f = fornecedorDe(e, id)!;
    const dentro = e.convidados.includes(id);
    return (
      <li key={id} className={linhaFornecedor}>
        <div>
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-fg">
            {f.nome} <Selo tom={f.homologado ? "neutro" : "ambar"}>{f.homologado ? c.homologado : c.naoHomologado}</Selo>
          </p>
          <p className="text-xs text-fg-muted">{f.email}</p>
        </div>
        <button type="button" disabled={leitura} aria-pressed={dentro} onClick={() => despachar({ tipo: "alternarConvite", fornecedor: id })} className={`${dentro ? botaoLinha : botao} !py-1.5`} aria-label={`${dentro ? c.remover : c.adicionar} ${f.nome}`}>
          {dentro ? c.remover : c.adicionar}
        </button>
      </li>
    );
  };
  const daBase = FORNECEDORES.filter((f) => semAcento(f.nome).includes(semAcento(filtro)));
  const novo = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const d = new FormData(ev.currentTarget);
    const nome = String(d.get("nome") ?? "").trim();
    const email = String(d.get("email") ?? "").trim();
    if (erroNovo.conferirTudo(ev.currentTarget, { nome, email })) return;
    despachar({ tipo: "novoFornecedor", nome, email });
    ev.currentTarget.reset();
  };
  return (
    <>
      <div className="rounded-lg border border-[#b9c6ff] p-4">
        <h3 className="text-sm font-semibold text-fg">
          {c.caixa}{" "}
          <span className="font-normal text-fg-muted">
            (<NumeroVivo valor={e.convidados.length} pulsa />)
          </span>
        </h3>
        {e.convidados.length === 0 ? (
          <p className="mt-1 text-sm text-fg-muted">{c.caixaVazia}</p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={c.caixa}>
            {e.convidados.map((id) => (
              <li key={id}>
                <Selo tom="azul">{nomeDe(id)}</Selo>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Os fornecedores são cartões brancos: a caixa que os junta é só o fundo, sem borda dentro de borda. */}
      <div className="flex flex-col gap-3 rounded-lg bg-bg p-4">
        <h3 className="text-sm font-semibold text-fg">{c.encontrar}</h3>
        <div ref={modos} role="group" aria-label={c.encontrar} className="desliza flex flex-wrap gap-1 self-start rounded-[10px] bg-surface p-1 shadow-cartao">
          {(Object.keys(c.modos) as (keyof typeof c.modos)[]).map((m) => (
            <button key={m} type="button" aria-pressed={modo === m} data-aba="" data-ativa={modo === m ? "" : undefined} onClick={() => setModo(m)} className={`rounded-md px-3 py-1.5 text-sm ${modo === m ? "font-medium text-white" : "text-fg hover:bg-bg"}`}>
              <span>{c.modos[m]}</span>
            </button>
          ))}
        </div>

        {modo === "cadastro" ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <input value={filtro} onChange={(ev) => setFiltro(ev.target.value)} placeholder={c.filtroNome} aria-label={c.filtroNome} className={`${campo} max-w-sm`} />
              <button type="button" disabled={leitura} onClick={() => despachar({ tipo: "convidarTodos" })} className={`${linque} rounded px-1 ${destaque(!leitura && !e.convitesEnviados && e.convidados.length < 2)}`}>
                {c.adicionarTodos}
              </button>
            </div>
            {daBase.length === 0 ? <Vazio>{c.filtroVazio}</Vazio> : <ul className="flex flex-col gap-2">{daBase.map((f) => itemFornecedor(f.id))}</ul>}
          </>
        ) : null}

        {modo === "ia" ? (
          <>
            <p className="text-sm text-fg-muted">{c.iaTexto}</p>
            {e.iaBuscada ? (
              <>
                <p role="status" className="revela rounded-lg bg-[#f4f1ff] px-4 py-2.5 text-sm text-fg">
                  {c.iaAchou(disponiveis(e).filter((f) => !f.homologado && !f.id.startsWith("novo")).length)}
                </p>
                <ul className="filhos-em-ordem flex flex-col gap-2">
                  {disponiveis(e)
                    .filter((f) => !f.homologado && !f.id.startsWith("novo"))
                    .map((f) => itemFornecedor(f.id))}
                </ul>
              </>
            ) : buscando ? (
              <p role="status" className="flex items-center justify-center gap-2.5 rounded-lg bg-surface px-4 py-4 text-center text-sm text-fg-muted">
                <span className="giro" aria-hidden="true" />
                {c.iaBuscando}
              </p>
            ) : (
              <button
                type="button"
                disabled={leitura}
                onClick={() => {
                  setBuscando(true);
                  window.setTimeout(() => despachar({ tipo: "buscarIa" }), menosMovimento() ? 0 : 1100);
                }}
                className={`${botaoMia} self-start`}
              >
                <Sparkle size={16} weight="fill" aria-hidden="true" />
                {c.iaBuscar}
              </button>
            )}
          </>
        ) : null}

        {modo === "novo" ? (
          <>
            <p className="text-sm text-fg-muted">{c.novoTexto}</p>
            {e.extras.length > 0 ? <ul className="flex flex-col gap-2">{e.extras.map((x) => itemFornecedor(x.id))}</ul> : null}
            {e.extras.length >= 2 ? (
              <p className="text-xs text-fg-muted">{c.novoLimite}</p>
            ) : (
              <form onSubmit={novo} noValidate className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
                {(["nome", "email"] as const).map((n) => (
                  <div key={n} className="flex flex-col gap-1">
                    <label className="flex flex-col gap-1">
                      <span className={rotulo}>{n === "nome" ? c.novoNome : c.novoEmail}</span>
                      <input name={n} type={n === "nome" ? "text" : "email"} maxLength={n === "nome" ? 80 : 120} autoComplete="off" {...erroNovo.campo(n)} className={campo} />
                    </label>
                    <ErroCampo id={erroNovo.idDe(n)} className={erroTexto}>
                      {erroNovo.erros[n]}
                    </ErroCampo>
                  </div>
                ))}
                {/* A altura do rótulo ao lado, para o botão alinhar com os campos e não descer quando um erro aparece. */}
                <button type="submit" disabled={leitura} className={`${botao} sm:mt-[1.28rem]`}>
                  {c.novoCadastrar}
                </button>
              </form>
            )}
          </>
        ) : null}
      </div>

      <details className={caixa}>
        <summary className="cursor-pointer text-sm font-semibold text-fg">{c.previa}</summary>
        <div className="mt-3 flex flex-col gap-2 rounded-lg bg-bg p-4 text-sm text-fg">
          <p className="text-xs text-fg-muted">
            {c.emailPara}: {e.convidados.length > 0 ? e.convidados.map((id) => fornecedorDe(e, id)!.email).join(", ") : "—"}
          </p>
          <p className="font-semibold">{c.emailAssunto(codigoRfq(rfq.numero))}</p>
          {c.emailCorpo(rc.itens.map((l) => c.emailItem(l.qtd, dado(itemDoCatalogo(l.item)!.unidade), nomeItem(l.item))).join("; "), dataCurta(rc.necessarioAte)).map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="self-start rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white">{c.emailLink}</p>
        </div>
      </details>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {e.convidados.length < 2 ? <p className="text-xs text-fg-muted">{c.minimo}</p> : null}
        <button
          type="button"
          disabled={leitura || e.convidados.length < 2}
          onClick={() => {
            despachar({ tipo: "enviarConvites" });
            irPara("propostas");
          }}
          className={`${botao} ${destaque(!leitura && !e.convitesEnviados && e.convidados.length >= 2)}`}
        >
          {c.enviarConvites(e.convidados.length)}
        </button>
      </div>
    </>
  );
}

/* ---------- Portal do Fornecedor ---------- */

/** O prazo em dias, do jeito que a pessoa escrever: "9", "9 dias", " 12 ". Fora de 1 a 365, nada. */
function prazoDe(texto: string): number | null {
  const n = numeroBr(texto.replace(/dias?|days?/i, ""));
  return n !== null && Number.isInteger(n) && n > 0 && n <= 365 ? n : null;
}

function Portal({ rfq, fornecedor, despachar, fechar }: { rfq: Rfq; fornecedor: string; despachar: (a: Acao) => void; fechar: () => void }) {
  const { t, dataCurta, l, dado, decimal } = useDemo();
  const c = t.cotacoes;
  const p = c.portal;
  const { e } = rfq;
  const f = fornecedorDe(e, fornecedor)!;
  const [sugestao] = useState(() => sugestaoPortal(e, fornecedor));
  /* Os campos já nascem com a sugestão: sair de um deles vazio também é erro. */
  const paciente = useErrosPacientes<string>((nome, valor) => (nome === "prazo" ? (prazoDe(valor) ? null : p.erroPrazo) : centavosDe(valor, l) > 0 ? null : p.erroPreco), { vazioConta: true });
  const rc = e.rc!;
  const enviar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const d = new FormData(ev.currentTarget);
    const escrito = Object.fromEntries([...rc.itens.map((l) => `preco-${l.item}`), "prazo"].map((n) => [n, String(d.get(n) ?? "")]));
    if (paciente.conferirTudo(ev.currentTarget, escrito)) return;
    const precos = Object.fromEntries(rc.itens.map(({ item }) => [item, centavosDe(escrito[`preco-${item}`], l)]));
    despachar({ tipo: "responderPortal", fornecedor, resposta: { precos, prazoDias: prazoDe(escrito.prazo)! } });
    fechar();
  };
  return (
    <section aria-label={p.titulo} className="flex flex-col gap-4 rounded-xl border-2 border-dashed border-[#b9c6ff] bg-[#fbfbff] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-fg">{p.titulo}</h3>
          <p className="text-sm text-fg-muted">{p.sub(f.nome)}</p>
        </div>
        <button type="button" onClick={fechar} className={`${botaoLinha} !py-1.5`}>
          {t.app.janela.fechar}
        </button>
      </div>
      <p className="truncate rounded-lg bg-bg px-3 py-2 font-mono text-xs text-fg-muted">{p.link(f.id)}</p>
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        <div>
          <p className={rotulo}>{p.pedido}</p>
          <p className="text-sm font-medium text-fg">
            {codigoRfq(rfq.numero)} · {c.cabecalho.necessario.toLowerCase()} {dataCurta(rc.necessarioAte)}
          </p>
        </div>
        {rc.itens.map((l) => {
          const item = itemDoCatalogo(l.item)!;
          return (
            <div key={l.item} className="flex flex-col gap-1">
              <label className="flex flex-col gap-1">
                <span className="text-sm text-fg">
                  {l.qtd} {dado(item.unidade)} · {dado(item.nome)}
                </span>
                <span className="sr-only">{p.preco(dado(item.nome))}</span>
                <input name={`preco-${l.item}`} inputMode="decimal" autoComplete="off" defaultValue={decimal(sugestao.precos[l.item])} aria-label={p.preco(dado(item.nome))} {...paciente.campo(`preco-${l.item}`)} className={`${campo} max-w-[200px] tabular-nums`} />
              </label>
              <ErroCampo id={paciente.idDe(`preco-${l.item}`)} className={erroTexto}>
                {paciente.erros[`preco-${l.item}`]}
              </ErroCampo>
            </div>
          );
        })}
        <div className="flex flex-col gap-1">
          <label className="flex flex-col gap-1">
            <span className={rotulo}>{p.prazo}</span>
            <input name="prazo" inputMode="numeric" autoComplete="off" defaultValue={sugestao.prazoDias} {...paciente.campo("prazo")} className={`${campo} max-w-[120px] tabular-nums`} />
          </label>
          <ErroCampo id={paciente.idDe("prazo")} className={erroTexto}>
            {paciente.erros.prazo}
          </ErroCampo>
        </div>
        <div className="flex flex-col gap-1">
          <button type="button" disabled className={`${botaoLinha} self-start`}>
            {p.anexo}
          </button>
          <p className="text-xs text-fg-muted">{p.anexoDemo}</p>
        </div>
        <button type="submit" className={`${botao} self-start`}>
          {p.enviar}
        </button>
      </form>
    </section>
  );
}

/* ---------- Propostas ---------- */

type Painel = "proposta" | "historico" | "negociar" | "insights";

function AbaPropostas({ rfq, despachar, leitura, irPara, abrirPortal }: PropsAba) {
  const { t, porcento, reais, dado } = useDemo();
  const c = t.cotacoes;
  const { e } = rfq;
  const [aberto, setAberto] = useState<{ id: string; painel: Painel } | null>(null);
  const [recado, setRecado] = useState<string | null>(null);
  const [revendo, setRevendo] = useState(false);
  if (!e.convitesEnviados) return <Vazio>{c.propostasVazio}</Vazio>;
  const cs = cotacoes(e);
  /* Quem aparece na animação: o primeiro que vai responder sozinho (não o que a pessoa respondeu pelo portal). */
  const doFilme = (e.propostasChegaram ? cs : cotacoes({ ...e, propostasChegaram: true })).find((x) => !x.peloPortal);
  const rc = e.rc!;
  const sem = semProposta(e);
  const menor = cs.reduce((m, x) => (x.cotadas === rc.itens.length && x.totalCentavos < m ? x.totalCentavos : m), Number.POSITIVE_INFINITY);
  const m = melhores(cs, rc);
  const podeNegociar = cs.filter((x) => !e.negociados.includes(x.fornecedor));
  const alternar = (id: string, painel: Painel) => setAberto(aberto?.id === id && aberto.painel === painel ? null : { id, painel });
  const negociar = (ids: string[]) => {
    const antes = cs.filter((x) => ids.includes(x.fornecedor));
    despachar({ tipo: "negociar", fornecedores: ids });
    setRecado(antes.map((x) => c.negociacaoFeita(x.nome, porcento(fornecedorDe(e, x.fornecedor)!.descontoRodada))).join(" "));
    setAberto(null);
  };
  return (
    <>
      {!leitura && !e.propostasChegaram && doFilme ? (
        <FilmeFornecedor e={e} numero={rfq.numero} cotacao={doFilme} outros={e.convidados.length - 1} pular={() => despachar({ tipo: "chegarPropostas" })} />
      ) : !e.propostasChegaram && cs.length === 0 ? (
        <p role="status" className="rounded-lg bg-bg px-4 py-6 text-center text-sm text-fg-muted">
          {leitura ? c.status.convites : c.chegando}
        </p>
      ) : cs.length === 0 ? (
        <Vazio>{c.semPropostas}</Vazio>
      ) : (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { nome: c.resumoPropostas.convidados, valor: e.convidados.length, texto: undefined },
            { nome: c.resumoPropostas.responderam, valor: cs.length, texto: undefined },
            { nome: c.resumoPropostas.melhor, valor: menor, texto: Number.isFinite(menor) ? reais(menor) : "—" },
          ].map(({ nome, valor, texto }, i) => (
            <div key={nome} className={`${caixa} !p-3 ${i === 2 ? "max-sm:col-span-2" : ""}`}>
              <dd className="text-lg font-semibold text-fg">
                <NumeroVivo valor={valor} texto={texto} />
              </dd>
              <dt className={rotulo}>{nome}</dt>
            </div>
          ))}
        </dl>
      )}
      {recado ? (
        <p key={recado} role="status" className="revela rounded-lg bg-[#e9f8ef] px-4 py-2.5 text-sm text-[#0b6b3a]">
          {recado}
        </p>
      ) : null}
      {!leitura && e.propostasChegaram && doFilme ? (
        revendo ? (
          <FilmeFornecedor e={e} numero={rfq.numero} cotacao={doFilme} outros={e.convidados.length - 1} fechar={() => setRevendo(false)} />
        ) : (
          <button type="button" onClick={() => setRevendo(true)} className={`${linque} self-start`}>
            {c.filme.rever}
          </button>
        )
      ) : null}

      <ul className="flex flex-col gap-3">
        {cs.map((x, i) => {
          const f = fornecedorDe(e, x.fornecedor)!;
          const painel = aberto?.id === x.fornecedor ? aberto.painel : null;
          const completa = x.cotadas === rc.itens.length;
          const notas = [
            completa && x.totalCentavos === menor ? c.insightProposta.melhor : completa && Number.isFinite(menor) ? c.insightProposta.acima(porcento(x.totalCentavos / menor - 1)) : c.insightProposta.parcial,
            ...(m.prazo === x.fornecedor ? [c.insightProposta.prazo] : []),
            ...(x.homologado ? [] : [c.insightProposta.naoHomologado]),
            ...(e.negociados.includes(x.fornecedor) ? [] : [c.insightProposta.espaco(porcento(f.descontoRodada))]),
          ];
          return (
            <li key={x.fornecedor} className={`nexo-demo-chega flex flex-col gap-3 ${caixa}`} style={{ animationDelay: `${i * 110}ms` }} data-proposta={x.fornecedor}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-fg">
                  {x.nome}
                  <Selo tom={x.homologado ? "neutro" : "ambar"}>{x.homologado ? c.homologado : c.naoHomologado}</Selo>
                  {completa ? null : <Selo tom="ambar">{c.seloParcial(x.cotadas, rc.itens.length)}</Selo>}
                  {e.negociados.includes(x.fornecedor) ? <Selo tom="verde">{c.seloNegociado}</Selo> : null}
                  {x.peloPortal ? <Selo tom="violeta">{c.seloPortal}</Selo> : null}
                </p>
                <NumeroVivo valor={x.totalCentavos} texto={reais(x.totalCentavos)} className="text-base font-semibold text-fg" />
              </div>
              <p className="text-xs text-fg-muted">
                {c.colunas.prazo}: {c.dias(x.prazoDias)} · {c.colunas.pagamento}: {dado(x.pagamento)}
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["proposta", c.verProposta],
                    ["historico", c.historico],
                    ["negociar", c.negociar],
                    ["insights", c.insightsBotao],
                  ] as [Painel, string][]
                ).map(([id, rot]) => (
                  <button
                    key={id}
                    type="button"
                    aria-expanded={painel === id}
                    disabled={id === "negociar" && (leitura || e.selecaoEnviada || e.negociados.includes(x.fornecedor))}
                    onClick={() => alternar(x.fornecedor, id)}
                    className={`${painel === id ? botao : botaoLinha} !px-3 !py-1.5 !text-xs`}
                    aria-label={`${rot}: ${x.nome}`}
                  >
                    {id === "insights" ? <Sparkle size={12} weight="fill" aria-hidden="true" /> : null}
                    {rot}
                  </button>
                ))}
              </div>
              {painel === "proposta" ? <LinhasDaProposta x={x} e={e} /> : null}
              {painel === "historico" ? (
                <ol className="flex flex-col gap-1.5 border-l-2 border-line pl-4 text-sm text-fg">
                  {[c.historicoItens.convite, c.historicoItens.abriu, x.peloPortal ? c.historicoItens.portal : c.historicoItens.respondeu, ...(e.negociados.includes(x.fornecedor) ? [c.historicoItens.negociacao, c.historicoItens.revisou] : [])].map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ol>
              ) : null}
              {painel === "negociar" ? (
                <div className="flex flex-col gap-2 rounded-lg bg-bg p-4 text-sm text-fg">
                  <p className="text-xs text-fg-muted">
                    {c.emailPara}: {f.email}
                  </p>
                  <p className="font-semibold">{c.negociacaoAssunto(codigoRfq(rfq.numero))}</p>
                  {c.negociacaoCorpo(x.nome, reais(Math.round(x.totalCentavos * 0.95))).map((par) => (
                    <p key={par}>{par}</p>
                  ))}
                  <button type="button" onClick={() => negociar([x.fornecedor])} className={`${botao} self-start`}>
                    {c.enviarEmail}
                  </button>
                </div>
              ) : null}
              {painel === "insights" ? (
                <ul className="revela flex list-disc flex-col gap-1 rounded-lg bg-[#f4f1ff] py-3 pl-8 pr-4 text-sm text-fg">
                  {notas.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>

      {sem.length > 0 && !leitura && !e.selecaoEnviada ? (
        <ul className="flex flex-col gap-2">
          {sem.map((id) => (
            <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-line px-4 py-3">
              <p className="flex flex-wrap items-center gap-2 text-sm text-fg">
                {fornecedorDe(e, id)!.nome} <Selo>{e.propostasChegaram ? c.semResposta : c.aguardando}</Selo>
              </p>
              <button type="button" onClick={() => abrirPortal(id)} className={`${botaoLinha} !py-1.5`} aria-label={`${c.portalResponder}: ${fornecedorDe(e, id)!.nome}`}>
                {c.portalResponder}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {cs.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={leitura}
            onClick={() => {
              despachar({ tipo: "gerarMapa" });
              irPara("mapa", !e.mapaGerado);
            }}
            className={e.mapaGerado ? botaoLinha : `${botaoMia} ${destaque(!leitura)}`}
          >
            <Sparkle size={16} weight="fill" aria-hidden="true" />
            {e.mapaGerado ? c.abas.mapa : c.gerarMapa}
          </button>
          <button type="button" disabled={leitura || e.selecaoEnviada || podeNegociar.length === 0} onClick={() => negociar(podeNegociar.map((x) => x.fornecedor))} className={botaoLinha}>
            {c.negociarTodos(podeNegociar.length)}
          </button>
        </div>
      ) : null}
    </>
  );
}

function LinhasDaProposta({ x, e }: { x: Cotacao; e: Estado }) {
  const { t, reais, nomeItem } = useDemo();
  const c = t.cotacoes;
  return (
    <div className="flex flex-col gap-2">
      <div className="esmaece-x overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="bg-bg">
            <tr>
              {[c.colunas.item, c.colunas.qtd, c.colunas.unitario, c.colunas.total].map((n) => (
                <th key={n} scope="col" className={`${rotulo} px-3 py-2`}>
                  {n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {e.rc!.itens.map((l) => {
              const p = x.linhas[l.item];
              return (
                <tr key={l.item} className="border-t border-line">
                  <th scope="row" className="px-3 py-2.5 font-medium text-fg">
                    {nomeItem(l.item)}
                  </th>
                  <td className="px-3 py-2.5 tabular-nums text-fg">{l.qtd}</td>
                  <td className="px-3 py-2.5 tabular-nums text-fg">{p ? reais(p.unitarioCentavos) : c.naoCotou}</td>
                  <td className="px-3 py-2.5 tabular-nums text-fg">{p ? reais(p.totalCentavos) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
        {c.condicoes.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Mapa ---------- */

function baixarCsv(rfq: Rfq, { l: lingua, t, dado, nomeItem, decimal }: Demo) {
  const c = t.cotacoes;
  const k = c.csv;
  /* O Excel em português abre ponto e vírgula; em inglês, vírgula. */
  const sepCol = lingua === "en" ? "," : ";";
  const sep = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const linhas = [[k.item, k.qtd, k.fornecedor, k.unitario, k.total, k.prazo, k.pagamento].join(sepCol)];
  for (const l of rfq.e.rc!.itens)
    for (const x of cotacoes(rfq.e)) {
      const p = x.linhas[l.item];
      if (p) linhas.push([nomeItem(l.item), l.qtd, x.nome, decimal(p.unitarioCentavos), decimal(p.totalCentavos), x.prazoDias, dado(x.pagamento)].map(sep).join(sepCol));
    }
  const url = URL.createObjectURL(new Blob(["﻿" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `${k.arquivo}-${codigoRfq(rfq.numero)}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

function AbaMapa({ rfq, despachar, leitura, nova, irPara }: PropsAba) {
  const demo = useDemo();
  const { t, reais, nomeItem, dado } = demo;
  const c = t.cotacoes;
  const { e } = rfq;
  if (!e.mapaGerado) return <Vazio>{c.mapaVazio}</Vazio>;
  const rc = e.rc!;
  const cs = cotacoes(e);
  const m = melhores(cs, rc);
  const i = insights(e, demo.l);
  const podeNegociar = cs.filter((x) => !e.negociados.includes(x.fornecedor)).map((x) => x.fornecedor);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-fg">{c.mapaTitulo}</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => baixarCsv(rfq, demo)} className={`${botaoLinha} !py-2`}>
            <DownloadSimple size={14} aria-hidden="true" />
            {c.exportar}
          </button>
          <button type="button" disabled={leitura || e.selecaoEnviada || podeNegociar.length === 0} onClick={() => despachar({ tipo: "negociar", fornecedores: podeNegociar })} className={`${botaoLinha} !py-2`}>
            {c.negociarTodos(podeNegociar.length)}
          </button>
          <button type="button" onClick={() => irPara("selecao")} className={`${botao} !py-2`}>
            {c.irSelecao}
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="esmaece-x overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left text-sm" style={{ minWidth: `${220 + cs.length * 170}px` }}>
          <thead className="bg-bg">
            <tr>
              <th scope="col" className={`${rotulo} px-3 py-2.5`}>
                {c.colunas.item}
              </th>
              {cs.map((x) => (
                <th key={x.fornecedor} scope="col" className={`${rotulo} px-3 py-2.5`}>
                  {x.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rc.itens.map((l) => (
              <tr key={l.item} className="border-t border-line align-top">
                <th scope="row" className="px-3 py-3 font-medium text-fg">
                  {nomeItem(l.item)}
                  <span className="block text-xs font-normal text-fg-muted">
                    {c.colunas.qtd} {l.qtd}
                  </span>
                </th>
                {cs.map((x) => {
                  const p = x.linhas[l.item];
                  const melhor = m.porLinha[l.item] === x.fornecedor;
                  return (
                    <td key={x.fornecedor} className={`px-3 py-3 ${melhor ? "bg-[#f3fbf6]" : ""}`} data-celula={`${l.item}:${x.fornecedor}`}>
                      {p ? (
                        <>
                          <NumeroVivo valor={p.unitarioCentavos} texto={reais(p.unitarioCentavos)} className="font-medium text-fg" /> {melhor ? <Selo tom="verde">{c.melhorPreco}</Selo> : null}
                          <span className="block text-xs text-fg-muted">
                            {c.colunas.total}: <NumeroVivo valor={p.totalCentavos} texto={reais(p.totalCentavos)} />
                          </span>
                          <span className="block text-xs text-fg-muted">
                            {c.dias(x.prazoDias)} · {dado(x.pagamento)}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-fg-muted">{c.naoCotou}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="border-t border-line bg-bg">
              <th scope="row" className="px-3 py-3 text-xs font-semibold text-fg">
                {c.totalFornecedor}
              </th>
              {cs.map((x) => (
                <td key={x.fornecedor} className="px-3 py-3 font-semibold text-fg">
                  <NumeroVivo valor={x.totalCentavos} texto={reais(x.totalCentavos)} />
                </td>
              ))}
            </tr>
            <tr className="border-t border-line">
              <th scope="row" className="px-3 py-3 text-xs font-semibold text-fg">
                {c.prazoLinha}
              </th>
              {cs.map((x) => (
                <td key={x.fornecedor} className="px-3 py-3 text-fg">
                  {c.dias(x.prazoDias)} {m.prazo === x.fornecedor ? <Selo tom="azul">{c.melhorPrazo}</Selo> : null}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className={`flex flex-col gap-4 rounded-lg border-l-2 border-accent-text bg-[#f4f1ff] p-4 ${nova ? "revela" : ""}`}>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-fg">
          <Sparkle size={16} weight="fill" className="text-accent-text" aria-hidden="true" />
          {c.insights}
        </h3>
        {(
          [
            [c.insightMelhor, i.melhor],
            [c.insightOutliers, i.outliers],
            [c.insightRiscos, i.riscos],
          ] as [string, string[]][]
        ).map(([titulo, itens]) => (
          <div key={titulo} className="flex flex-col gap-1">
            <h4 className="text-sm font-semibold text-fg">{titulo}</h4>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-fg">
              {itens.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- Seleção ---------- */

function AbaSelecao({ rfq, despachar, leitura, irPara }: PropsAba) {
  const { t, reais, porcento, dado } = useDemo();
  const c = t.cotacoes;
  const { e } = rfq;
  /** O desconto que a pessoa pediu em cada linha (para dizer se o fornecedor aceitou tudo ou só parte). */
  const [pedidos, setPedidos] = useState<Record<string, number>>({});
  if (!e.mapaGerado) return <Vazio>{c.selecaoVazia}</Vazio>;
  const rc = e.rc!;
  const cs = cotacoes(e);
  const total = totalSelecionado(e);
  const economia = economiaCentavos(e);
  const completa = selecaoCompleta(e);
  const ocs = ordensDeCompra(e, rfq.numero);
  const travada = leitura || e.selecaoEnviada;
  const m = melhores(cs, rc);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-fg">{c.selecaoTitulo}</h3>
        <button type="button" disabled={travada} onClick={() => despachar({ tipo: "sugerirSelecao" })} className={`${botaoMia} !py-2 ${destaque(!travada && !completa)}`}>
          <Sparkle size={14} weight="fill" aria-hidden="true" />
          {c.sugerir}
        </button>
      </div>
      {e.selecaoEnviada ? (
        <p role="status" className="rounded-lg border-l-2 border-accent bg-bg px-4 py-2.5 text-sm text-fg">
          {e.ocGerada ? c.aprovada(ocs.map((o) => dado(o.codigo)).join(c.listaE)) : c.emAprovacao(reais(total), dado(alcadaDe(total).aprovador))}
        </p>
      ) : null}
      {rc.itens.map((l) => {
        const item = itemDoCatalogo(l.item)!;
        const escolhido = cs.find((x) => x.fornecedor === e.selecao[l.item] && x.linhas[l.item]);
        const aceito = e.ajustes[l.item];
        const pedido = pedidos[l.item];
        return (
          <fieldset key={l.item} className="flex flex-col gap-3 rounded-xl bg-surface p-4 shadow-cartao" data-linha={l.item}>
            <legend className="sr-only">{dado(item.nome)}</legend>
            <div className="flex flex-wrap items-center justify-between gap-2" aria-hidden="true">
              <p className="text-sm font-semibold text-fg">
                {dado(item.nome)} <span className="font-normal text-fg-muted">· {c.linha(l.qtd, dado(item.unidade))}</span>
              </p>
              <Selo tom={escolhido ? "verde" : "neutro"}>{c.alocado(Boolean(escolhido))}</Selo>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {cs
                .filter((x) => x.linhas[l.item])
                .map((x) => {
                  const marcado = escolhido?.fornecedor === x.fornecedor;
                  const p = x.linhas[l.item]!;
                  return (
                    <li key={x.fornecedor}>
                      <label className={`flex h-full flex-col gap-2 rounded-lg border-2 p-4 text-sm transition-colors ${travada ? "" : "cursor-pointer"} ${marcado ? "border-accent bg-[#f5f7ff]" : `border-line ${travada ? "" : "hover:border-line-strong"}`}`}>
                        <span className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-fg">{x.nome}</span>
                          <input type="radio" name={`vencedor-${rfq.numero}-${l.item}`} checked={marcado} disabled={travada} onChange={() => despachar({ tipo: "selecionar", item: l.item, fornecedor: x.fornecedor })} className="mt-0.5 size-4 shrink-0 accent-[var(--accent)]" />
                        </span>
                        <span className="flex min-h-[22px] flex-wrap gap-1.5">
                          {m.porLinha[l.item] === x.fornecedor ? <Selo tom="verde">{c.menorPreco}</Selo> : null}
                          {m.prazo === x.fornecedor ? <Selo tom="azul">{c.maisRapida}</Selo> : null}
                        </span>
                        <span className="text-lg font-semibold tabular-nums text-fg">
                          {reais(p.unitarioCentavos)} <span className="text-xs font-normal text-fg-muted">{c.porUnidade}</span>
                        </span>
                        <span className="flex flex-col gap-0.5 text-xs text-fg-muted">
                          <span>{c.entregaEm(x.prazoDias)}</span>
                          <span>{c.pagamentoEm(dado(x.pagamento))}</span>
                          <span>
                            {c.totalPara(l.qtd)}: <strong className="font-semibold tabular-nums text-fg">{reais(p.totalCentavos)}</strong>
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
            </ul>
            {escolhido ? (
              <Ajuste
                item={dado(item.nome)}
                qtd={l.qtd}
                precoCentavos={escolhido.linhas[l.item]!.unitarioCentavos}
                aceito={aceito}
                resposta={aceito ? (pedido && pedido > aceito ? c.ajusteParcial(escolhido.nome, porcento(aceito / 100)) : c.ajusteAceito(escolhido.nome, porcento(aceito / 100))) : null}
                travada={travada}
                pedir={(pct) => {
                  setPedidos({ ...pedidos, [l.item]: pct });
                  despachar({ tipo: "ajustar", item: l.item, pct });
                }}
              />
            ) : null}
          </fieldset>
        );
      })}
      {ocs.length > 1 ? <p className="rounded-lg bg-[#f4f1ff] px-4 py-2.5 text-sm text-fg">{c.dividido(ocs.length)}</p> : null}
      <div data-fixo="" className="flex flex-wrap items-end justify-between gap-4 rounded-lg bg-bg p-4 sm:sticky sm:-bottom-5 sm:border sm:border-line sm:shadow-[0_-6px_20px_rgb(19_23_35/0.08)]">
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          <Dado nome={c.totalGeral} valor={<NumeroVivo valor={completa ? total : 0} texto={completa ? reais(total) : "—"} className="text-lg" />} />
          {completa ? (
            <Dado
              nome={economia >= 0 ? c.economia : c.acima}
              valor={
                <NumeroVivo
                  valor={Math.abs(economia)}
                  texto={`${reais(Math.abs(economia))} (${porcento(Math.abs(economia) / estimadoCentavos(rc))})`}
                  className={`text-lg ${economia >= 0 ? "text-[#0b6b3a]" : "text-[#a1201a]"}`}
                />
              }
            />
          ) : null}
        </dl>
        {e.selecaoEnviada ? (
          e.ocGerada ? (
            <button type="button" onClick={() => irPara("oc")} className={botao}>
              {c.abas.oc}
              <ArrowRight size={14} weight="bold" aria-hidden="true" />
            </button>
          ) : null
        ) : (
          <div className="flex flex-col items-end gap-1">
            <button type="button" disabled={leitura || !completa} onClick={() => despachar({ tipo: "concluirSelecao" })} className={`${botaoVerde} ${destaque(!leitura && completa)}`}>
              {c.concluir}
            </button>
            {!completa ? <p className="text-xs text-fg-muted">{c.escolha}</p> : null}
          </div>
        )}
      </div>
    </>
  );
}

/** O pedido de desconto de uma linha já escolhida. */
function Ajuste({ item, qtd, precoCentavos, aceito, resposta, travada, pedir }: { item: string; qtd: number; precoCentavos: number; aceito?: number; resposta: string | null; travada: boolean; pedir: (pct: number) => void }) {
  const { t, reais } = useDemo();
  const c = t.cotacoes;
  const pctDe = (texto: string) => {
    const n = numeroBr(texto);
    return n !== null && n > 0 && n <= AJUSTE_MAX ? n : null;
  };
  const paciente = useErrosPacientes<"pct">((_, valor) => (pctDe(valor) ? null : c.ajusteInvalido));
  const { erros } = paciente;
  return (
    <form
      noValidate
      className="flex flex-wrap items-end gap-3"
      onSubmit={(ev) => {
        ev.preventDefault();
        const pct = String(new FormData(ev.currentTarget).get("pct") ?? "");
        if (!paciente.conferirTudo(ev.currentTarget, { pct })) pedir(pctDe(pct)!);
      }}
    >
      <div className="flex flex-col gap-1">
        <span className={rotulo}>{c.qtd}</span>
        <p className={`${campo} w-20 bg-bg tabular-nums`}>{qtd}</p>
      </div>
      <label className="flex flex-col gap-1">
        <span className={rotulo}>{c.desc}</span>
        <input name="pct" inputMode="decimal" autoComplete="off" defaultValue={aceito ?? ""} disabled={travada} aria-label={`${c.desc} ${item}`} {...paciente.campo("pct")} className={`${campo} w-24 tabular-nums`} />
      </label>
      <div className="flex flex-col gap-1">
        <span className={rotulo}>{c.precoNeg}</span>
        <p className={`${campo} w-36 bg-bg`}>
          <NumeroVivo valor={precoCentavos} texto={reais(precoCentavos)} />
        </p>
      </div>
      <button type="submit" disabled={travada} className={botaoLinha}>
        {c.solicitar}
      </button>
      {erros.pct ? (
        <ErroCampo id={paciente.idDe("pct")} className={`basis-full ${erroTexto}`}>
          {erros.pct}
        </ErroCampo>
      ) : resposta ? (
        <p key={resposta} role="status" className="revela basis-full text-xs text-[#0b6b3a]">
          {resposta}
        </p>
      ) : null}
    </form>
  );
}

/* ---------- Rodada e OC ---------- */

function AbaRodada({ rfq }: PropsAba) {
  const { t, reais } = useDemo();
  const c = t.cotacoes;
  const { e } = rfq;
  const cs = cotacoes(e);
  if (cs.length === 0) return <Vazio>{c.propostasVazio}</Vazio>;
  const antes = cotacoes({ ...e, negociados: [], ajustes: {} });
  const menor = (xs: Cotacao[]) => xs.filter((x) => x.cotadas === e.rc!.itens.length).reduce((m, x) => Math.min(m, x.totalCentavos), Number.POSITIVE_INFINITY);
  const rodadas = [{ n: 1, quantos: antes.length, menor: menor(antes) }, ...(e.negociados.length > 0 ? [{ n: 2, quantos: e.negociados.length, menor: menor(cotacoes({ ...e, ajustes: {} })) }] : [])];
  return (
    <>
      <div>
        <h3 className="text-sm font-semibold text-fg">{c.rodadaTitulo}</h3>
        <p className="text-xs text-fg-muted">{c.rodadaSub}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {rodadas.map((r) => {
          const vigente = r.n === rodadaDe(e);
          return (
            <li key={r.n} className={`flex flex-col gap-2 border ${caixa} ${vigente ? "border-accent" : "border-transparent"}`}>
              <div className="flex gap-2">
                <Selo tom="azul">{c.rodada(r.n)}</Selo>
                <Selo tom={vigente ? "verde" : "neutro"}>{vigente ? c.vigente : c.encerrada}</Selo>
              </div>
              <p className="text-sm font-semibold text-fg">{codigoRfq(rfq.numero)}</p>
              <p className="text-xs text-fg-muted">{c.naRodada(r.quantos)}</p>
              <p className="text-sm text-fg">
                {c.melhorDaRodada} <span className="font-semibold tabular-nums">{Number.isFinite(r.menor) ? reais(r.menor) : "—"}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function AbaOc({ rfq, hoje }: PropsAba) {
  const { t } = useDemo();
  const c = t.cotacoes;
  const { e } = rfq;
  if (!e.ocGerada) return <Vazio>{c.oc.vazia}</Vazio>;
  return (
    <>
      {ordensDeCompra(e, rfq.numero).map((oc) => (
        <OrdemCompra key={oc.codigo} oc={oc} e={e} numero={rfq.numero} hoje={hoje} comprador={rfq.comprador} solicitante={rfq.solicitante} />
      ))}
    </>
  );
}
