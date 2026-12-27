"use client";

import { useState } from "react";
import { DownloadSimple, EnvelopeSimple } from "@phosphor-icons/react";
import { BotaoCopiar } from "@/components/ui/BotaoCopiar";
import { Desfazer, useDesfazer } from "@/components/ui/desfazer";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { ferramentas, interacao } from "@/lib/content";
import { CRITERIOS_RFQ, RFQ_VAZIO, montarRfq, validarRfq, type CriterioRfq, type DadosRfq } from "@/lib/ferramentas/rfq";
import { botao, botaoLinha, campo, campoLongo, cartao, rotulo } from "./Molde";

const t = ferramentas.rfq;

export function PedidoCotacao() {
  const [d, setD] = useState<DadosRfq>(RFQ_VAZIO);
  const [pronto, setPronto] = useState<{ assunto: string; corpo: string } | null>(null);
  /* Cada pedido montado entra com a revelação; editar o texto não repete. */
  const [vez, setVez] = useState(0);
  const [copiado, setCopiado] = useState(false);
  const erros = useErrosPacientes<"necessidade">((_, valor) => (validarRfq({ ...d, necessidade: valor }) ? t.form.faltaNecessidade : null));
  const { oferta, oferecer, retirar } = useDesfazer();

  /* Mexeu no formulário, a volta sai da tela: desfazer apagaria o que é novo. */
  const muda = <K extends keyof DadosRfq>(k: K, v: DadosRfq[K]) => {
    retirar();
    setD((x) => ({ ...x, [k]: v }));
  };

  function alternar(c: CriterioRfq) {
    muda("criterios", d.criterios.includes(c) ? d.criterios.filter((y) => y !== c) : [...d.criterios, c]);
  }

  function montar(form: HTMLFormElement | null, dados: DadosRfq) {
    if (erros.conferirTudo(form, { necessidade: dados.necessidade })) return setPronto(null);
    setPronto(montarRfq(dados));
    setVez((n) => n + 1);
  }

  /** Limpar e trocar pelo exemplo acontecem na hora; o que estava escrito volta com um clique. */
  function guardar(texto: string) {
    if (JSON.stringify(d) === JSON.stringify(RFQ_VAZIO)) return retirar();
    oferecer(texto, () => {
      setD(d);
      setPronto(pronto);
      erros.limpar();
    });
  }

  function exemplo(e: typeof t.exemplos.produto | typeof t.exemplos.servico) {
    const dados: DadosRfq = { ...RFQ_VAZIO, ...e, criterios: [...e.criterios] as CriterioRfq[] };
    guardar(interacao.trocado);
    setD(dados);
    montar(null, dados);
  }

  async function copiar() {
    if (!pronto) return;
    try {
      await navigator.clipboard.writeText(`${pronto.assunto}\n\n${pronto.corpo}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão da área de transferência: a pessoa seleciona o texto na caixa */
    }
  }

  function baixar() {
    if (!pronto) return;
    const url = URL.createObjectURL(new Blob([`${pronto.assunto}\n\n${pronto.corpo}`], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "pedido-de-cotacao.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  const mailto = pronto ? `mailto:?subject=${encodeURIComponent(pronto.assunto)}&body=${encodeURIComponent(pronto.corpo)}` : "#";
  const f = t.form;

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
      <form className="flex flex-col gap-6 lg:col-span-6" onSubmit={(e) => { e.preventDefault(); montar(e.currentTarget, d); }} aria-labelledby="rfq-form">
        <h2 id="rfq-form" className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">
          {f.titulo}
        </h2>

        <fieldset className="flex flex-col gap-2">
          <legend className={rotulo}>{f.tipo}</legend>
          <div className="mt-1 flex gap-4">
            {(["produto", "servico"] as const).map((v) => (
              <label key={v} className="flex items-center gap-2 text-fg">
                <input type="radio" name="tipo" checked={d.tipo === v} onChange={() => muda("tipo", v)} className="size-4 accent-[var(--accent)]" />
                {v === "produto" ? f.tipoProduto : f.tipoServico}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{f.necessidade}</span>
            <textarea name="necessidade" value={d.necessidade} onChange={(e) => muda("necessidade", e.target.value)} {...erros.campo("necessidade")} rows={3} maxLength={600} placeholder={f.necessidadePlaceholder} className={campoLongo} />
          </label>
          <ErroCampo id={erros.idDe("necessidade")}>{erros.erros.necessidade}</ErroCampo>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>
              {f.quantidade} <span className="normal-case tracking-normal">({f.opcional})</span>
            </span>
            <input value={d.quantidade} onChange={(e) => muda("quantidade", e.target.value)} maxLength={120} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>
              {f.prazoEntrega} <span className="normal-case tracking-normal">({f.opcional})</span>
            </span>
            <input value={d.prazoEntrega} onChange={(e) => muda("prazoEntrega", e.target.value)} maxLength={120} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>
              {f.local} <span className="normal-case tracking-normal">({f.opcional})</span>
            </span>
            <input value={d.local} onChange={(e) => muda("local", e.target.value)} maxLength={160} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>
              {f.prazoProposta} <span className="normal-case tracking-normal">({f.opcional})</span>
            </span>
            <input type="date" value={d.prazoProposta} onChange={(e) => muda("prazoProposta", e.target.value)} className={campo} />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className={rotulo}>
            {f.pagamento} <span className="normal-case tracking-normal">({f.opcional})</span>
          </span>
          <input value={d.pagamento} onChange={(e) => muda("pagamento", e.target.value)} maxLength={160} placeholder={f.pagamentoPlaceholder} className={campo} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={rotulo}>
            {f.requisitos} <span className="normal-case tracking-normal">({f.opcional})</span>
          </span>
          <textarea value={d.requisitos} onChange={(e) => muda("requisitos", e.target.value)} rows={3} maxLength={600} placeholder={f.requisitosPlaceholder} className={campoLongo} />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className={rotulo}>{f.criterios}</legend>
          <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
            {CRITERIOS_RFQ.map((c) => (
              <label key={c} className="flex items-center gap-2 text-fg">
                <input type="checkbox" checked={d.criterios.includes(c)} onChange={() => alternar(c)} className="size-4 accent-[var(--accent)]" />
                {t.criterios[c]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>
              {f.empresa} <span className="normal-case tracking-normal">({f.opcional})</span>
            </span>
            <input value={d.empresa} onChange={(e) => muda("empresa", e.target.value)} maxLength={120} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>
              {f.contato} <span className="normal-case tracking-normal">({f.opcional})</span>
            </span>
            <input value={d.contato} onChange={(e) => muda("contato", e.target.value)} maxLength={160} className={campo} />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={botao}>
            {f.montar}
          </button>
          <button type="button" onClick={() => exemplo(t.exemplos.produto)} className={botaoLinha}>
            {f.exemploProduto}
          </button>
          <button type="button" onClick={() => exemplo(t.exemplos.servico)} className={botaoLinha}>
            {f.exemploServico}
          </button>
          <button type="button" onClick={() => { guardar(interacao.apagado); setD(RFQ_VAZIO); setPronto(null); erros.limpar(); }} className="text-sm text-fg-muted underline underline-offset-4 hover:text-fg">
            {f.limpar}
          </button>
        </div>
        <Desfazer oferta={oferta} retirar={retirar} />
      </form>

      <div className="flex flex-col gap-5 lg:col-span-6" aria-live="polite">
        <h2 className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">{t.resultado.titulo}</h2>
        {pronto ? (
          <div key={vez} className="revela flex flex-col gap-5">
            <label className="flex flex-col gap-1.5">
              <span className={rotulo}>{t.resultado.assunto}</span>
              <input value={pronto.assunto} onChange={(e) => setPronto({ ...pronto, assunto: e.target.value })} className={campo} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={rotulo}>{t.resultado.corpo}</span>
              <textarea value={pronto.corpo} onChange={(e) => setPronto({ ...pronto, corpo: e.target.value })} rows={22} className={`${campoLongo} font-mono text-sm leading-relaxed`} />
            </label>
            <p className="text-sm text-fg-muted">{t.resultado.editar}</p>
            <div className="flex flex-wrap gap-3">
              <BotaoCopiar copiado={copiado} textos={t.resultado} onClick={copiar} className={botao} />
              <button type="button" onClick={baixar} className={botaoLinha}>
                <DownloadSimple size={17} aria-hidden="true" />
                {t.resultado.baixar}
              </button>
              <a href={mailto} className={botaoLinha}>
                <EnvelopeSimple size={17} aria-hidden="true" />
                {t.resultado.email}
              </a>
            </div>
            <p className="max-w-[60ch] text-sm leading-relaxed text-fg-muted">{t.resultado.dica}</p>
          </div>
        ) : (
          <p className={`${cartao} p-5 text-fg-muted`}>{t.resultado.vazio}</p>
        )}
      </div>
    </div>
  );
}
