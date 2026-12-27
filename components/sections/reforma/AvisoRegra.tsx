"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { BotaoStatus, VER_FEITO_MS } from "@/components/ui/BotaoStatus";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { reforma } from "@/lib/content";

const t = reforma.aviso;

/** "Avise-me quando a regra mudar": só o e-mail (2026-12-23). */
export function AvisoRegra({ origem }: { origem: "calculadora" | "pagina" }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [isca, setIsca] = useState("");
  const [estado, setEstado] = useState<"parado" | "enviando" | "feito">("parado");
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosPacientes<"email">((_, v) => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) && t.erros.email);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    if (erros.conferirTudo(e.currentTarget, { email })) return;
    setEstado("enviando");
    const r = await fetch("/api/reforma/aviso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, origem, site: isca }),
    }).catch(() => null);
    if (r?.ok) {
      setEstado("feito");
      window.setTimeout(() => setPronto(true), VER_FEITO_MS);
      return;
    }
    setEstado("parado");
    if (r?.status === 422) return erros.marcar("email", t.erros.email);
    setErro(r?.status === 429 ? t.erros.limite : t.erros.falha);
  }

  return (
    <section aria-labelledby={`${id}-titulo`} className="flex flex-col gap-3">
      <h2 id={`${id}-titulo`} className="text-xl font-medium tracking-[-0.02em] text-fg">
        {t.titulo}
      </h2>
      <p className="text-sm leading-relaxed text-fg-muted">{t.texto}</p>
      {pronto ? (
        <p role="status" className="revela flex items-start gap-3 border border-accent bg-accent/[0.06] p-4 font-medium text-fg">
          <CheckDesenhado circulo size={24} className="shrink-0 text-accent-text" />
          <span>{t.ok}</span>
        </p>
      ) : (
        <form onSubmit={enviar} noValidate className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor={`${id}-email`} className="sr-only">
              {t.email}
            </label>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...erros.campo("email")}
              className="min-w-0 flex-1 rounded-control border border-line-strong bg-transparent px-4 py-3 text-fg placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            />
            <BotaoStatus estado={estado} textos={{ parado: t.botao, enviando: t.enviando, feito: t.enviado }} className="rounded-control border border-line-strong px-6 py-3 font-medium text-fg hover:border-fg" />
          </div>
          <ErroCampo id={erros.idDe("email")} className="text-sm font-medium text-accent-text">
            {erros.erros.email ?? erro ?? undefined}
          </ErroCampo>
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Site
              <input type="text" tabIndex={-1} autoComplete="off" value={isca} onChange={(e) => setIsca(e.target.value)} />
            </label>
          </div>
          <p className="text-xs leading-relaxed text-fg-muted">
            {t.consentimento}{" "}
            <Link href="/privacidade" prefetch={false} className="underline">
              {t.privacidade}
            </Link>
            .
          </p>
        </form>
      )}
    </section>
  );
}
