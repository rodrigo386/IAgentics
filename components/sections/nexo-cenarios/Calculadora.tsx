"use client";

import { useState } from "react";
import { nexoCenarios } from "@/lib/nexo-cenarios";

/* Cenário 3: a conta do trabalho manual. Só multiplica o que a pessoa
   informa (compras × horas × custo da hora): não promete economia. */
const t = nexoCenarios.compras.calculadora;
const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const inteiro = new Intl.NumberFormat("pt-BR");

export function CalculadoraTrabalho() {
  const [compras, setCompras] = useState(120);
  const [horas, setHoras] = useState(4);
  const [custo, setCusto] = useState(60);
  const horasMes = Math.max(0, compras) * Math.max(0, horas);
  const custoAno = horasMes * Math.max(0, custo) * 12;
  const campo = (rotulo: string, valor: number, mudar: (n: number) => void, passo = 1) => (
    <label className="flex flex-col gap-2 text-sm text-white/70">
      {rotulo}
      <input
        type="number"
        min={0}
        step={passo}
        inputMode="decimal"
        value={Number.isFinite(valor) ? valor : 0}
        onChange={(e) => mudar(Number(e.target.value) || 0)}
        className="border border-white/30 bg-transparent px-4 py-3 text-xl text-brand-paper outline-none focus:border-white"
      />
    </label>
  );
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-7">
        {campo(t.campos.compras, compras, setCompras)}
        {campo(t.campos.horas, horas, setHoras, 0.5)}
        {campo(t.campos.custo, custo, setCusto)}
      </div>
      <div className="lg:col-span-5" aria-live="polite">
        <p className="text-5xl font-medium tracking-[-0.03em] sm:text-6xl">{inteiro.format(horasMes)}</p>
        <p className="mt-2 text-white/70">{t.resultados.horasMes}</p>
        <p className="mt-8 text-5xl font-medium tracking-[-0.03em] sm:text-6xl">{reais.format(custoAno)}</p>
        <p className="mt-2 text-white/70">{t.resultados.custoAno}</p>
      </div>
      <p className="text-sm text-white/60 lg:col-span-12">{t.nota}</p>
    </div>
  );
}
