"use client";

import { useState } from "react";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { NumeroVivo } from "@/components/ui/NumeroVivo";
import { nexoPaginas } from "@/lib/nexo-paginas";
import { numeroBr } from "@/lib/numero";

/* Cenário 3: a conta do trabalho manual. Só multiplica o que a pessoa
   informa (compras × horas × custo da hora): não promete economia.

   Os campos guardam o texto digitado (desde 2026-12-27): "1.200", "4,5" e
   "R$ 60" valem, e o resultado fica no último número que serviu enquanto a
   pessoa digita o próximo. */
const t = nexoPaginas.compras.calculadora;
const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const inteiro = new Intl.NumberFormat("pt-BR");

type Campo = keyof typeof t.campos;
const INICIAL: Record<Campo, number> = { compras: 120, horas: 4, custo: 60 };
const serve = (n: number | null): n is number => n !== null && n >= 0;

export function CalculadoraTrabalho() {
  const [textos, setTextos] = useState({ compras: "120", horas: "4", custo: "60" });
  const [v, setV] = useState(INICIAL);
  const { erros, campo, idDe } = useErrosPacientes<Campo>((_, texto) => (serve(numeroBr(texto)) ? null : t.erro), { vazioConta: true });
  const horasMes = v.compras * v.horas;
  const custoAno = horasMes * v.custo * 12;

  function mudar(nome: Campo, texto: string) {
    setTextos((x) => ({ ...x, [nome]: texto }));
    const n = numeroBr(texto);
    if (serve(n)) setV((x) => ({ ...x, [nome]: n }));
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="grid grid-cols-1 content-start gap-5 sm:grid-cols-3 lg:col-span-7">
        {/* As três colunas dividem as mesmas linhas (rótulo, campo, erro): rótulo
            de duas linhas ou erro numa delas não desalinha as outras. */}
        {(["compras", "horas", "custo"] as const).map((nome) => (
          <div key={nome} className="row-span-3 grid grid-rows-subgrid gap-2">
            <label className="row-span-2 grid grid-rows-subgrid items-end gap-2 text-sm text-white/70">
              <span>{t.campos[nome]}</span>
              <input
                name={nome}
                inputMode="decimal"
                autoComplete="off"
                value={textos[nome]}
                onChange={(e) => mudar(nome, e.target.value)}
                {...campo(nome)}
                className="w-full border border-white/30 bg-transparent px-4 py-3 text-xl tabular-nums text-brand-paper outline-none focus:border-white"
              />
            </label>
            <ErroCampo id={idDe(nome)} className="text-sm text-brand-paper">
              {erros[nome]}
            </ErroCampo>
          </div>
        ))}
      </div>
      <div className="lg:col-span-5" aria-live="polite">
        <p className="text-5xl font-medium tracking-[-0.03em] sm:text-6xl">
          <NumeroVivo valor={horasMes} texto={inteiro.format(horasMes)} />
        </p>
        <p className="mt-2 text-white/70">{t.resultados.horasMes}</p>
        <p className="mt-8 text-5xl font-medium tracking-[-0.03em] sm:text-6xl">
          <NumeroVivo valor={custoAno} texto={reais.format(custoAno)} />
        </p>
        <p className="mt-2 text-white/70">{t.resultados.custoAno}</p>
      </div>
    </div>
  );
}
