"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { BotaoStatus, VER_FEITO_MS, type EstadoBotao } from "@/components/ui/BotaoStatus";
import { CheckDesenhado } from "@/components/ui/CheckDesenhado";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { tremer } from "@/lib/movimento";
import { nexoDemo as t } from "@/lib/nexo-demo/textos";
import { PASSO_FINAL } from "@/lib/nexo-demo/regras";
import { CAMPOS_DEMO, MOTIVOS_DEMO } from "@/lib/eventos";
import { registrarEvento } from "@/lib/eventos-cliente";
import type { Acesso } from "./Aplicativo";
import { botao, campo, cartao, erroTexto, rotulo } from "./pecas";
import { conversaoGa } from "@/lib/ga";

/**
 * O cadastro do Nexo Demo, opcional e no fecho desde 2026-12-22 (pedido do
 * Rodrigo; antes era a porta de entrada). Só aparece para quem chegou ao fim,
 * então o passo enviado é o final: o painel e o aviso ao comercial já saem com
 * a demonstração concluída.
 */
const f = t.formulario;

const CAMPOS = [
  { nome: "nome", rotulo: f.nome, tipo: "text", completar: "name" },
  { nome: "email", rotulo: f.email, tipo: "email", completar: "email" },
  { nome: "empresa", rotulo: f.empresa, tipo: "text", completar: "organization" },
  { nome: "celular", rotulo: f.celular, tipo: "tel", completar: "tel" },
] as const;
type Campo = (typeof CAMPOS)[number]["nome"];

/** As regras do servidor (lib/nexo-demo/cadastro.ts), para o erro sair ao lado do campo antes do envio. O celular aceita espaço, traço e parêntese. */
function conferir(nome: Campo, valor: string) {
  const v = valor.trim();
  const digitos = v.replace(/\D/g, "").length;
  const serve = nome === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : nome === "celular" ? digitos >= 10 && digitos <= 13 : v.length >= 2;
  return serve ? null : f.erros[nome];
}

export function CadastroFim({ cadastrou }: { cadastrou: (a: Acesso) => void }) {
  const [estado, setEstado] = useState<EstadoBotao>("parado");
  const [erro, setErro] = useState<string | null>(null);
  const [semCiencia, setSemCiencia] = useState(false);
  const paciente = useErrosPacientes<Campo>(conferir);
  const [isca, setIsca] = useState("");
  const [pronto, setPronto] = useState<string | null>(null);
  const confirmacao = useRef<HTMLDivElement>(null);
  /* O botão com o foco some junto com o formulário: o foco vai para a confirmação. */
  useEffect(() => {
    if (pronto) confirmacao.current?.focus();
  }, [pronto]);

  /* Medição (2026-12-03, como na /bolsas): o começo do cadastro uma vez por
     visita, o campo que barrou o envio (o primeiro de cada tentativa) e o
     motivo da recusa do servidor. Nada do que foi digitado, e o erro que
     aparece ao sair do campo não conta: só o do envio. */
  const comecou = useRef(false);
  function aoFocar() {
    if (comecou.current) return;
    comecou.current = true;
    registrarEvento("demo_formulario_inicio");
  }
  /** Confere tudo no envio. Devolve o primeiro que barrou, ou nada. */
  function barrado(form: HTMLFormElement, d: FormData): (typeof CAMPOS_DEMO)[number] | null {
    const valor = (nome: Campo) => String(d.get(nome) ?? "");
    const campoRuim = paciente.conferirTudo(form, { nome: valor("nome"), email: valor("email"), empresa: valor("empresa"), celular: valor("celular") });
    const falta = d.get("ciencia") !== "on";
    setSemCiencia(falta);
    if (!falta) return campoRuim;
    const caixa = form.querySelector<HTMLInputElement>('[name="ciencia"]');
    tremer(caixa?.closest("label"));
    if (!campoRuim) caixa?.focus();
    return campoRuim ?? "ciencia";
  }
  function recusa(motivo: unknown) {
    registrarEvento(`demo_erro_${MOTIVOS_DEMO.find((x) => x === motivo) ?? "falha"}`);
  }

  async function enviar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (estado !== "parado") return;
    const form = ev.currentTarget;
    const d = new FormData(form);
    setErro(null);
    const ruim = barrado(form, d);
    if (ruim) {
      registrarEvento(`demo_bloqueio_${ruim}`);
      return;
    }
    setEstado("enviando");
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
        setEstado("feito");
        window.setTimeout(() => setPronto(corpo.emailEnviado ? f.pronto(String(d.get("email")).trim()) : f.prontoSemEmail), VER_FEITO_MS);
        cadastrou({ token: corpo.token, nome: typeof corpo.nome === "string" ? corpo.nome : "", empresa: typeof corpo.empresa === "string" ? corpo.empresa : "" });
        return;
      }
      recusa(corpo.error);
      setEstado("parado");
      const recusado = CAMPOS.find((c) => c.nome === corpo.error)?.nome;
      if (recusado) {
        paciente.marcar(recusado, f.erros[recusado]);
        form.querySelector<HTMLInputElement>(`[name="${recusado}"]`)?.focus();
      } else setErro(f.erros[corpo.error] ?? f.erros.falha);
    } catch {
      recusa("falha");
      setEstado("parado");
      setErro(f.erros.falha);
    }
  }

  if (pronto) {
    return (
      <div ref={confirmacao} role="status" tabIndex={-1} className={`${cartao} flex flex-col gap-2 outline-none`}>
        <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
          <CheckDesenhado size={22} circulo traco={2} className="text-[#0b6b3a]" />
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
      <form onSubmit={enviar} onFocus={aoFocar} noValidate className="grid items-start gap-4 sm:grid-cols-2">
        {CAMPOS.map((c) => (
          <div key={c.nome} className="flex flex-col gap-1.5">
            <label className="flex flex-col gap-1.5">
              <span className={rotulo}>{c.rotulo}</span>
              <input name={c.nome} type={c.tipo} required autoComplete={c.completar} {...paciente.campo(c.nome)} className={`${campo} !text-base`} />
            </label>
            {/* Fora do <label>: dentro dele o erro viraria parte do nome do campo. */}
            <ErroCampo id={paciente.idDe(c.nome)} className={erroTexto}>
              {paciente.erros[c.nome]}
            </ErroCampo>
          </div>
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
        <div className="sm:col-span-2">
          <label className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
            <input
              name="ciencia"
              type="checkbox"
              required
              aria-invalid={semCiencia}
              aria-describedby={semCiencia ? "demo-ciencia-erro" : undefined}
              onChange={(ev) => ev.target.checked && setSemCiencia(false)}
              className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
            />
            <span>
              {f.ciencia}{" "}
              <Link href="/privacidade" className="text-fg underline" prefetch={false} target="_blank">
                {f.privacidade}
              </Link>
              .
            </span>
          </label>
          <ErroCampo id="demo-ciencia-erro" className={`${erroTexto} mt-1 pl-7`}>
            {semCiencia ? f.erros.ciencia : undefined}
          </ErroCampo>
        </div>
        <div className="flex flex-col items-start gap-3 sm:col-span-2">
          <BotaoStatus
            estado={estado}
            textos={{ parado: f.botao, enviando: f.enviando, feito: f.enviado }}
            icone={<ArrowRight size={16} weight="bold" aria-hidden="true" />}
            className={`${botao} disabled:opacity-80`}
          />
          {erro ? (
            <p role="alert" className="erro-chega text-sm text-[#a1201a]">
              {erro}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
