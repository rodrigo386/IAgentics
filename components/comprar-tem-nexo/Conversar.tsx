"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { BotaoStatus, VER_FEITO_MS } from "@/components/ui/BotaoStatus";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { useCompra } from "./estado";
import s from "./fim.module.css";

const { conversar: t } = comprarTemNexo;

type Campo = "nome" | "email" | "mensagem";
type Fase = "parado" | "enviando" | "feito" | "recebido" | "falhou";

function conferir(campo: Campo, valor: string): string | null {
  const v = valor.trim();
  if (campo === "nome") return v ? null : t.erros.nome;
  if (campo === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : t.erros.email;
  return v.length < 8 ? t.erros.mensagem : null;
}

/** O contato usa a rota do formulário do site (/api/contato) e pede só o que a
 *  política de privacidade declara para ela: nome, e-mail e mensagem. */
export function Conversar({ whatsapp }: { whatsapp: { href: string; numero: string } }) {
  const f = useErrosPacientes<Campo>(conferir);
  const [fase, setFase] = useState<Fase>("parado");
  const form = useRef<HTMLFormElement>(null);
  /* Quem assinou a compra não digita o nome de novo. */
  const assinado = useCompra().assinatura?.nome;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (fase === "enviando" || fase === "feito") return;
    const d = new FormData(form.current!);
    const v = (n: string) => String(d.get(n) ?? "").trim();
    if (f.conferirTudo(form.current, { nome: v("nome"), email: v("email"), mensagem: v("mensagem") })) return;

    setFase("enviando");
    try {
      const r = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v("nome"), email: v("email"), message: v("mensagem") }),
      });
      if (!r.ok) return setFase("falhou");
      setFase("feito");
      window.setTimeout(() => setFase("recebido"), VER_FEITO_MS);
    } catch {
      setFase("falhou");
    }
  };

  const campo = (nome: Campo, extra: { type?: string; autoComplete?: string; defaultValue?: string } = {}) => {
    const comum = { id: `c-${nome}`, name: nome, placeholder: t.campos[nome].exemplo, ...f.campo(nome) };
    return (
      <div className={s.campo} data-largo={nome === "mensagem" ? "" : undefined}>
        <label htmlFor={`c-${nome}`}>{t.campos[nome].rotulo}</label>
        {nome === "mensagem" ? <textarea {...comum} rows={2} maxLength={2000} /> : <input key={extra.defaultValue} {...comum} {...extra} maxLength={120} />}
        <ErroCampo id={f.idDe(nome)} className="">{f.erros[nome]}</ErroCampo>
      </div>
    );
  };

  return (
    <section id="conversar" className={s.conversar}>
      <h2>{t.titulo}</h2>
      <div className={s.lado}>
        <p>{t.texto}</p>
        <p>{t.whatsapp} <a href={whatsapp.href} target="_blank" rel="noopener noreferrer">{whatsapp.numero}</a></p>
      </div>
      {fase === "recebido" ? (
        <p className={s.sucesso} role="status"><CheckDesenhado circulo />{t.sucesso}</p>
      ) : (
        <form ref={form} onSubmit={enviar} noValidate>
          {campo("nome", { autoComplete: "name", defaultValue: assinado })}
          {campo("email", { type: "email", autoComplete: "email" })}
          {campo("mensagem")}
          <div className={s.envio}>
            <BotaoStatus estado={fase === "enviando" || fase === "feito" ? fase : "parado"} textos={{ parado: t.botao, enviando: t.enviando, feito: t.enviado }} />
            <p>{t.lgpd.texto} <Link href={t.lgpd.href}>{t.lgpd.link}</Link>.</p>
          </div>
          {fase === "falhou" && <p className={`${s.falhou} erro-chega`} role="alert">{t.erros.envio}</p>}
        </form>
      )}
    </section>
  );
}
