"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AvisoRegra } from "./AvisoRegra";
import { ArrowDown, ArrowRight, Plus, X } from "@phosphor-icons/react";
import { BotaoStatus, VER_FEITO_MS } from "@/components/ui/BotaoStatus";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { Desfazer, useDesfazer } from "@/components/ui/desfazer";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { consultaNcm, reforma } from "@/lib/content";
import { registrarEvento } from "@/lib/eventos-cliente";
import { sumir } from "@/lib/movimento";
import { numeroBr } from "@/lib/numero";
import type { MOTIVOS_REFORMA } from "@/lib/eventos";
import {
  ANOS,
  ROTA_REFORMA,
  CBS_REFERENCIA,
  IBS_REFERENCIA,
  MAX_COTACOES,
  REDUCOES,
  REGIMES,
  calcular,
  pct,
  reais,
  type Ano,
  type Cenario,
  type Reducao,
  type Regime,
} from "@/lib/reforma";
import { conversaoGa } from "@/lib/ga";
import { LinkMedido } from "@/components/site/LinkMedido";
import { CopiarResultado } from "@/components/sections/ferramentas/CopiarResultado";
import { botao, botaoLinha, campo, cartao, rotulo } from "@/components/sections/ferramentas/Molde";
import { textoComparacao } from "@/lib/copiar-resultado";

/**
 * A calculadora da Reforma Tributária (2026-11-18). A conta roda aqui, na hora,
 * sem enviar nada; o servidor só recebe o cenário quando a pessoa pede o
 * comparativo por e-mail (e refaz a conta com o mesmo lib/reforma.ts).
 *
 * Os campos guardam o TEXTO digitado e a conta lê o número dele: "1.300,50"
 * é o jeito brasileiro de escrever, e um <input type="number"> recusaria.
 */
const t = reforma.calculadora;
const l = reforma.lead;

/* `id` só serve de chave: sem ele, remover a primeira cotação faria a segunda
   herdar a linha que encolheu. `chegou`: entrou depois da página, e por isso
   aparece com movimento. */
type Linha = { id: number; nome: string; regime: Regime; valor: string; percentual: string; chegou?: boolean };
const novaLinha = (id: number, i: number, regime: Regime, chegou = false): Linha => ({ id, nome: `Fornecedor ${String.fromCharCode(65 + i)}`, regime, valor: "", percentual: "", chegou });

/** O texto digitado serve? Vazio serve: nenhum destes campos é obrigatório para seguir. */
function erroDe(nome: string, valor: string): string | null {
  if (!valor.trim()) return null;
  const n = numeroBr(valor);
  if (nome.startsWith("valor")) return n !== null && n > 0 ? null : t.errosCampo.valor;
  if (nome === "vezes") return n !== null && n >= 1 ? null : t.errosCampo.vezes;
  return n !== null && n >= 0 && n <= 100 ? null : t.errosCampo.percentual;
}

export function Calculadora() {
  const [ano, setAno] = useState<Ano>(2027);
  const [reducao, setReducao] = useState<Reducao>(0);
  const [credita, setCredita] = useState(true);
  const [cbsRef, setCbsRef] = useState(String(CBS_REFERENCIA).replace(".", ","));
  const [ibsRef, setIbsRef] = useState(String(IBS_REFERENCIA).replace(".", ","));
  const [vezes, setVezes] = useState("");
  const [linhas, setLinhas] = useState<Linha[]>([novaLinha(0, 0, "regular"), novaLinha(1, 1, "simples_das")]);
  const proximoId = useRef(2);
  const erros = useErrosPacientes<string>(erroDe);
  const { oferta, oferecer, retirar } = useDesfazer();
  /* Onde a cotação removida estava: é ali que o "Desfazer" aparece. */
  const [vaga, setVaga] = useState(0);
  const saindo = useRef(false);

  const cenario = useMemo<Cenario | null>(() => {
    const cotacoes = linhas
      .map((q) => ({ nome: q.nome.trim() || "Fornecedor", regime: q.regime, valor: numeroBr(q.valor) ?? 0, percentualSimples: q.regime === "simples_das" ? numeroBr(q.percentual) : null }))
      .filter((q) => q.valor > 0);
    if (!cotacoes.length) return null;
    const v = numeroBr(vezes);
    return {
      ano,
      reducao,
      compradorCredita: credita,
      cbsRef: numeroBr(cbsRef) ?? CBS_REFERENCIA,
      ibsRef: numeroBr(ibsRef) ?? IBS_REFERENCIA,
      vezesPorAno: v && v > 0 ? Math.round(v) : null,
      cotacoes: cotacoes.map((q) => ({ ...q, percentualSimples: q.percentualSimples === null ? null : Math.min(100, Math.max(0, q.percentualSimples)) })),
    };
  }, [ano, reducao, credita, cbsRef, ibsRef, vezes, linhas]);

  /* A consulta de NCM manda a redução do item pelo endereço (?reducao=60).
     Lida só depois de montar, para o HTML do servidor não divergir. */
  useEffect(() => {
    const r = Number(new URLSearchParams(window.location.search).get("reducao"));
    if ((REDUCOES as readonly number[]).includes(r)) setReducao(r as Reducao);
  }, []);

  const conta = cenario ? calcular(cenario) : null;
  /* `calcular` devolve um resultado por cotação com valor, na mesma ordem. */
  const comValor = linhas.filter((q) => (numeroBr(q.valor) ?? 0) > 0).map((q) => q.id);

  /* Primeira comparação com resultado nesta visita (evento sem nenhum valor digitado). */
  const calculou = useRef(false);
  useEffect(() => {
    if (cenario && !calculou.current) {
      calculou.current = true;
      registrarEvento("reforma_calculo");
    }
  }, [cenario]);
  const muda = (id: number, k: "nome" | "regime" | "valor" | "percentual", v: string) => {
    retirar();
    setLinhas((ls) => ls.map((q) => (q.id === id ? { ...q, [k]: v } : q)));
  };

  async function remover(q: Linha, i: number, cartaoDela: HTMLElement | null) {
    if (saindo.current) return;
    saindo.current = true;
    await sumir(cartaoDela);
    saindo.current = false;
    setLinhas((ls) => ls.filter((x) => x.id !== q.id));
    setVaga(i);
    oferecer(t.removida(i + 1), () => setLinhas((ls) => [...ls.slice(0, i), { ...q, chegou: true }, ...ls.slice(i)]), true);
  }

  const numero = (nome: string, rot: string, valor: string, mudar: (v: string) => void, { dica, nota, inteiro, largura = "" }: { dica?: string; nota?: string; inteiro?: boolean; largura?: string } = {}) => (
    <div className={`flex flex-col gap-1.5 ${largura}`}>
      <label className="flex flex-col gap-1.5">
        <span className={rotulo}>{rot}</span>
        <input name={nome} inputMode={inteiro ? "numeric" : "decimal"} placeholder={dica} value={valor} onChange={(e) => mudar(e.target.value)} {...erros.campo(nome)} className={`${campo} font-mono tabular-nums ${nota ? "sm:max-w-[12rem]" : ""}`} />
        {nota ? <span className="text-sm text-fg-muted">{nota}</span> : null}
      </label>
      <ErroCampo id={erros.idDe(nome)}>{erros.erros[nome]}</ErroCampo>
    </div>
  );
  const desfazer = oferta ? (
    <li key="desfazer">
      <Desfazer oferta={oferta} retirar={retirar} />
    </li>
  ) : null;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <form className="flex flex-col gap-8 lg:col-span-7" onSubmit={(e) => e.preventDefault()} aria-labelledby="calc-titulo">
        <div className="flex flex-col gap-3">
          <h2 id="calc-titulo" className="text-3xl font-medium tracking-[-0.03em] text-fg sm:text-4xl">
            {t.titulo}
          </h2>
          <p className="max-w-[62ch] leading-relaxed text-fg-muted">{t.instrucao}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.ano}</span>
            <select value={ano} onChange={(e) => setAno(Number(e.target.value) as Ano)} className={campo}>
              {ANOS.map((a) => (
                <option key={a} value={a}>
                  {a === 2033 ? "2033 em diante" : a}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.reducao}</span>
            <select value={reducao} onChange={(e) => setReducao(Number(e.target.value) as Reducao)} className={campo}>
              {REDUCOES.map((r) => (
                <option key={r} value={r}>
                  {t.reducoes[r]}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-fg-muted sm:col-span-2">
            {t.reducaoNota}{" "}
            <Link href={consultaNcm.rota} className="text-fg underline underline-offset-4">
              {t.reducaoConsulta}
            </Link>
          </p>
        </div>

        <label className={`${cartao} flex items-start gap-3 p-4 text-fg`}>
          <input type="checkbox" checked={credita} onChange={(e) => setCredita(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[var(--accent)]" />
          <span className="flex flex-col gap-1">
            <span className="font-medium">{t.comprador}</span>
            <span className="text-sm text-fg-muted">{t.compradorNota}</span>
          </span>
        </label>

        <ol className="flex flex-col gap-4">
          {linhas.flatMap((q, i) => [
            i === vaga ? desfazer : null,
            <li key={q.id} className={`${cartao} flex flex-col gap-4 p-5 sm:p-6 ${q.chegou ? "em-ordem" : ""}`}>
              <div className="flex items-center justify-between gap-3">
                <span className={rotulo}>
                  {t.cotacao} {i + 1}
                </span>
                {linhas.length > 1 ? (
                  <button
                    type="button"
                    onClick={(e) => remover(q, i, e.currentTarget.closest("li"))}
                    className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg"
                    aria-label={`${t.remover} ${t.cotacao.toLowerCase()} ${i + 1}`}
                  >
                    <X size={14} /> {t.remover}
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className={rotulo}>{t.nome}</span>
                  <input value={q.nome} onChange={(e) => muda(q.id, "nome", e.target.value)} className={campo} maxLength={60} />
                </label>
                {numero(`valor-${q.id}`, t.valor, q.valor, (v) => muda(q.id, "valor", v), { dica: "0,00" })}
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className={rotulo}>{t.regime}</span>
                  <select value={q.regime} onChange={(e) => muda(q.id, "regime", e.target.value)} className={campo}>
                    {REGIMES.map((r) => (
                      <option key={r} value={r}>
                        {t.regimes[r]}
                      </option>
                    ))}
                  </select>
                </label>
                {q.regime === "simples_das"
                  ? numero(`percentual-${q.id}`, t.percentual, q.percentual, (v) => muda(q.id, "percentual", v), { dica: "ex.: 4,5", nota: t.percentualNota, largura: "sm:col-span-2" })
                  : null}
              </div>
            </li>,
          ])}
          {vaga >= linhas.length ? desfazer : null}
        </ol>
        {conta ? <ResumoCelular conta={conta} /> : null}
        {linhas.length < MAX_COTACOES ? (
          <div>
            <button
              type="button"
              onClick={() => {
                retirar();
                setLinhas((ls) => [...ls, novaLinha(proximoId.current++, ls.length, "regular", true)]);
              }}
              className={botaoLinha}
            >
              <Plus size={16} /> {t.adicionar}
            </button>
          </div>
        ) : null}

        {numero("vezes", t.vezes, vezes, setVezes, { inteiro: true, largura: "sm:max-w-[20rem]" })}

        <details className={`${cartao} p-4`}>
          <summary className="cursor-pointer font-medium text-fg">{t.avancado}</summary>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {numero("cbsRef", t.cbsRef, cbsRef, setCbsRef)}
            {numero("ibsRef", t.ibsRef, ibsRef, setIbsRef)}
            <p className="text-sm text-fg-muted sm:col-span-2">{t.avancadoNota}</p>
          </div>
        </details>
      </form>

      <div className="lg:col-span-5">
        <div className="flex flex-col gap-6">
          <section id="resultado" aria-live="polite" aria-labelledby="resultado-titulo" className={`${cartao} scroll-mt-24 flex flex-col gap-5 p-6 sm:p-8`}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="resultado-titulo" className="text-2xl font-medium tracking-[-0.02em] text-fg">
                {t.resultadoTitulo}
              </h2>
              {conta ? (
                <span className="text-right text-sm text-fg-muted">
                  {t.taxa}: <b className="font-mono font-medium text-fg"><NumeroVivo valor={conta.taxa} texto={pct(conta.taxa)} /></b>
                </span>
              ) : null}
            </div>
            {!conta ? (
              <p className="text-fg-muted">{t.preencha}</p>
            ) : (
              <>
                <ol className="flex flex-col gap-3">
                  {conta.resultados.map((r, i) => (
                    <li key={comValor[i]} className={`em-ordem flex flex-col gap-2 border p-4 ${r.melhor ? "border-accent bg-accent/[0.06]" : "border-transparent bg-bg"}`} style={{ "--i": i } as React.CSSProperties}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-fg">{r.nome}</span>
                        {r.melhor ? <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent-text">{t.melhor}</span> : null}
                      </div>
                      <span className="text-xs text-fg-muted">{t.regimes[r.regime]}</span>
                      <dl className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <dt className="text-fg-muted">{t.colunas.nota}</dt>
                          <dd className="font-mono tabular-nums text-fg"><NumeroVivo valor={r.valor} texto={reais(r.valor)} /></dd>
                        </div>
                        <div>
                          <dt className="text-fg-muted">{t.colunas.credito}</dt>
                          <dd className="font-mono tabular-nums text-fg"><NumeroVivo valor={r.credito} texto={reais(r.credito)} /></dd>
                        </div>
                        <div>
                          <dt className="text-fg-muted">{t.colunas.liquido}</dt>
                          <dd className="font-mono font-medium tabular-nums text-fg"><NumeroVivo valor={r.liquido} texto={reais(r.liquido)} /></dd>
                        </div>
                      </dl>
                      {!r.melhor ? (
                        <p className="text-sm text-fg-muted">
                          {t.colunas.diferenca}: <b className="font-mono font-medium text-fg"><NumeroVivo valor={r.acimaDaMelhor} texto={reais(r.acimaDaMelhor)} /></b>
                        </p>
                      ) : null}
                      {r.empate !== null && !r.melhor ? (
                        <p className="text-sm text-fg-muted">
                          {t.empate} <b className="font-mono font-medium text-fg"><NumeroVivo valor={r.empate} texto={reais(r.empate)} /></b>.
                        </p>
                      ) : null}
                      {r.semPercentual ? <p className="text-sm text-accent-text">{t.semPercentual}</p> : null}
                    </li>
                  ))}
                </ol>
                {ano < 2033 ? <p className="border-t border-line pt-4 text-sm leading-relaxed text-fg-muted">{t.avisoTransicao}</p> : null}
                {conta.diferencaAnual !== null ? (
                  <p className="border-t border-line pt-4 text-fg">
                    {t.anual}: <b className="font-mono font-medium"><NumeroVivo valor={conta.diferencaAnual} texto={reais(conta.diferencaAnual)} /></b>
                  </p>
                ) : null}
                <CopiarResultado
                  evento="reforma_copiar_comparacao"
                  texto={textoComparacao({ ano, taxa: conta.taxa, reducao, compradorCredita: credita, resultados: conta.resultados, regimes: t.regimes, caminho: ROTA_REFORMA })}
                />
                <div className="flex flex-col gap-3 border-t border-line pt-5">
                  <a href="#pedir-comparativo" onClick={() => registrarEvento("reforma_cta_resultado")} className={`${botao} justify-center`}>
                    <span>{t.pedirCta}</span>
                    <ArrowDown size={17} className="transition-transform duration-300 group-hover:translate-y-0.5" />
                  </a>
                  <p className="text-sm leading-relaxed text-fg-muted">{t.pedirNota}</p>
                </div>
                <div className="flex flex-col gap-3 border-t border-line pt-5">
                  <p className="text-sm leading-relaxed text-fg-muted">{t.demoTexto}</p>
                  <LinkMedido href="/nexo/demo" evento="demo_convite_reforma" prefetch={false} className="inline-flex items-center gap-2 self-start font-medium text-fg underline underline-offset-4 hover:text-accent-text">
                    {t.demoCta}
                    <ArrowRight size={16} />
                  </LinkMedido>
                </div>
              </>
            )}
          </section>
          <PedirPorEmail cenario={cenario} />
          <div className={`${cartao} p-6 sm:p-8`}>
            <AvisoRegra origem="calculadora" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** No celular o resultado fica abaixo dos campos: este resumo diz a melhor na hora e leva até lá. */
function ResumoCelular({ conta }: { conta: ReturnType<typeof calcular> }) {
  const melhor = conta.resultados.find((r) => r.melhor);
  if (!melhor) return null;
  return (
    <a href="#resultado" className="flex items-center justify-between gap-3 border border-accent bg-accent/[0.06] p-4 text-fg lg:hidden" aria-hidden="true" tabIndex={-1}>
      <span className="text-sm">
        {t.melhor}: <b className="font-medium">{melhor.nome}</b>, <b className="font-mono font-medium"><NumeroVivo valor={melhor.liquido} texto={reais(melhor.liquido)} /></b>
      </span>
      <ArrowDown size={16} />
    </a>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function PedirPorEmail({ cenario }: { cenario: Cenario | null }) {
  const [d, setD] = useState({ nome: "", email: "", empresa: "", cargo: "", consentimento: false, avisarAliquotas: false, site: "" });
  const [estado, setEstado] = useState<"parado" | "enviando" | "feito">("parado");
  /* A resposta que toma o lugar do formulário, depois de o botão dizer "Enviado". */
  const [resposta, setResposta] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const iniciou = useRef(false);
  const erros = useErrosPacientes<"nome" | "email" | "consentimento">((k, v) =>
    k === "nome" ? v.trim().length < 2 && l.erros.nome : k === "email" ? !EMAIL.test(v.trim()) && l.erros.email : !v && l.erros.consentimento,
  );

  /* Todo erro do pedido vira também um evento, para saber o que trava (sem o que
     foi digitado). Só no envio: o aviso que aparece ao sair do campo não conta. */
  const contar = (m: (typeof MOTIVOS_REFORMA)[number]) => registrarEvento(`reforma_erro_${m}` as const);
  const falhar = (m: (typeof MOTIVOS_REFORMA)[number]) => {
    contar(m);
    setErro(l.erros[m]);
  };

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setErro(null);
    if (!cenario) return falhar("cenario");
    const barrado = erros.conferirTudo(form, { nome: d.nome, email: d.email, consentimento: d.consentimento ? "sim" : "" });
    if (barrado) return contar(barrado);
    registrarEvento("reforma_formulario_envio");
    setEstado("enviando");
    try {
      const r = await fetch("/api/reforma", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...d, cenario }) });
      const j = (await r.json().catch(() => ({}))) as { enviado?: boolean; error?: string };
      if (r.ok) {
        registrarEvento("reforma_formulario_ok");
        conversaoGa("generate_lead", "reforma");
        setEstado("feito");
        window.setTimeout(() => setResposta(j.enviado ? l.ok : l.okSemEmail), VER_FEITO_MS);
        return;
      }
      setEstado("parado");
      const motivos = ["cenario", "nome", "email", "consentimento"] as const;
      const motivo = motivos.find((m) => m === j.error);
      falhar(r.status === 429 ? "limite" : (motivo ?? "falha"));
    } catch {
      setEstado("parado");
      falhar("falha");
    }
  }

  if (resposta) {
    return (
      <p role="status" className="revela flex items-start gap-3 border border-accent bg-accent/[0.06] p-6 font-medium text-fg">
        <CheckDesenhado circulo size={26} className="shrink-0 text-accent-text" />
        <span>{resposta}</span>
      </p>
    );
  }

  const texto = (k: "nome" | "email" | "empresa" | "cargo", tipo: string, auto: string, nota?: string) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label className="flex min-w-0 flex-col gap-1.5">
        <span className={rotulo}>
          {l[k]}
          {nota ? <span className="ml-2 normal-case tracking-normal">({nota})</span> : null}
        </span>
        <input
          type={tipo}
          name={k}
          autoComplete={auto}
          value={d[k]}
          onChange={(e) => setD((x) => ({ ...x, [k]: e.target.value }))}
          {...(k === "nome" || k === "email" ? erros.campo(k) : null)}
          className={campo}
        />
      </label>
      {k === "nome" || k === "email" ? <ErroCampo id={erros.idDe(k)}>{erros.erros[k]}</ErroCampo> : null}
    </div>
  );

  return (
    <form
      onSubmit={enviar}
      onFocusCapture={() => {
        if (iniciou.current) return;
        iniciou.current = true;
        registrarEvento("reforma_formulario_inicio");
      }}
      noValidate
      id="pedir-comparativo"
      className={`${cartao} flex scroll-mt-24 flex-col gap-5 p-6 sm:p-8`}
      aria-labelledby="lead-titulo"
    >
      <div className="flex flex-col gap-2">
        <h2 id="lead-titulo" className="text-xl font-medium tracking-[-0.02em] text-fg">
          {l.titulo}
        </h2>
        <p className="text-sm leading-relaxed text-fg-muted">{l.texto}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {texto("nome", "text", "name")}
        {texto("email", "email", "email")}
        {texto("empresa", "text", "organization", l.opcional)}
        {texto("cargo", "text", "organization-title", l.opcional)}
      </div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site
          <input type="text" name="site" tabIndex={-1} autoComplete="off" value={d.site} onChange={(e) => setD((x) => ({ ...x, site: e.target.value }))} />
        </label>
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
          <input
            type="checkbox"
            name="consentimento"
            checked={d.consentimento}
            onChange={(e) => {
              setD((x) => ({ ...x, consentimento: e.target.checked }));
              if (e.target.checked) erros.marcar("consentimento", null);
            }}
            aria-invalid={Boolean(erros.erros.consentimento)}
            aria-describedby={erros.erros.consentimento ? erros.idDe("consentimento") : undefined}
            className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
          />
          <span>
            {l.consentimento}{" "}
            <Link href="/privacidade" className="text-fg underline" prefetch={false}>
              {l.privacidade}
            </Link>
            .
          </span>
        </label>
        <ErroCampo id={erros.idDe("consentimento")}>{erros.erros.consentimento}</ErroCampo>
      </div>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
        <input
          type="checkbox"
          checked={d.avisarAliquotas}
          onChange={(e) => setD((x) => ({ ...x, avisarAliquotas: e.target.checked }))}
          className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
        />
        <span>{l.avisar}</span>
      </label>
      {erro ? (
        <p role="alert" className="erro-chega text-sm font-medium text-accent-text">
          {erro}
        </p>
      ) : null}
      <div>
        <BotaoStatus
          estado={estado}
          textos={{ parado: l.enviar, enviando: l.enviando, feito: l.enviado }}
          icone={<ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />}
          className={botao}
        />
      </div>
    </form>
  );
}
