"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { bolsas } from "@/lib/content";
import { EPROC_OUTRO_MAX, EPROCS } from "@/lib/bolsas/regras";
import { CAMPOS_BOLSAS, MOTIVOS_BOLSAS } from "@/lib/eventos";
import { registrarEvento } from "@/lib/eventos-cliente";
import { conversaoGa } from "@/lib/ga";

/**
 * Formulário do Desafio Prova Real. Desde 2026-11-30 as bolsas vão para as 50
 * primeiras inscrições e o formulário pede só o e-mail e o E-Proc da empresa,
 * mais o aceite do regulamento (pedido do Rodrigo: "vamos reduzir a
 * fricção"). Depois do envio, a tela diz se a inscrição ficou entre as 50
 * primeiras (`vaga` na resposta; ausente no e-mail repetido). O servidor
 * valida tudo de novo (lib/bolsas/regras.ts); o erro volta como um `motivo`
 * só e aparece junto do botão, num `role="alert"`.
 *
 * Medição (2026-11-23): o primeiro toque num campo, o campo em que o
 * NAVEGADOR barra o envio (só o primeiro de cada tentativa), o envio, o
 * motivo da recusa do servidor e a inscrição feita. Só o nome do evento sai
 * daqui, nunca o que foi digitado (lib/eventos.ts).
 */
const t = bolsas.formulario;

const campo = "w-full rounded-control border border-line bg-bg px-4 py-3 text-fg outline-none focus-visible:border-fg";
const caixa = "flex items-start gap-3 text-sm leading-relaxed text-fg-muted";
const check = "mt-1 size-4 shrink-0 accent-[var(--accent)]";

export function InscricaoForm() {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<null | "ok" | "dentro" | "fora">(null);
  const [eproc, setEproc] = useState("");
  const [isca, setIsca] = useState("");
  const comecou = useRef(false);
  const ultimoBloqueio = useRef(0);

  function aoFocar() {
    if (comecou.current) return;
    comecou.current = true;
    registrarEvento("bolsas_formulario_inicio");
  }

  /** O navegador dispara `invalid` em cada campo barrado, de uma vez: conta o primeiro. */
  function aoBarrar(e: FormEvent<HTMLFormElement>) {
    const agora = Date.now();
    if (agora - ultimoBloqueio.current < 1000) return;
    ultimoBloqueio.current = agora;
    const nome = (e.target as HTMLInputElement).name;
    if ((CAMPOS_BOLSAS as readonly string[]).includes(nome)) registrarEvento(`bolsas_bloqueio_${nome as (typeof CAMPOS_BOLSAS)[number]}`);
  }

  function recusa(motivo: unknown) {
    const m = (MOTIVOS_BOLSAS as readonly unknown[]).includes(motivo) ? (motivo as (typeof MOTIVOS_BOLSAS)[number]) : "falha";
    registrarEvento(`bolsas_erro_${m}`);
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setEnviando(true);
    setErro(null);
    registrarEvento("bolsas_formulario_envio");
    try {
      const r = await fetch("/api/bolsas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: f.get("email"),
          eproc: f.get("eproc"),
          eprocOutro: f.get("eprocOutro"),
          regulamento: f.get("regulamento") === "on",
          contatoComercial: f.get("contatoComercial") === "on",
          site: isca,
        }),
      });
      const corpo = await r.json().catch(() => ({}));
      if (r.ok) {
        registrarEvento("bolsas_formulario_ok");
        conversaoGa("sign_up", "bolsas");
        setOk(corpo.vaga === "dentro" || corpo.vaga === "fora" ? corpo.vaga : "ok");
        return;
      }
      recusa(corpo.error);
      setErro(t.erros[corpo.error] ?? t.erros.falha);
    } catch {
      recusa("falha");
      setErro(t.erros.falha);
    }
    setEnviando(false);
  }

  if (ok) {
    const m = t[ok];
    return (
      <div role="status" className="flex flex-col gap-3">
        <h3 className={`font-medium tracking-[-0.02em] ${ok === "dentro" ? "text-4xl text-accent-text" : "text-2xl text-fg"}`}>{m.titulo}</h3>
        <p className="leading-relaxed text-fg-muted">{m.texto}</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} onFocus={aoFocar} onInvalidCapture={aoBarrar} className="flex flex-col gap-6">
      <label className="flex flex-col gap-2">
        <span className="text-base font-medium text-fg">{t.email}</span>
        <input name="email" type="email" required autoComplete="email" className={campo} />
      </label>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-base font-medium text-fg">{t.eproc.pergunta}</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {EPROCS.map((id) => (
            <label
              key={id}
              className="flex cursor-pointer items-center gap-3 rounded-control border border-line bg-bg px-4 py-3 text-fg transition-colors hover:border-fg has-[:checked]:border-accent has-[:checked]:bg-accent/10 has-[:focus-visible]:border-fg"
            >
              <input type="radio" name="eproc" value={id} required checked={eproc === id} onChange={() => setEproc(id)} className="size-4 shrink-0 accent-[var(--accent)]" />
              <span>{t.eproc.opcoes[id]}</span>
            </label>
          ))}
        </div>
        {eproc === "outro" ? (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-fg">{t.eproc.outro}</span>
            <input name="eprocOutro" required maxLength={EPROC_OUTRO_MAX} placeholder={t.eproc.outroExemplo} autoComplete="off" className={campo} autoFocus />
          </label>
        ) : null}
        <p className="text-xs text-fg-muted">{t.eproc.nota}</p>
      </fieldset>
      {/* Isca para robôs: fora da tela e da ordem de tabulação. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Site
          <input name="site" tabIndex={-1} autoComplete="off" value={isca} onChange={(e) => setIsca(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-col gap-3">
        <label className={caixa}>
          <input name="regulamento" type="checkbox" required className={check} />
          <span>
            {t.regulamento}{" "}
            <Link href="/bolsas/regulamento" className="text-fg underline" prefetch={false} target="_blank">
              {t.regulamentoLink}
            </Link>
            .
          </span>
        </label>
        <label className={caixa}>
          <input name="contatoComercial" type="checkbox" className={check} />
          <span>{t.contatoComercial}</span>
        </label>
      </div>
      <button
        type="submit"
        disabled={enviando}
        className="rounded-control bg-accent px-7 py-4 text-lg font-medium text-accent-on transition-colors hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
      >
        {enviando ? t.enviando : t.botao}
      </button>
      {erro ? (
        <p role="alert" className="-mt-3 text-sm text-fg">
          {erro}
        </p>
      ) : null}
      <p className="-mt-2 text-xs leading-relaxed text-fg-muted">
        {t.cienciaDados}{" "}
        <Link href="/privacidade" className="text-fg underline" prefetch={false} target="_blank">
          {t.privacidade}
        </Link>
        .
      </p>
    </form>
  );
}
