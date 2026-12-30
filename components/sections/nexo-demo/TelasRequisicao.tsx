"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Sparkle, X } from "@phosphor-icons/react";
import { BotaoStatus, VER_FEITO_MS } from "@/components/ui/BotaoStatus";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { Desfazer, useDesfazer } from "@/components/ui/desfazer";
import { depoisDoClique, ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { menosMovimento, sumir, useDesliza } from "@/lib/movimento";
import { CATALOGO, CENTROS, FORNECEDORES, RCS_NA_FILA, URGENCIAS } from "@/lib/nexo-demo/dados";
import type { nexoDemo } from "@/lib/nexo-demo/textos";
import {
  LINHAS_MAX,
  QTD_MAX,
  TIPOS,
  alcadaDe,
  buscarCatalogo,
  classificar,
  codigoRfq,
  cotacoes,
  economiaCentavos,
  estimadoCentavos,
  estimadoDoForm,
  faltasDoForm,
  isoEm,
  itemDoCatalogo,
  ordensDeCompra,
  riscosDaRc,
  semAcento,
  totalSelecionado,
  type Estado,
  type Formulario,
  type LinhaForm,
  type Requisicao,
} from "@/lib/nexo-demo/regras";
import type { Lingua } from "@/lib/i18n";
import { numeroEm } from "@/lib/nexo-demo/lingua";
import { FilmeAprovacao } from "./FilmeAprovacao";
import { Dado, Janela, Lista, Selo, TOM_URGENCIA, TituloTela, Vazio, botao, botaoLinha, botaoMia, botaoVerde, campo, cartao, destaque, erroTexto, linque, rotulo, secao, type PropsTela, type Tom } from "./pecas";
import { useDemo, type Demo } from "./useDemo";

/**
 * Telas do lado da requisição no Nexo Demo (2026-11-27): a abertura da RC
 * (texto livre, vários itens, rascunho e a devolução pela MIA), as listas do
 * solicitante e do comprador e as aprovações. Rótulos do produto; dados
 * fictícios de lib/nexo-demo/dados.ts.
 */

const VAZIO: Formulario = { linhas: [{ texto: "", qtd: 1 }], urgencia: "", necessarioAte: "", centro: "", justificativa: "" };

function statusDaRc(e: Estado, s: Demo["t"]["minhas"]["status"]): { texto: string; tom: Tom } {
  if (e.ocGerada) return { texto: s.aprovado, tom: "verde" };
  if (e.selecaoEnviada) return { texto: s.selecao, tom: "ambar" };
  if (e.rcAprovada) return { texto: s.cotacao, tom: "azul" };
  return e.analiseVista ? { texto: s.aguardando, tom: "ambar" } : { texto: s.analise, tom: "azul" };
}

function ItensDaRc({ rc }: { rc: Pick<Requisicao, "itens"> }) {
  const { dado, nomeItem } = useDemo();
  return (
    <ul className="flex flex-col gap-0.5 text-sm text-fg">
      {rc.itens.map((l) => (
        <li key={l.item}>{`${l.qtd} ${dado(itemDoCatalogo(l.item)!.unidade)} · ${nomeItem(l.item)}`}</li>
      ))}
    </ul>
  );
}

/* ---------- Abrir RC ---------- */

export type Prefill = LinhaForm[] | Formulario | "padrao" | null;

function formDoPrefill(prefill: Prefill, hoje: Date, padrao: Demo["t"]["preenchimentoMia"]): Formulario {
  if (prefill === "padrao") {
    const p = padrao;
    return { linhas: p.linhas.map((l) => ({ ...l })), urgencia: p.urgencia, centro: p.centro, necessarioAte: isoEm(hoje, p.diasAteNecessario), justificativa: p.justificativa };
  }
  if (prefill && !Array.isArray(prefill)) return { ...prefill, linhas: prefill.linhas.length > 0 ? prefill.linhas : VAZIO.linhas };
  return prefill ? { ...VAZIO, linhas: prefill } : VAZIO;
}

/** A linha na tela: chave própria (com o índice, apagar a primeira reaproveitaria a segunda) e a quantidade do jeito que a pessoa escreveu. */
type LinhaTela = { id: number; texto: string; qtd: string };
type FormTela = Omit<Formulario, "linhas"> & { linhas: LinhaTela[] };
let ultimaChave = 0;
const linhaNova = (l: LinhaForm): LinhaTela => ({ id: ++ultimaChave, texto: l.texto, qtd: Number.isNaN(l.qtd) ? "" : String(l.qtd) });
const naTela = (f: Formulario): FormTela => ({ ...f, linhas: f.linhas.map(linhaNova) });
function qtdDe(texto: string, l: Lingua): number {
  const n = numeroEm(l, texto);
  return n !== null && Number.isInteger(n) ? n : Number.NaN;
}
const semChave = (f: FormTela, lingua: Lingua): Formulario => ({ ...f, linhas: f.linhas.map((l) => ({ texto: l.texto, qtd: qtdDe(l.qtd, lingua) })) });

/** As escolhas em pílula: o destaque desliza até a escolhida. */
const pilulas = "desliza flex flex-wrap gap-2 [--destaque-recuo:-1px] [--destaque-sombra:inset_0_0_0_1px_var(--accent)] [--destaque:#e8ecff]";
const pilula = (marcada: boolean) =>
  `cursor-pointer border px-3.5 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent-text ${marcada ? "border-transparent font-medium text-accent" : "border-line bg-surface text-fg hover:border-line-strong"}`;

export function TelaAbrirRc({ e, despachar, ir, hoje, prefill, consumirPrefill }: PropsTela & { prefill: Prefill; consumirPrefill: () => void }) {
  const { t, codigoRc, reais, dataCurta, l: lingua, dado, centroCurto } = useDemo();
  const r = t.rc;
  const [form, setForm] = useState<FormTela>(() => naTela(formDoPrefill(prefill, hoje, t.preenchimentoMia)));
  /** Quantas vezes a MIA preencheu o pedido padrão: 0 = nenhuma. Cada vez refaz o clarão dos campos e o aviso. */
  const [vezMia, setVezMia] = useState(prefill === "padrao" ? 1 : 0);
  const [tipo, setTipo] = useState<string | null>(null);
  const [ativa, setAtiva] = useState<number | null>(null);
  /** O que acabou de ser apagado ou trocado volta com um clique, no lugar em que aconteceu. */
  const volta = useDesfazer();
  const [onde, setOnde] = useState<"itens" | "form" | "rascunho" | "mia">("form");
  const [salvo, setSalvo] = useState(false);
  const paciente = useErrosPacientes<string>((nome, valor) =>
    nome === "data" ? valor !== "" && valor < isoEm(hoje, 0) && r.erros.data : nome.startsWith("qtd") ? !(qtdDe(valor, lingua) >= 1 && qtdDe(valor, lingua) <= QTD_MAX) && r.erros.qtd(QTD_MAX) : valor.trim().length < 2 && r.erros.item,
  );
  const tipos = useDesliza<HTMLDivElement>(tipo);
  const urgencias = useDesliza<HTMLDivElement>(form.urgencia);
  /* Quem chega com o formulário preenchido pela MIA vê o formulário, mesmo
     com uma devolução anterior guardada (antes a MIA dizia "preenchi" e a
     tela mostrava a devolução). */
  const [corrigindo, setCorrigindo] = useState(prefill !== null);
  const abrirBotao = useRef<HTMLButtonElement>(null);
  /* O preenchimento precisa ser VISTO (2026-11-27, relato do Rodrigo: "o
     botão preencher com a MIA não está funcionando"): no celular o resumo e o
     Abrir chamado ficam longe do botão, e com o formulário já preenchido o
     clique não mudava nada na tela. Agora os campos piscam e a tela vai até o
     botão seguinte. */
  const mostrarAbrir = () =>
    window.requestAnimationFrame(() => {
      const b = abrirBotao.current;
      if (!b) return;
      const { top, bottom } = b.getBoundingClientRect();
      if (top < 120 || bottom > window.innerHeight - 24) b.scrollIntoView({ block: "center", behavior: menosMovimento() ? "auto" : "smooth" });
      b.focus({ preventScroll: true });
    });
  useEffect(() => {
    if (prefill === "padrao") mostrarAbrir();
    consumirPrefill();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao montar: o pedido da MIA vale uma vez.
  }, []);
  useEffect(() => {
    if (!salvo) return;
    const fim = window.setTimeout(() => setSalvo(false), VER_FEITO_MS * 2);
    return () => window.clearTimeout(fim);
  }, [salvo]);

  if (e.rc) {
    return (
      <>
        <TituloTela titulo={r.titulo} />
        <div className={`${cartao} flex flex-col items-start gap-3`}>
          <p role="status" className="text-sm text-fg">
            {r.aberta(codigoRc())}
          </p>
          <ItensDaRc rc={e.rc} />
          <p className="text-sm text-fg-muted">{r.jaAberta}</p>
          <button type="button" onClick={() => ir("minhas")} className={botaoLinha}>
            {t.minhas.titulo}
          </button>
        </div>
      </>
    );
  }

  if (e.devolvida && !corrigindo) {
    const d = r.devolvida;
    return (
      <>
        <TituloTela titulo={r.titulo} />
        <section className={`${cartao} flex flex-col gap-5`} aria-label={d.titulo}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={secao}>{t.requisicoes.relatorio}</p>
              <h2 className="text-lg font-semibold text-fg">{d.titulo}</h2>
              <p className="text-xs text-fg-muted">{t.requisicoes.classificacao}</p>
            </div>
            <Selo tom="vermelho">{d.selo}</Selo>
          </div>
          <div className="rounded-lg border-l-2 border-[#d92d20] bg-[#fde4e1] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a1201a]">{d.motivoRotulo}</p>
            <p className="mt-1 text-sm leading-relaxed text-fg">{e.devolvida.motivo === "vaga" ? d.vaga(e.devolvida.descricao) : d.fora(e.devolvida.descricao)}</p>
          </div>
          <Lista titulo={d.pendenciasRotulo} itens={d.pendencias} />
          <Lista titulo={d.sugestao} itens={CATALOGO.map((i) => dado(i.nome))} />
          <button
            type="button"
            onClick={() => {
              if (e.rascunho) setForm(naTela(e.rascunho));
              setCorrigindo(true);
            }}
            className={`${botao} self-start`}
          >
            {d.corrigir}
          </button>
        </section>
      </>
    );
  }

  const dados = semChave(form, lingua);
  const faltas = faltasDoForm(dados, isoEm(hoje, 0));
  const emBranco = form.linhas.every((l) => l.texto.trim() === "") && !form.urgencia && !form.necessarioAte && !form.centro;
  const clarao = vezMia > 0 ? "nexo-demo-preenchido" : "";
  const total = estimadoDoForm(dados.linhas, lingua);
  const linha = (id: number, parte: Partial<LinhaTela>) => setForm({ ...form, linhas: form.linhas.map((l) => (l.id === id ? { ...l, ...parte } : l)) });
  /** Troca o formulário inteiro e, se havia algo escrito, guarda a volta. */
  const trocar = (novo: FormTela, vez: number, lugar: typeof onde, texto: string) => {
    if (emBranco) volta.retirar();
    else {
      volta.oferecer(texto, () => {
        setForm(form);
        setVezMia(vezMia);
      });
      setOnde(lugar);
    }
    paciente.limpar();
    setForm(novo);
    setVezMia(vez);
  };
  const remover = async (caixa: HTMLElement | null, i: number) => {
    const tirada = form.linhas[i];
    await sumir(caixa);
    setForm((f) => (f.linhas.length > 1 ? { ...f, linhas: f.linhas.filter((l) => l.id !== tirada.id) } : f));
    setOnde("itens");
    volta.oferecer(r.removido(i + 1), () => setForm((f) => ({ ...f, linhas: [...f.linhas.slice(0, i), tirada, ...f.linhas.slice(i)] })), true);
  };
  const desfazer = (lugar: typeof onde) => (onde === lugar ? <Desfazer oferta={volta.oferta} retirar={volta.retirar} /> : null);
  const enviar = () => {
    if (faltas.length > 0) return;
    const valida = form.linhas.every((x) => "item" in classificar(x.texto, lingua));
    despachar({ tipo: "abrirRc", form: dados, lingua });
    /* Válida, a moldura leva à aprovação do gestor (Aplicativo, `despachar`). */
    if (!valida) {
      setCorrigindo(false);
      window.scrollTo(0, 0);
    }
  };
  return (
    <>
      <TituloTela
        titulo={r.titulo}
        sub={r.sub}
        lado={
          <button
            type="button"
            onClick={() => {
              trocar(naTela(formDoPrefill("padrao", hoje, t.preenchimentoMia)), vezMia + 1, "mia", r.trocadoExemplo);
              mostrarAbrir();
            }}
            className={`${botaoMia} ${destaque(emBranco)}`}
          >
            <Sparkle size={16} weight="fill" aria-hidden="true" />
            {r.preencherMia}
          </button>
        }
      />
      {vezMia > 0 ? (
        <p key={vezMia} role="status" className="nexo-demo-chega flex items-start gap-2 rounded-lg border border-[#5b21e6]/25 bg-[#f4f1ff] px-4 py-3 text-sm text-fg">
          <Sparkle size={16} weight="fill" className="mt-0.5 shrink-0 text-accent-text" aria-hidden="true" />
          {t.mia.r.abrirPadrao}
        </p>
      ) : null}
      {desfazer("mia")}
      {e.rascunho && !corrigindo ? (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-surface px-4 py-3 text-sm text-fg shadow-cartao">
          <strong className="font-semibold">{r.rascunhos}</strong>
          <span className="text-fg-muted">{e.rascunho.linhas.map((l) => l.texto || r.semDescricao).join(" · ")}</span>
          <button type="button" onClick={() => trocar(naTela(e.rascunho!), 0, "rascunho", r.trocadoRascunho)} className={linque}>
            {r.retomar}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              const antigo = e.rascunho!;
              despachar({ tipo: "descartarRascunho" });
              setOnde("rascunho");
              volta.oferecer(r.descartado, () => despachar({ tipo: "salvarRascunho", form: antigo }), true);
            }}
            className="text-sm font-medium text-[#a1201a] hover:underline"
          >
            {r.descartar}
          </button>
        </p>
      ) : null}
      {desfazer("rascunho")}
      <form
        className="grid gap-5 lg:grid-cols-[1fr_300px]"
        onSubmit={(ev) => {
          ev.preventDefault();
          enviar();
        }}
      >
        <div className="flex flex-col gap-4">
          <fieldset className={`${cartao} flex flex-col gap-3`}>
            <legend className="sr-only">{r.passo1}</legend>
            <p className="flex items-center gap-2 text-sm font-semibold text-fg" aria-hidden="true">
              <Numero n={1} /> {r.passo1}
            </p>
            <div ref={tipos} className={pilulas}>
              {[null, ...TIPOS].map((tp) => (
                <label key={tp ?? "todos"} data-aba="" data-ativa={tipo === tp ? "" : undefined} className={`rounded-full ${pilula(tipo === tp)}`}>
                  <input type="radio" name="tipo" checked={tipo === tp} onChange={() => setTipo(tp)} className="sr-only" />
                  <span>{tp ? dado(tp) : r.tipoTodos}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-fg-muted">{r.tipoAjuda}</p>
          </fieldset>

          <div key={`itens-${vezMia}`} className={`${cartao} ${clarao} flex flex-col gap-4`}>
            <p className="flex items-center gap-2 text-sm font-semibold text-fg">
              <Numero n={2} /> {r.passo2}
            </p>
            {form.linhas.map((l, i) => {
              const c = classificar(l.texto, lingua);
              const item = "item" in c ? itemDoCatalogo(c.item)! : null;
              const exato = item && semAcento(dado(item.nome)) === semAcento(l.texto);
              const sugestoes = ativa === l.id && !exato ? buscarCatalogo(l.texto, tipo, lingua).slice(0, 5) : [];
              const qtd = qtdDe(l.qtd, lingua);
              const valor = item && qtd > 0 ? item.referenciaCentavos * qtd : 0;
              return (
                <div key={l.id} data-item="" className="em-ordem flex flex-col gap-2 rounded-lg bg-bg p-3">
                  <div className="grid grid-cols-[1fr_auto] gap-3 sm:grid-cols-[1fr_84px_70px_130px_auto]">
                    <label className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                      <span className={rotulo}>
                        {r.item} <span className="sr-only">{i + 1}</span>
                      </span>
                      <input value={l.texto} onChange={(ev) => linha(l.id, { texto: ev.target.value })} onFocus={() => setAtiva(l.id)} placeholder={r.itemPlaceholder} maxLength={120} autoComplete="off" {...paciente.campo(`texto-${l.id}`)} className={campo} />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className={rotulo}>
                        {r.qtd} <span className="sr-only">{i + 1}</span>
                      </span>
                      <input
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={12}
                        value={l.qtd}
                        onChange={(ev) => linha(l.id, { qtd: ev.target.value })}
                        {...paciente.campo(`qtd-${l.id}`)}
                        // A quantidade já nasce com 1: sair do campo vazio também é erro.
                        onBlur={({ target }) => depoisDoClique(() => paciente.marcar(`qtd-${l.id}`, !(qtdDe(target.value, lingua) >= 1 && qtdDe(target.value, lingua) <= QTD_MAX) && r.erros.qtd(QTD_MAX)))}
                        className={`${campo} tabular-nums`}
                      />
                    </label>
                    <div className="flex flex-col gap-1 max-sm:hidden">
                      <span className={rotulo}>{r.unidade}</span>
                      <p className={`${campo} bg-transparent`}>{dado(item?.unidade ?? "UN")}</p>
                    </div>
                    <div className="flex flex-col gap-1 max-sm:hidden">
                      <span className={rotulo}>{r.valor}</span>
                      <p className={`${campo} bg-transparent`}>
                        <NumeroVivo valor={valor} texto={reais(valor)} />
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={form.linhas.length === 1}
                      onClick={(ev) => void remover(ev.currentTarget.closest<HTMLElement>("[data-item]"), i)}
                      className="mt-5 self-start rounded-lg p-2.5 text-fg-muted hover:bg-surface disabled:opacity-30"
                      aria-label={r.remover(i + 1)}
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  </div>
                  {["texto", "qtd"].map((c) => (
                    <ErroCampo key={c} id={paciente.idDe(`${c}-${l.id}`)} className={erroTexto}>
                      {paciente.erros[`${c}-${l.id}`]}
                    </ErroCampo>
                  ))}
                  {sugestoes.length > 0 ? (
                    <div className="flex flex-col gap-1.5">
                      <p className={rotulo}>{r.sugestoes}</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {sugestoes.map((s) => (
                          <li key={s.id}>
                            <button type="button" onClick={() => linha(l.id, { texto: dado(s.nome) })} className="rounded-full border border-line bg-surface px-3 py-1 text-xs text-fg hover:border-accent">
                              {dado(s.nome)}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {item ? (
                    <p className="flex items-center gap-1.5 text-xs text-[#0b6b3a]">
                      <Sparkle size={12} weight="fill" aria-hidden="true" />
                      {r.reconhecido(dado(item.categoria), dado(item.tipo))}
                    </p>
                  ) : l.texto.trim().length >= 2 ? (
                    <p className="text-xs text-[#8a5200]">{r.naoReconhecido}</p>
                  ) : null}
                </div>
              );
            })}
            {desfazer("itens")}
            <button
              type="button"
              disabled={form.linhas.length >= LINHAS_MAX}
              onClick={() => {
                if (onde === "itens") volta.retirar();
                setForm({ ...form, linhas: [...form.linhas, linhaNova({ texto: "", qtd: 1 })] });
              }}
              className={`${linque} self-start disabled:opacity-40`}
            >
              {r.adicionar}
            </button>
          </div>

          <div key={`entrega-${vezMia}`} className={`${cartao} ${clarao} flex flex-col gap-4`}>
            <p className="flex items-center gap-2 text-sm font-semibold text-fg">
              <Numero n={3} /> {r.passo3}
            </p>
            <fieldset className="flex flex-col gap-2">
              <legend className={rotulo}>{r.urgencia}</legend>
              <div ref={urgencias} className={`mt-2 ${pilulas}`}>
                {URGENCIAS.map((u) => (
                  <label key={u} data-aba="" data-ativa={form.urgencia === u ? "" : undefined} className={`rounded-lg ${pilula(form.urgencia === u)}`}>
                    <input type="radio" name="urgencia" value={u} checked={form.urgencia === u} onChange={() => setForm({ ...form, urgencia: u })} className="sr-only" />
                    <span>{dado(u)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid items-start gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label className="flex flex-col gap-1">
                  <span className={rotulo}>{r.necessarioAte}</span>
                  <input type="date" min={isoEm(hoje, 1)} value={form.necessarioAte} onChange={(ev) => setForm({ ...form, necessarioAte: ev.target.value })} {...paciente.campo("data")} className={campo} />
                </label>
                <ErroCampo id={paciente.idDe("data")} className={erroTexto}>
                  {paciente.erros.data}
                </ErroCampo>
              </div>
              <label className="flex flex-col gap-1">
                <span className={rotulo}>{r.centro}</span>
                <select value={form.centro} onChange={(ev) => setForm({ ...form, centro: ev.target.value })} className={campo}>
                  <option value="" disabled>
                    {r.centroEscolha}
                  </option>
                  {CENTROS.map((c) => (
                    <option key={c} value={c}>
                      {dado(c)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <details className={cartao} open={form.justificativa !== "" ? true : undefined}>
            <summary className="cursor-pointer text-sm font-semibold text-fg">
              {r.mais} <span className="font-normal text-fg-muted">{r.opcional}</span>
            </summary>
            <label className="mt-4 flex flex-col gap-1">
              <span className={rotulo}>{r.justificativa}</span>
              <textarea value={form.justificativa} onChange={(ev) => setForm({ ...form, justificativa: ev.target.value })} placeholder={r.justificativaPlaceholder} rows={3} maxLength={400} className={campo} />
            </label>
          </details>
        </div>

        <aside className={`${cartao} flex flex-col gap-3 self-start lg:sticky lg:top-20`} aria-label={r.resumo}>
          <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
            <h2 className="text-sm font-semibold text-fg">{r.resumo}</h2>
            <NumeroVivo valor={total} texto={reais(total)} className="text-base font-semibold text-accent" />
          </div>
          <dl className="flex flex-col gap-2 text-sm">
            {dados.linhas.map((l, i) => (
              <LinhaResumo key={form.linhas[i].id} nome={r.itemN(i + 1)} valor={l.texto.trim() ? `${Number.isNaN(l.qtd) ? 0 : l.qtd} × ${l.texto.trim()}` : r.semDescricao} />
            ))}
            <LinhaResumo nome={r.urgencia} valor={dado(form.urgencia) || "—"} />
            <LinhaResumo nome={r.necessarioAte} valor={form.necessarioAte ? dataCurta(form.necessarioAte) : "—"} />
            <LinhaResumo nome={r.centro} valor={centroCurto(form.centro) || "—"} />
          </dl>
          {faltas.length > 0 ? (
            <div className="flex flex-col gap-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8a5200]">{r.faltaPreencher(faltas.length)}</p>
              {/* O que falta é só uma lista. Vermelho fica para o que está errado, e a data só conta como passada depois que a pessoa sai do campo (digitar o ano passa por 0002). */}
              <ul className="flex flex-col gap-0.5 text-xs text-fg-muted">
                {faltas.map((f) => (
                  <li key={f} className={f === "dataPassada" && paciente.erros.data ? "text-[#a1201a]" : ""}>
                    {r.faltas[f === "dataPassada" && !paciente.erros.data ? "data" : f]}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="flex items-center gap-3 pt-1">
            <button ref={abrirBotao} type="submit" disabled={faltas.length > 0} className={`${botao} flex-1 ${destaque(faltas.length === 0)}`}>
              {r.abrir}
            </button>
            <button type="button" onClick={() => trocar(naTela(VAZIO), 0, "form", r.apagado)} className={linque}>
              {r.limpar}
            </button>
          </div>
          {desfazer("form")}
          <BotaoStatus
            type="button"
            estado={salvo ? "feito" : "parado"}
            textos={{ parado: r.salvarRascunho, enviando: r.salvarRascunho, feito: r.rascunhoSalvo }}
            onClick={() => {
              despachar({ tipo: "salvarRascunho", form: dados });
              setSalvo(true);
            }}
            className={`${botaoLinha} !py-2 disabled:!opacity-100`}
          />
        </aside>
      </form>
    </>
  );
}

const Numero = ({ n }: { n: number }) => <span className="flex size-5 items-center justify-center rounded-full bg-accent-text text-[11px] font-semibold text-white">{n}</span>;

const LinhaResumo = ({ nome, valor }: { nome: string; valor: string }) => (
  <div className="flex items-baseline justify-between gap-3">
    <dt className="shrink-0 text-fg-muted">{nome}</dt>
    <dd className="text-right font-medium text-fg">{valor}</dd>
  </div>
);

/* ---------- Minhas requisições ---------- */

function Cadeia({ e }: { e: Estado }) {
  const { t, dado } = useDemo();
  const c = t.minhas.cadeiaPassos;
  const total = e.selecaoEnviada ? totalSelecionado(e) : e.rc ? estimadoCentavos(e.rc) : 0;
  const passos = [
    { nome: c.gestor, feito: e.rcAprovada, vez: !e.rcAprovada },
    { nome: c.alcada(dado(alcadaDe(total).aprovador)), feito: e.ocGerada, vez: e.selecaoEnviada && !e.ocGerada },
  ];
  return (
    <ol className="flex flex-col gap-2">
      {passos.map((p) => (
        <li key={p.nome} className="flex items-center justify-between gap-3 rounded-lg border-l-2 border-accent bg-bg px-3 py-2 text-sm">
          <span className="text-fg">{p.nome}</span>
          <Selo tom={p.feito ? "verde" : p.vez ? "ambar" : "neutro"}>{p.feito ? c.aprovado : p.vez ? c.pendente : c.naFila}</Selo>
        </li>
      ))}
    </ol>
  );
}

export function TelaMinhas({ e, ir }: PropsTela) {
  const { t, codigoRc, reais, centroCurto } = useDemo();
  const m = t.minhas;
  return (
    <>
      <TituloTela titulo={m.titulo} />
      {e.rc ? (
        <article className={`${cartao} flex flex-col gap-3`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-fg">{codigoRc()}</h2>
            <Selo tom={statusDaRc(e, m.status).tom}>{statusDaRc(e, m.status).texto}</Selo>
          </div>
          <p className="text-xs text-fg-muted">
            {m.abertaEm} · {t.rc.centro} {centroCurto(e.rc.centro)} · {reais(estimadoCentavos(e.rc))}
          </p>
          <ItensDaRc rc={e.rc} />
          {e.rc.justificativa ? <p className="text-sm text-fg-muted">{e.rc.justificativa}</p> : null}
          <div className="flex flex-col gap-2">
            <h3 className={rotulo}>{m.cadeia}</h3>
            <Cadeia e={e} />
          </div>
        </article>
      ) : (
        <div className={`${cartao} flex flex-col items-center gap-3`}>
          {e.devolvida ? (
            <p className="flex flex-wrap items-center justify-center gap-2 text-sm text-fg">
              <Selo tom="vermelho">{m.status.devolvida}</Selo>
              {e.devolvida.descricao}
            </p>
          ) : (
            <Vazio>{m.vazio}</Vazio>
          )}
          <button type="button" onClick={() => ir("abrir")} className={botao}>
            {m.abrir}
          </button>
        </div>
      )}
    </>
  );
}

/* ---------- Requisições (fila do comprador) ---------- */

type NaFila = { numero: string; itens: readonly { item: string; qtd: number }[] | null; descricao?: string; urgencia: string; centro: string; solicitante: string; status: keyof typeof nexoDemo.requisicoes.status; sua: boolean };

function fila(e: Estado, nome: string): NaFila[] {
  const outras: NaFila[] = RCS_NA_FILA.map((r) => ({
    numero: r.numero,
    itens: "itens" in r ? r.itens : null,
    descricao: "descricao" in r ? r.descricao : undefined,
    urgencia: r.urgencia,
    centro: r.centro,
    solicitante: r.solicitante,
    status: r.situacao,
    sua: false,
  }));
  if (!e.rc) return outras;
  const status: NaFila["status"] = e.rcAprovada ? "cotacao" : e.analiseVista ? "aguardando" : "analise";
  return [{ numero: "", itens: e.rc.itens, urgencia: e.rc.urgencia, centro: e.rc.centro, solicitante: nome, status, sua: true }, ...outras];
}

const TOM_STATUS: Record<string, Tom> = { analise: "azul", aguardando: "ambar", cotacao: "verde", devolvida: "vermelho" };

export function TelaRequisicoes({ e, despachar, nome, hoje }: PropsTela) {
  const { t, codigoRc, reais, nomeItem, dado, centroCurto } = useDemo();
  const q = t.requisicoes;
  const [busca, setBusca] = useState("");
  const [urgencia, setUrgencia] = useState("");
  const [status, setStatus] = useState("");
  const [aberta, setAberta] = useState<NaFila | null>(null);
  const todas = fila(e, nome);
  const n = semAcento(busca);
  const texto = (r: NaFila) => semAcento([r.descricao ? dado(r.descricao) : r.itens!.map((l) => nomeItem(l.item)).join(" "), r.solicitante, dado(r.centro), codigoRc(r.numero || undefined)].join(" "));
  const visiveis = todas.filter((r) => (!urgencia || r.urgencia === urgencia) && (!status || r.status === status) && (n === "" || texto(r).includes(n)));
  return (
    <>
      <TituloTela titulo={q.titulo} sub={q.contagem(visiveis.length)} />
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
        <input value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder={q.buscar} aria-label={q.buscar} className={campo} />
        <select value={urgencia} onChange={(ev) => setUrgencia(ev.target.value)} aria-label={q.todasUrgencias} className={campo}>
          <option value="">{q.todasUrgencias}</option>
          {URGENCIAS.map((u) => (
            <option key={u} value={u}>
              {dado(u)}
            </option>
          ))}
        </select>
        <select value={status} onChange={(ev) => setStatus(ev.target.value)} aria-label={q.todosStatus} className={campo}>
          <option value="">{q.todosStatus}</option>
          {Object.entries(q.status).map(([id, rot]) => (
            <option key={id} value={id}>
              {rot}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setBusca("");
            setUrgencia("");
            setStatus("");
          }}
          className={botaoLinha}
        >
          {q.limpar}
        </button>
      </div>
      {visiveis.length === 0 ? (
        <div className={cartao}>
          <Vazio>{q.vazio}</Vazio>
        </div>
      ) : (
        <ul className="filhos-em-ordem grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((r) => {
            const codigo = codigoRc(r.numero || undefined);
            return (
              <li key={codigo} data-cartao="" className={`${cartao} flex flex-col gap-2.5 ${r.sua ? "!border-accent" : ""}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-fg-muted">{codigo}</span>
                  <Selo tom={TOM_STATUS[r.status]}>{q.status[r.status]}</Selo>
                  {r.sua ? <Selo tom="violeta">{q.sua}</Selo> : null}
                </div>
                <h2 className="text-sm font-semibold text-fg">{r.descricao ? dado(r.descricao) : nomeItem(r.itens![0].item)}</h2>
                {r.itens && r.itens.length > 1 ? <p className="text-xs text-fg-muted">{t.cotacoes.maisItens(r.itens.length - 1)}</p> : null}
                <p className="flex flex-wrap items-center gap-2 text-sm text-fg">
                  {r.itens ? <span className="font-semibold tabular-nums">{reais(estimadoCentavos({ itens: [...r.itens] } as Requisicao))}</span> : null}
                  <Selo tom={TOM_URGENCIA[r.urgencia]}>{dado(r.urgencia)}</Selo>
                </p>
                <p className="text-xs text-fg-muted">
                  {r.solicitante} · {centroCurto(r.centro)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAberta(r);
                    if (r.sua) despachar({ tipo: "verAnalise" });
                  }}
                  className={`${botao} mt-auto self-end ${destaque(Boolean(r.sua) && !e.analiseVista)}`}
                  aria-label={`${q.verAnalise}: ${codigo}`}
                >
                  {q.verAnalise}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {aberta ? <Relatorio r={aberta} e={e} hoje={hoje} fechar={() => setAberta(null)} /> : null}
    </>
  );
}

/** O relatório de classificação da MIA, na janela que abre sobre a fila. */
function Relatorio({ r, e, hoje, fechar }: { r: NaFila; e: Estado; hoje: Date; fechar: () => void }) {
  const { t, codigoRc, reais, dado, l } = useDemo();
  const q = t.requisicoes;
  const codigo = codigoRc(r.numero || undefined);
  if (!r.itens) {
    return (
      <Janela titulo={codigo} sobre={q.relatorio} selos={<Selo tom="vermelho">{t.rc.devolvida.selo}</Selo>} fechar={fechar} larga={false}>
        <p className="text-xs text-fg-muted">{q.classificacao}</p>
        <div className="rounded-lg border-l-2 border-[#d92d20] bg-[#fde4e1] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a1201a]">{t.rc.devolvida.motivoRotulo}</p>
          <p className="mt-1 text-sm leading-relaxed text-fg">{t.rc.devolvida.vaga(dado(r.descricao ?? ""))}</p>
        </div>
        <Lista titulo={q.sugeridos} itens={[q.semSugeridos]} />
        <Lista titulo={q.riscos} itens={q.riscosDevolvida} alerta />
        <Lista titulo={t.rc.devolvida.pendenciasRotulo} itens={t.rc.devolvida.pendencias} />
        <div className="flex flex-col gap-2">
          <h3 className={secao}>{q.resumo}</h3>
          <p className="text-sm leading-relaxed text-fg">{q.resumoDevolvida}</p>
        </div>
      </Janela>
    );
  }
  const rc: Requisicao = r.sua && e.rc ? e.rc : { itens: [...r.itens], urgencia: r.urgencia, centro: r.centro, necessarioAte: isoEm(hoje, 14), justificativa: "" };
  const sugeridos = FORNECEDORES.filter((f) => rc.itens.some((l) => itemDoCatalogo(l.item)!.fornecedores[f.id])).map((f) => f.nome);
  const categorias = [...new Set(rc.itens.map((l) => itemDoCatalogo(l.item)!.categoria))];
  const aprovada = r.sua ? e.rcAprovada : false;
  return (
    <Janela titulo={codigo} sobre={q.relatorio} selos={<Selo tom="verde">{q.valida}</Selo>} fechar={fechar} larga={false}>
      <p className="text-xs text-fg-muted">{q.classificacao}</p>
      <ItensDaRc rc={rc} />
      <dl className="grid gap-4 border-y border-line py-4 sm:grid-cols-2">
        <Dado nome={q.categoria} valor={categorias.map(dado).join(" · ")} />
        <Dado nome={q.urgenciaAvaliada} valor={<Selo tom={TOM_URGENCIA[rc.urgencia]}>{dado(rc.urgencia)}</Selo>} />
      </dl>
      <Lista titulo={q.sugeridos} itens={sugeridos} />
      <Lista titulo={q.riscos} itens={riscosDaRc(rc, hoje, l)} alerta />
      <Lista titulo={q.pendencias} itens={q.pendenciasItens} />
      <div className="flex flex-col gap-2">
        <h3 className={secao}>{q.resumo}</h3>
        <p className="text-sm leading-relaxed text-fg">{q.resumoTexto(rc.itens.length, reais(estimadoCentavos(rc)), sugeridos.length)}</p>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className={secao}>{q.cadeia}</h3>
        <ol className="flex flex-col gap-2">
          <li className="flex items-center justify-between gap-3 rounded-lg border-l-2 border-accent bg-bg px-3 py-2 text-sm">
            <span className="text-fg">{t.minhas.cadeiaPassos.gestor}</span>
            <Selo tom={aprovada ? "verde" : "ambar"}>{aprovada ? t.minhas.cadeiaPassos.aprovado : t.minhas.cadeiaPassos.pendente}</Selo>
          </li>
          <li className="flex items-center justify-between gap-3 rounded-lg border-l-2 border-accent bg-bg px-3 py-2 text-sm">
            <span className="text-fg">{t.minhas.cadeiaPassos.alcada(dado(alcadaDe(estimadoCentavos(rc)).aprovador))}</span>
            <Selo>{t.minhas.cadeiaPassos.naFila}</Selo>
          </li>
        </ol>
      </div>
    </Janela>
  );
}

/* ---------- Minhas aprovações ---------- */

export function TelaAprovacoes({
  e,
  despachar,
  ir,
  abrirRfq,
  nome,
  hoje,
  filmeRc = false,
  consumirFilmeRc = () => {},
}: PropsTela & { abrirRfq: () => void; filmeRc?: boolean; consumirFilmeRc?: () => void }) {
  const { t, reais, porcento, codigoRc, dataCurta, dado } = useDemo();
  const a = t.aprovacoes;
  const [aviso, setAviso] = useState(false);
  /** A animação da aprovação que a pessoa acabou de dar (ou pediu para rever). `fim`: já tocou até o fim.
   *  `filmeRc`: a RC acabou de ser aberta e aprovada sozinha, então a do gestor já começa tocando. */
  const [filme, setFilme] = useState<{ tipo: "rc" | "oc"; rever: boolean; fim: boolean } | null>(
    filmeRc ? { tipo: "rc", rever: false, fim: false } : null,
  );
  /* O pedido vale uma vez: voltar a esta tela depois não toca de novo. */
  useEffect(() => {
    if (filmeRc) consumirFilmeRc();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao montar.
  }, []);
  /** Terminada (ou pulada) a animação da RC, a cotação abre: é o passo seguinte do comprador. */
  const depoisDoFilme = (f: { tipo: "rc" | "oc"; rever: boolean; fim: boolean }) =>
    f.rever ? setFilme({ ...f, fim: true }) : f.tipo === "oc" ? ir("fecho") : abrirRfq();
  const aprovarSelecao = () => {
    despachar({ tipo: "aprovarSelecao" });
    /* Sem animação não há o que assistir: vai direto ao resumo, como antes. */
    if (menosMovimento()) ir("fecho");
    else setFilme({ tipo: "oc", rever: false, fim: false });
  };
  const selecaoPendente = e.selecaoEnviada && !e.ocGerada;
  const rcPendente = e.rc && !e.rcAprovada;
  const economia = economiaCentavos(e);
  const total = totalSelecionado(e);
  const alcada = alcadaDe(total);
  const vencedores = selecaoPendente ? [...new Set(ordensDeCompra(e).map((o) => o.fornecedor.nome))] : [];
  return (
    <>
      <TituloTela titulo={a.titulo} sub={a.sub} />
      {filme && e.rc && (filme.tipo === "rc" ? e.rcAprovada : e.ocGerada) ? (
        <>
          <FilmeAprovacao
            key={`${filme.tipo}-${filme.rever}`}
            tipo={filme.tipo}
            e={e}
            nome={nome}
            hoje={hoje}
            aoFim={() => depoisDoFilme(filme)}
            pular={filme.fim ? undefined : () => (filme.rever ? setFilme(null) : depoisDoFilme(filme))}
            fechar={() => setFilme(null)}
          />
          {filme.tipo === "oc" ? (
            <button type="button" onClick={() => ir("fecho")} className={`${botao} self-start`}>
              {a.filme.verOcs}
            </button>
          ) : null}
        </>
      ) : null}
      <section className={`${cartao} flex flex-col gap-3`}>
        <div>
          <h2 className="text-sm font-semibold text-fg">{a.selecoes}</h2>
          <p className="text-xs text-fg-muted">{a.selecoesSub}</p>
        </div>
        {selecaoPendente && e.rc ? (
          <div className="flex flex-col gap-3 rounded-lg bg-bg p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fg">{codigoRfq()}</span>
              <Selo tom="ambar">{t.minhas.cadeiaPassos.pendente}</Selo>
              <Selo tom="azul">{t.cotacoes.propostas(cotacoes(e).length)}</Selo>
            </div>
            <ItensDaRc rc={e.rc} />
            <dl className="grid gap-3 sm:grid-cols-3">
              <Dado nome={vencedores.length > 1 ? a.vencedores : a.vencedor} valor={vencedores.join(" · ")} />
              <Dado nome={t.cotacoes.totalGeral} valor={<span className="tabular-nums">{reais(total)}</span>} />
              <Dado
                nome={economia >= 0 ? a.economia : t.cotacoes.acima}
                valor={
                  <span className="tabular-nums">
                    {reais(Math.abs(economia))} ({porcento(Math.abs(economia) / estimadoCentavos(e.rc))})
                  </span>
                }
              />
            </dl>
            <p className="rounded-lg bg-[#f4f1ff] px-3 py-2 text-sm text-fg">
              {a.porQue(reais(total), dado(alcada.faixa), dado(alcada.aprovador))}{" "}
              <button type="button" onClick={() => ir("alcada")} className={linque}>
                {a.verAlcada}
              </button>
            </p>
            <button type="button" onClick={aprovarSelecao} className={`${botaoVerde} self-start nexo-demo-proximo`}>
              <Check size={16} weight="bold" aria-hidden="true" />
              {a.aprovarSelecao}
            </button>
          </div>
        ) : (
          <>
            <Vazio>{a.selecoesVazio}</Vazio>
            {e.ocGerada && filme?.tipo !== "oc" ? (
              <button type="button" onClick={() => setFilme({ tipo: "oc", rever: true, fim: false })} className={`${linque} self-start`}>
                {a.filme.reverOc}
              </button>
            ) : null}
          </>
        )}
      </section>

      <section className={`${cartao} flex flex-col gap-3`}>
        <h2 className="text-sm font-semibold text-fg">{a.rcs}</h2>
        {rcPendente && e.rc ? (
          <div className="flex flex-col gap-3 rounded-lg bg-bg p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-fg">{codigoRc()}</span>
              <Selo tom="ambar">{t.minhas.cadeiaPassos.pendente}</Selo>
              <Selo tom={TOM_URGENCIA[e.rc.urgencia]}>{dado(e.rc.urgencia)}</Selo>
            </div>
            <ItensDaRc rc={e.rc} />
            <p className="text-xs text-fg-muted">
              {dado(e.rc.centro)} · {t.rc.necessarioAte} {dataCurta(e.rc.necessarioAte)} · {reais(estimadoCentavos(e.rc))}
            </p>
            {e.rc.justificativa ? <p className="text-sm text-fg-muted">{e.rc.justificativa}</p> : null}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  despachar({ tipo: "aprovarRc" });
                  setAviso(false);
                  setFilme({ tipo: "rc", rever: false, fim: false });
                }}
                className={`${botaoVerde} nexo-demo-proximo`}
              >
                <Check size={16} weight="bold" aria-hidden="true" />
                {a.aprovar}
              </button>
              <button type="button" onClick={() => setAviso(true)} className={botaoLinha}>
                {a.reprovar}
              </button>
            </div>
            {aviso ? (
              <p role="status" className="text-xs text-fg-muted">
                {a.reprovarAviso}
              </p>
            ) : null}
          </div>
        ) : (
          <>
            <Vazio>{a.rcsVazio}</Vazio>
            {e.rcAprovada && filme?.tipo !== "rc" ? (
              <button type="button" onClick={() => setFilme({ tipo: "rc", rever: true, fim: false })} className={`${linque} self-start`}>
                {a.filme.reverRc}
              </button>
            ) : null}
            {e.rcAprovada && !e.convitesEnviados ? (
              <div role="status" className="flex flex-wrap items-center gap-3 text-sm text-fg">
                <span>{a.rcAprovada}</span>
                <button type="button" onClick={abrirRfq} className={`${botaoLinha} nexo-demo-proximo`}>
                  {t.cotacoes.abrir(codigoRfq())}
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>
    </>
  );
}
