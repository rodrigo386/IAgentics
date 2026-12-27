"use client";

import { useState } from "react";
import { ferramentas } from "@/lib/content";
import { ANOS, aliquotasDoAno, pct, reais, type Ano } from "@/lib/reforma";
import { ALIQUOTAS_ICMS, calcularIcms, entradaValida } from "@/lib/ferramentas/icms";
import { ROTA_REFORMA } from "@/lib/reforma";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { LinkMedido } from "@/components/site/LinkMedido";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { numeroBr } from "@/lib/numero";
import { botaoLinha, campo, cartao, rotulo } from "./Molde";
import { CopiarResultado } from "./CopiarResultado";
import { textoIcms } from "@/lib/copiar-resultado";

const t = ferramentas.icms;

type Campo = "valor" | "icms" | "cbs" | "ibs";
type Textos = Record<Campo, string>;

const escrita = (n: number) => String(n).replace(".", ",");
const ler = (x: Textos) => ({ valor: numeroBr(x.valor) ?? NaN, icms: numeroBr(x.icms) ?? NaN, cbs: numeroBr(x.cbs) ?? NaN, ibs: numeroBr(x.ibs) ?? NaN });
const INICIAL: Textos = { valor: "1000", icms: "18", cbs: escrita(aliquotasDoAno(2027).cbs), ibs: escrita(aliquotasDoAno(2027).ibs) };

export function CalculadoraIcms() {
  const [ano, setAno] = useState<Ano>(2027);
  const [textos, setTextos] = useState(INICIAL);
  /* A última entrada que fechou a conta: o resultado fica de pé enquanto a
     pessoa digita e só sai quando ela deixa o campo com um número que não serve. */
  const [entrada, setEntrada] = useState(() => ler(INICIAL));

  const erros = useErrosPacientes<Campo>(
    (nome, texto) => {
      const n = numeroBr(texto);
      if (nome === "valor") return n !== null && n > 0 ? null : t.form.valorInvalido;
      const par = nome === "cbs" ? numeroBr(textos.ibs) : nome === "ibs" ? numeroBr(textos.cbs) : 0;
      return n !== null && n >= 0 && n + (par ?? 0) < 100 ? null : t.form.aliquotaInvalida;
    },
    { vazioConta: true },
  );
  const r = Object.keys(erros.erros).length === 0 ? calcularIcms(entrada) : null;

  function mudar(novos: Partial<Textos>) {
    const x = { ...textos, ...novos };
    setTextos(x);
    const e = ler(x);
    if (entradaValida(e)) setEntrada(e);
  }

  function trocarAno(a: Ano) {
    setAno(a);
    const x = aliquotasDoAno(a);
    mudar({ cbs: escrita(x.cbs), ibs: escrita(x.ibs) });
    erros.marcar("cbs", null);
    erros.marcar("ibs", null);
  }

  const entradaDe = (nome: Campo, rot: string) => (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5">
        <span className={rotulo}>{rot}</span>
        <input name={nome} inputMode="decimal" value={textos[nome]} onChange={(e) => mudar({ [nome]: e.target.value })} {...erros.campo(nome)} className={campo} />
      </label>
      <ErroCampo id={erros.idDe(nome)}>{erros.erros[nome]}</ErroCampo>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <form className="flex flex-col gap-6 lg:col-span-6" onSubmit={(e) => { e.preventDefault(); erros.conferirTudo(e.currentTarget, textos); }} noValidate aria-labelledby="icms-form">
        <h2 id="icms-form" className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">
          {t.form.titulo}
        </h2>
        {entradaDe("valor", t.form.valor)}
        <div className="flex flex-col gap-2">
          {entradaDe("icms", t.form.icms)}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.form.atalhos}>
            {ALIQUOTAS_ICMS.map((a) => (
              <button key={a} type="button" onClick={() => { mudar({ icms: String(a) }); erros.marcar("icms", null); }} aria-pressed={numeroBr(textos.icms) === a} className={`${botaoLinha} !px-3 !py-1.5 text-sm ${numeroBr(textos.icms) === a ? "!border-fg" : ""}`}>
                {a}%
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.form.ano}</span>
            <select value={ano} onChange={(e) => trocarAno(Number(e.target.value) as Ano)} className={campo}>
              {ANOS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          {entradaDe("cbs", t.form.cbs)}
          {entradaDe("ibs", t.form.ibs)}
        </div>
        <p className="text-sm leading-relaxed text-fg-muted">{t.form.premissas}</p>
      </form>

      <div className="flex flex-col gap-6 lg:col-span-6" aria-live="polite">
        <h2 className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">{t.resultado.titulo}</h2>
        {r ? (
          <>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col-reverse gap-1 border-t-2 border-line-strong pt-3">
                <dt className="text-sm text-fg-muted">{t.resultado.sem}</dt>
                <dd className="font-mono text-2xl font-medium tabular-nums text-fg">
                  <NumeroVivo valor={r.icmsSem} texto={reais(r.icmsSem)} />
                </dd>
              </div>
              <div className="flex flex-col-reverse gap-1 border-t-2 border-accent pt-3">
                <dt className="text-sm text-fg-muted">{t.resultado.com}</dt>
                <dd className="font-mono text-2xl font-medium tabular-nums text-fg">
                  <NumeroVivo valor={r.icmsCom} texto={reais(r.icmsCom)} />
                </dd>
              </div>
            </dl>
            <div className={`${cartao} p-5`}>
              <p className="font-mono text-3xl font-medium tabular-nums text-accent-text">
                + <NumeroVivo valor={r.diferenca} texto={reais(r.diferenca)} />
              </p>
              <p className="mt-1 text-sm text-fg-muted">{t.resultado.diferencaPct(pct(Math.round(r.diferencaPct * 10000) / 100))}</p>
              <p className="mt-4 leading-relaxed text-fg">{t.resultado.exemplo(reais(entrada.valor), reais(r.icmsSem), reais(r.icmsCom))}</p>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{t.resultado.multiplica}</p>
            </div>
            <table className="w-full border-collapse text-left">
              <tbody>
                {[
                  [t.resultado.ibs, r.ibs],
                  [t.resultado.cbs, r.cbs],
                  [t.resultado.totalSem, r.totalSem],
                  [t.resultado.totalCom, r.totalCom],
                ].map(([nome, v]) => (
                  <tr key={nome as string} className="border-b border-line">
                    <th scope="row" className="py-2 pr-4 font-normal text-fg-muted">
                      {nome}
                    </th>
                    <td className="py-2 text-right font-mono tabular-nums text-fg">
                      <NumeroVivo valor={v as number} texto={reais(v as number)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <CopiarResultado evento="reforma_copiar_icms" texto={textoIcms({ ano, ...entrada, icmsSem: r.icmsSem, icmsCom: r.icmsCom, diferenca: r.diferenca })} />
            <div className="flex flex-col gap-3 border-t border-line pt-5">
              <p className="text-sm leading-relaxed text-fg-muted">{t.resultado.demoTexto}</p>
              <LinkMedido href="/nexo/demo" evento="demo_convite_icms" prefetch={false} className="inline-flex items-center gap-2 self-start font-medium text-fg underline underline-offset-4 hover:text-accent-text">
                {t.resultado.demoCta}
                <ArrowRight size={16} />
              </LinkMedido>
            </div>
          </>
        ) : (
          <p className={`${cartao} p-5 text-fg-muted`}>{t.form.invalido}</p>
        )}
      </div>

      <section className="grid grid-cols-1 gap-10 lg:col-span-12 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-fg">{t.guia.titulo}</h2>
          <ul className="flex flex-col gap-3">
            {t.guia.itens.map((i) => (
              <li key={i} className="leading-relaxed text-fg-muted">
                {i}
              </li>
            ))}
          </ul>
        </div>
        <div className={`${cartao} flex flex-col gap-4 p-6`}>
          <h2 className="text-xl font-medium tracking-[-0.02em] text-fg">{t.aviso.titulo}</h2>
          <p className="leading-relaxed text-fg-muted">{t.aviso.texto}</p>
          <p className="text-fg">
            {t.ligacao.texto}{" "}
            <Link href={ROTA_REFORMA} className="font-medium text-accent-text underline underline-offset-4">
              {t.ligacao.cta}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
