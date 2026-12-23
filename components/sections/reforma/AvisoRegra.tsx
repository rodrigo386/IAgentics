"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { reforma } from "@/lib/content";

const t = reforma.aviso;

/** "Avise-me quando a regra mudar": só o e-mail (2026-12-23). */
export function AvisoRegra({ origem }: { origem: "calculadora" | "pagina" }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [isca, setIsca] = useState("");
  const [estado, setEstado] = useState<"parado" | "enviando" | "ok">("parado");
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setErro(t.erros.email);
    setEstado("enviando");
    const r = await fetch("/api/reforma/aviso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, origem, site: isca }),
    }).catch(() => null);
    if (r?.ok) return setEstado("ok");
    setEstado("parado");
    setErro(r?.status === 429 ? t.erros.limite : r?.status === 422 ? t.erros.email : t.erros.falha);
  }

  return (
    <section aria-labelledby={`${id}-titulo`} className="flex flex-col gap-3">
      <h2 id={`${id}-titulo`} className="text-xl font-medium tracking-[-0.02em] text-fg">
        {t.titulo}
      </h2>
      <p className="text-sm leading-relaxed text-fg-muted">{t.texto}</p>
      {estado === "ok" ? (
        <p role="status" className="border border-accent bg-accent/[0.06] p-4 font-medium text-fg">
          {t.ok}
        </p>
      ) : (
        <form onSubmit={enviar} noValidate className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor={`${id}-email`} className="sr-only">
              {t.email}
            </label>
            <input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              placeholder={t.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 rounded-control border border-line-strong bg-transparent px-4 py-3 text-fg placeholder:text-fg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
            />
            <button
              type="submit"
              disabled={estado === "enviando"}
              className="rounded-control border border-line-strong px-6 py-3 font-medium text-fg transition-colors hover:border-fg"
            >
              {estado === "enviando" ? t.enviando : t.botao}
            </button>
          </div>
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Site
              <input type="text" tabIndex={-1} autoComplete="off" value={isca} onChange={(e) => setIsca(e.target.value)} />
            </label>
          </div>
          {erro ? (
            <p role="alert" className="text-sm font-medium text-accent-text">
              {erro}
            </p>
          ) : null}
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
