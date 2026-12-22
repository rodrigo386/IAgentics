"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { comprarTemNexo } from "@/lib/comprar-tem-nexo/textos";
import { useCompra } from "./estado";
import s from "./fim.module.css";

const { conversar: t } = comprarTemNexo;

type Campo = "nome" | "email" | "mensagem";
type Fase = "parado" | "enviando" | "enviado" | "falhou";

/** O contato usa a rota do formulário do site (/api/contato) e pede só o que a
 *  política de privacidade declara para ela: nome, e-mail e mensagem. */
export function Conversar({ whatsapp }: { whatsapp: { href: string; numero: string } }) {
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [fase, setFase] = useState<Fase>("parado");
  const form = useRef<HTMLFormElement>(null);
  /* Quem assinou a compra não digita o nome de novo. */
  const assinado = useCompra().assinatura?.nome;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (fase === "enviando") return;
    const d = new FormData(form.current!);
    const v = (n: string) => String(d.get(n) ?? "").trim();
    const novos: Partial<Record<Campo, string>> = {};
    if (!v("nome")) novos.nome = t.erros.nome;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) novos.email = t.erros.email;
    if (v("mensagem").length < 8) novos.mensagem = t.erros.mensagem;
    setErros(novos);
    const primeiro = (["nome", "email", "mensagem"] as const).find((c) => novos[c]);
    if (primeiro) return form.current!.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();

    setFase("enviando");
    try {
      const r = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v("nome"), email: v("email"), message: v("mensagem") }),
      });
      setFase(r.ok ? "enviado" : "falhou");
    } catch {
      setFase("falhou");
    }
  };

  const campo = (nome: Campo, extra: { type?: string; autoComplete?: string; defaultValue?: string } = {}) => {
    const erro = erros[nome];
    const comum = {
      id: `c-${nome}`, name: nome, placeholder: t.campos[nome].exemplo, "aria-invalid": Boolean(erro), "aria-describedby": erro ? `e-${nome}` : undefined,
      onChange: () => { if (erro) setErros((a) => ({ ...a, [nome]: undefined })); },
    };
    return (
      <div className={s.campo} data-largo={nome === "mensagem" ? "" : undefined}>
        <label htmlFor={`c-${nome}`}>{t.campos[nome].rotulo}</label>
        {nome === "mensagem" ? <textarea {...comum} rows={2} maxLength={2000} /> : <input key={extra.defaultValue} {...comum} {...extra} maxLength={120} />}
        {erro && <p id={`e-${nome}`} role="alert">{erro}</p>}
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
      {fase === "enviado" ? (
        <p className={s.sucesso} role="status">{t.sucesso}</p>
      ) : (
        <form ref={form} onSubmit={enviar} noValidate>
          {campo("nome", { autoComplete: "name", defaultValue: assinado })}
          {campo("email", { type: "email", autoComplete: "email" })}
          {campo("mensagem")}
          <div className={s.envio}>
            <button type="submit" disabled={fase === "enviando"}>{fase === "enviando" ? t.enviando : t.botao}</button>
            <p>{t.lgpd.texto} <Link href={t.lgpd.href}>{t.lgpd.link}</Link>.</p>
          </div>
          {fase === "falhou" && <p className={s.falhou} role="alert">{t.erros.envio}</p>}
        </form>
      )}
    </section>
  );
}
