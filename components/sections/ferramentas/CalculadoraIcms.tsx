"use client";

import { useState } from "react";
import { ferramentas } from "@/lib/content";
import { ANOS, aliquotasDoAno, pct, reais, type Ano } from "@/lib/reforma";
import { ALIQUOTAS_ICMS, calcularIcms, entradaValida } from "@/lib/ferramentas/icms";
import { ROTA_REFORMA } from "@/lib/reforma";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { LinkMedido } from "@/components/site/LinkMedido";
import { botaoLinha, campo, rotulo } from "./Molde";
import { CopiarResultado } from "./CopiarResultado";
import { textoIcms } from "@/lib/copiar-resultado";

const t = ferramentas.icms;

/** "1.234,56" ou "1234.5" → número; vazio ou lixo → NaN (a conta recusa). */
function numero(s: string): number {
  const x = s.trim().replace(/\s/g, "");
  if (!x) return NaN;
  const n = /,/.test(x) ? Number(x.replace(/\./g, "").replace(",", ".")) : Number(x);
  return n;
}

export function CalculadoraIcms() {
  const [valor, setValor] = useState("1000");
  const [icms, setIcms] = useState("18");
  const [ano, setAno] = useState<Ano>(2027);
  const inicial = aliquotasDoAno(2027);
  const [cbs, setCbs] = useState(String(inicial.cbs).replace(".", ","));
  const [ibs, setIbs] = useState(String(inicial.ibs).replace(".", ","));

  const entrada = { valor: numero(valor), icms: numero(icms), cbs: numero(cbs), ibs: numero(ibs) };
  const ok = entradaValida(entrada);
  const r = ok ? calcularIcms(entrada) : null;

  function trocarAno(a: Ano) {
    setAno(a);
    const x = aliquotasDoAno(a);
    setCbs(String(x.cbs).replace(".", ","));
    setIbs(String(x.ibs).replace(".", ","));
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <form className="flex flex-col gap-6 lg:col-span-6" onSubmit={(e) => e.preventDefault()} aria-labelledby="icms-form">
        <h2 id="icms-form" className="text-2xl font-medium tracking-[-0.03em] text-fg sm:text-3xl">
          {t.form.titulo}
        </h2>
        <label className="flex flex-col gap-1.5">
          <span className={rotulo}>{t.form.valor}</span>
          <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} className={campo} />
        </label>
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.form.icms}</span>
            <input inputMode="decimal" value={icms} onChange={(e) => setIcms(e.target.value)} className={campo} />
          </label>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.form.atalhos}>
            {ALIQUOTAS_ICMS.map((a) => (
              <button key={a} type="button" onClick={() => setIcms(String(a))} aria-pressed={numero(icms) === a} className={`${botaoLinha} !px-3 !py-1.5 text-sm ${numero(icms) === a ? "!border-fg" : ""}`}>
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
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.form.cbs}</span>
            <input inputMode="decimal" value={cbs} onChange={(e) => setCbs(e.target.value)} className={campo} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={rotulo}>{t.form.ibs}</span>
            <input inputMode="decimal" value={ibs} onChange={(e) => setIbs(e.target.value)} className={campo} />
          </label>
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
                <dd className="font-mono text-2xl font-medium tabular-nums text-fg">{reais(r.icmsSem)}</dd>
              </div>
              <div className="flex flex-col-reverse gap-1 border-t-2 border-accent pt-3">
                <dt className="text-sm text-fg-muted">{t.resultado.com}</dt>
                <dd className="font-mono text-2xl font-medium tabular-nums text-fg">{reais(r.icmsCom)}</dd>
              </div>
            </dl>
            <div className="border border-line bg-surface p-5">
              <p className="font-mono text-3xl font-medium tabular-nums text-accent-text">+ {reais(r.diferenca)}</p>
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
                    <td className="py-2 text-right font-mono tabular-nums text-fg">{reais(v as number)}</td>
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
          <p className="border border-line p-5 text-fg-muted">{t.form.invalido}</p>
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
        <div className="flex flex-col gap-4 border border-line p-6">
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
