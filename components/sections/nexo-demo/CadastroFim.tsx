"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { nexoDemo as t } from "@/lib/nexo-demo/textos";
import { PASSO_FINAL } from "@/lib/nexo-demo/regras";
import { CAMPOS_DEMO, MOTIVOS_DEMO } from "@/lib/eventos";
import { registrarEvento } from "@/lib/eventos-cliente";
import type { Acesso } from "./Aplicativo";
import { botao, campo, cartao, rotulo } from "./pecas";
import { conversaoGa } from "@/lib/ga";

/**
 * O cadastro do Nexo Demo, opcional e no fecho desde 2026-12-22 (pedido do
 * Rodrigo; antes era a porta de entrada). Só aparece para quem chegou ao fim,
 * então o passo enviado é o final: o painel e o aviso ao comercial já saem com
 * a demonstração concluída.
 */
const f = t.formulario;

const CAMPOS = [
  { nome: "nome", rotulo: f.nome, tipo: "text", completar: "name", minimo: 2 },
  { nome: "email", rotulo: f.email, tipo: "email", completar: "email", minimo: undefined },
  { nome: "empresa", rotulo: f.empresa, tipo: "text", completar: "organization", minimo: 2 },
  { nome: "celular", rotulo: f.celular, tipo: "tel", completar: "tel", minimo: undefined },
] as const;

export function CadastroFim({ cadastrou }: { cadastrou: (a: Acesso) => void }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [isca, setIsca] = useState("");
  const [pronto, setPronto] = useState<string | null>(null);
  const confirmacao = useRef<HTMLDivElement>(null);
  /* O botão com o foco some junto com o formulário: o foco vai para a confirmação. */
  useEffect(() => {
    if (pronto) confirmacao.current?.focus();
  }, [pronto]);

  /* Medição (2026-12-03, como na /bolsas): o começo do cadastro uma vez por
     visita, o campo em que o navegador barrou o envio (o primeiro de cada
     tentativa) e o motivo da recusa do servidor. Nada do que foi digitado. */
  const comecou = useRef(false);
  const ultimoBloqueio = useRef(0);
  function aoFocar() {
    if (comecou.current) return;
    comecou.current = true;
    registrarEvento("demo_formulario_inicio");
  }
  function aoBarrar(ev: FormEvent<HTMLFormElement>) {
    /* O navegador dispara `invalid` em cada campo barrado, de uma vez: conta o primeiro. */
    const agora = Date.now();
    if (agora - ultimoBloqueio.current < 1000) return;
    ultimoBloqueio.current = agora;
    const nome = (ev.target as HTMLInputElement).name;
    const barrado = CAMPOS_DEMO.find((c) => c === nome);
    if (barrado) registrarEvento(`demo_bloqueio_${barrado}`);
  }
  function recusa(motivo: unknown) {
    registrarEvento(`demo_erro_${MOTIVOS_DEMO.find((x) => x === motivo) ?? "falha"}`);
  }

  async function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const d = new FormData(ev.currentTarget);
    setEnviando(true);
    setErro(null);
    registrarEvento("demo_formulario_envio");
    try {
      const r = await fetch("/api/nexo-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: d.get("nome"),
          email: d.get("email"),
          empresa: d.get("empresa"),
          celular: d.get("celular"),
          linkedin: d.get("linkedin"),
          ciencia: d.get("ciencia") === "on",
          passo: PASSO_FINAL,
          site: isca,
        }),
      });
      const corpo = await r.json().catch(() => ({}));
      if (r.ok && typeof corpo.token === "string") {
        registrarEvento("demo_formulario_ok");
        conversaoGa("generate_lead", "nexo_demo");
        setPronto(corpo.emailEnviado ? f.pronto(String(d.get("email")).trim()) : f.prontoSemEmail);
        cadastrou({ token: corpo.token, nome: typeof corpo.nome === "string" ? corpo.nome : "", empresa: typeof corpo.empresa === "string" ? corpo.empresa : "" });
        return;
      }
      recusa(corpo.error);
      setErro(f.erros[corpo.error] ?? f.erros.falha);
    } catch {
      recusa("falha");
      setErro(f.erros.falha);
    } finally {
      setEnviando(false);
    }
  }

  if (pronto) {
    return (
      <div ref={confirmacao} role="status" tabIndex={-1} className={`${cartao} flex flex-col gap-2 outline-none`}>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
          <CheckCircle size={20} weight="fill" className="text-[#0b6b3a]" aria-hidden="true" />
          {f.prontoTitulo}
        </h2>
        <p className="text-sm leading-relaxed text-fg-muted">{pronto}</p>
      </div>
    );
  }
  return (
    <section className={`${cartao} flex flex-col gap-4 sm:p-6`} aria-labelledby="cadastro-fim">
      <div className="flex flex-col gap-1.5">
        <h2 id="cadastro-fim" className="text-xl font-semibold tracking-[-0.01em] text-fg">
          {f.titulo}
        </h2>
        <p className="max-w-[68ch] text-sm leading-relaxed text-fg-muted">{f.lead}</p>
      </div>
      <form onSubmit={enviar} onFocus={aoFocar} onInvalidCapture={aoBarrar} className="grid gap-4 sm:grid-cols-2">
        {CAMPOS.map((c) => (
          <label key={c.nome} className="flex flex-col gap-1.5">
            <span className={rotulo}>{c.rotulo}</span>
            <input name={c.nome} type={c.tipo} required minLength={c.minimo} autoComplete={c.completar} className={`${campo} !text-base`} />
          </label>
        ))}
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={rotulo}>{f.linkedin}</span>
          <input name="linkedin" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby="nexo-demo-linkedin" className={`${campo} !text-base`} />
          <span id="nexo-demo-linkedin" className="text-xs text-fg-muted">
            {f.linkedinExemplo}
          </span>
        </label>
        {/* Isca para robôs: fora da tela e da ordem de tabulação. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Site
            <input name="site" tabIndex={-1} autoComplete="off" value={isca} onChange={(ev) => setIsca(ev.target.value)} />
          </label>
        </div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted sm:col-span-2">
          <input name="ciencia" type="checkbox" required className="mt-1 size-4 shrink-0 accent-[var(--accent)]" />
          <span>
            {f.ciencia}{" "}
            <Link href="/privacidade" className="text-fg underline" prefetch={false} target="_blank">
              {f.privacidade}
            </Link>
            .
          </span>
        </label>
        <div className="flex flex-col items-start gap-3 sm:col-span-2">
          <button type="submit" disabled={enviando} className={`${botao} disabled:opacity-60`}>
            {enviando ? f.enviando : f.botao}
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </button>
          {erro ? (
            <p role="alert" className="text-sm text-fg">
              {erro}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
