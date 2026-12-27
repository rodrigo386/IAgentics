"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { BotaoStatus, VER_FEITO_MS } from "@/components/ui/BotaoStatus";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { contact as contactPt, site as sitePt } from "@/lib/content";
import { contact as contactEn, site as siteEn } from "@/lib/content-en/geral";
import Link from "next/link";
import { useLingua } from "@/lib/lingua-cliente";
import { rotaEm } from "@/lib/i18n";
import { conversaoGa } from "@/lib/ga";

type Status = "parado" | "enviando" | "feito" | "falhou";

/**
 * Contact split.
 *
 * Full interaction cycle: idle, inline validation errors, sending, success, submit
 * failure. Labels sit above inputs, helper text is present in markup, error text sits
 * below its input. No placeholder-as-label anywhere. Um campo só reclama depois
 * que a pessoa sai dele (useErrosPacientes).
 *
 * Placeholders use --fg-muted rather than --fg-subtle so they clear AA in both themes
 * (5.96:1 light, 5.87:1 dark).
 */
export function Contact() {
  const lingua = useLingua();
  const [contact, site] = lingua === "en" ? [contactEn, siteEn] : [contactPt, sitePt];
  const [status, setStatus] = useState<Status>("parado");
  const [recebida, setRecebida] = useState(false);
  const { erros, campo, idDe, conferirTudo } = useErrosPacientes<"name" | "email" | "message">((nome, valor) => {
    const v = valor.trim();
    const serve = nome === "name" ? v : nome === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : v.length >= 8;
    return serve ? null : contact.form.errors[nome];
  });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (conferirTudo(form, { name, email, message })) return;

    setStatus("enviando");
    try {
      const res = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company: String(data.get("company") ?? "").trim(),
          message,
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("feito");
      conversaoGa("generate_lead", "contato");
      /* O botão diz "Enviado" antes de o formulário dar lugar à resposta. */
      window.setTimeout(() => setRecebida(true), VER_FEITO_MS);
    } catch {
      setStatus("falhou");
    }
  }

  const fieldClass =
    "w-full border border-line-strong bg-transparent px-4 py-3 text-fg placeholder:text-fg-muted transition-colors duration-200 focus:border-accent focus:outline-none";

  return (
    <section id="contato" className="border-t border-line py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 className="text-4xl font-medium tracking-[-0.02em] text-fg sm:text-5xl lg:text-6xl">
            {contact.headline}
          </h2>
          <p className="mt-7 max-w-[42ch] leading-relaxed text-fg-muted">
            {contact.lead}
          </p>

          <ul className="mt-10 flex flex-wrap gap-3">
            {contact.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-block rounded-control border border-line-strong px-5 py-2.5 text-sm text-fg hover:border-fg"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-10 font-mono text-sm text-fg-muted">{site.domain}</p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {recebida ? (
            <div role="status" className="contato-sucesso flex items-start gap-3 bg-surface p-8 shadow-cartao">
              <CheckDesenhado circulo size={28} className="shrink-0 text-accent-text" />
              <p className="contato-texto text-lg text-fg">{contact.form.success}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="grid gap-6">
              <div className="grid gap-2">
                <label htmlFor="name" className="text-sm font-medium text-fg">
                  {contact.form.name.label}
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={contact.form.name.placeholder}
                  {...campo("name")}
                  className={fieldClass}
                />
                <ErroCampo id={idDe("name")}>{erros.name}</ErroCampo>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="grid content-start gap-2">
                  <label htmlFor="email" className="text-sm font-medium text-fg">
                    {contact.form.email.label}
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={contact.form.email.placeholder}
                    {...campo("email")}
                    className={fieldClass}
                  />
                  <ErroCampo id={idDe("email")}>{erros.email}</ErroCampo>
                </div>

                <div className="grid content-start gap-2">
                  <label htmlFor="company" className="text-sm font-medium text-fg">
                    {contact.form.company.label}
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    placeholder={contact.form.company.placeholder}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <label htmlFor="message" className="text-sm font-medium text-fg">
                  {contact.form.message.label}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder={contact.form.message.placeholder}
                  {...campo("message", "message-ajuda")}
                  className={`${fieldClass} resize-y`}
                />
                {erros.message ? (
                  <ErroCampo id={idDe("message")}>{erros.message}</ErroCampo>
                ) : (
                  <p id="message-ajuda" className="text-sm text-fg-muted">
                    {contact.form.message.helper}
                  </p>
                )}
              </div>

              {status === "falhou" ? (
                <p role="alert" className="treme text-sm text-accent-text">
                  {contact.form.errors.submit}
                </p>
              ) : null}

              <div>
                <BotaoStatus
                  estado={status === "falhou" ? "parado" : status}
                  textos={{ parado: contact.form.submit, enviando: contact.form.sending, feito: contact.form.sent }}
                  icone={<ArrowRight size={17} weight="regular" className="transition-transform duration-300 group-hover:translate-x-1" />}
                  className="group inline-flex items-center gap-2 rounded-control bg-accent px-7 py-3.5 font-medium text-accent-on hover:bg-accent-hover disabled:opacity-70"
                />
                {/* Aviso de LGPD (2026-12-16, reunião de revisão do site). */}
                <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-fg-muted">
                  {contact.form.lgpd.texto}{" "}
                  <Link href={rotaEm(lingua, "/privacidade")} prefetch={false} className="text-fg underline underline-offset-2 hover:text-accent-text">
                    {contact.form.lgpd.link}
                  </Link>
                  .
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
