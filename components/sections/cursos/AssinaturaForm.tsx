"use client";

import { useEffect, useRef, useState, type FocusEvent, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { BotaoStatus, type EstadoBotao } from "@/components/ui/BotaoStatus";
import { ErroCampo, useErrosPacientes } from "@/components/ui/erros";
import { normalizarCelular } from "@/lib/assinatura/regras";
import { cursos } from "@/lib/content";
import { registrarEvento } from "@/lib/eventos-cliente";
import { CAMPOS_CURSOS, MOTIVOS_CURSOS } from "@/lib/eventos";
import { validarCpf } from "@/lib/catalogo/cpf";
import { conversaoGa } from "@/lib/ga";

/**
 * Formulário da assinatura da Solution (2026-10-14). Manda nome, e-mail, CPF,
 * celular, a autorização da cobrança e a ciência do compartilhamento; o servidor decide o valor (R$ 49,90) e devolve a
 * URL da primeira fatura no Asaas, para onde a pessoa vai em seguida.
 *
 * O servidor devolve um `motivo` só (o primeiro campo que falhou). Se for um
 * campo, a mensagem aparece embaixo dele; se não, junto do botão. Desde
 * 2026-12-27 o mesmo aviso aparece ao SAIR do campo (as regras são as do
 * servidor) e isso não conta na medição: `invalid` e os eventos são só do envio.
 */
const padrao = cursos.assinatura.formulario;
type Campo = "nome" | "email" | "cpf" | "telefone";
const CAMPOS: readonly Campo[] = ["nome", "email", "cpf", "telefone"];

function serve(campo: Campo, valor: string): boolean {
  if (campo === "cpf") return validarCpf(valor) !== null;
  if (campo === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim());
  if (campo === "telefone") return [10, 11].includes(normalizarCelular(valor).length);
  return valor.trim().length >= 2;
}

/**
 * Desde 2026-11-18 o voucher do Desafio Prova Real usa o mesmo formulário,
 * com outro endereço (`endereco`), o código junto (`extra`), o texto da
 * cobrança de R$ 29,90 (`textos`) e sem os eventos do funil da /cursos
 * (`medir`), que contam só a página de cursos.
 */
export function AssinaturaForm({
  endereco = "/cursos/assinar",
  extra = {},
  medir = true,
  textos = {},
}: {
  endereco?: string;
  extra?: Record<string, string>;
  medir?: boolean;
  textos?: { consentimento?: string; botao?: string; erros?: Record<string, string> };
} = {}) {
  const t = { ...padrao, ...textos, erros: { ...padrao.erros, ...textos.erros } };
  const registrar = (e: Parameters<typeof registrarEvento>[0]) => {
    if (medir) registrarEvento(e);
  };
  const [estado, setEstado] = useState<EstadoBotao>("parado");
  const [erro, setErro] = useState<string | null>(null);
  const { erros, campo, idDe, marcar, conferirTudo } = useErrosPacientes<Campo>((c, v) => (serve(c, v) ? null : t.erros[c]));
  /* Voltou da fatura pelo botão do navegador: a página volta como estava, com o
     botão desligado em "Abrindo o pagamento". */
  useEffect(() => {
    const voltou = (e: PageTransitionEvent) => e.persisted && setEstado("parado");
    window.addEventListener("pageshow", voltou);
    return () => window.removeEventListener("pageshow", voltou);
  }, []);
  // Funil por dentro (2026-10-29): "começou o formulário" conta uma vez por visita.
  const comecou = useRef(false);
  // Medição por campo (2026-12-10): o primeiro toque em cada campo e o campo em que o
  // NAVEGADOR barra o envio (só o primeiro de cada tentativa). Só o nome do evento sai
  // daqui, nunca o que foi digitado.
  const tocados = useRef(new Set<string>());
  const ultimoBloqueio = useRef(0);
  const nomeDoCampo = (alvo: EventTarget): (typeof CAMPOS_CURSOS)[number] | null => {
    const nome = (alvo as HTMLInputElement).name;
    return (CAMPOS_CURSOS as readonly string[]).includes(nome) ? (nome as (typeof CAMPOS_CURSOS)[number]) : null;
  };
  const aoComecar = (e: FocusEvent<HTMLFormElement>) => {
    const tocado = nomeDoCampo(e.target);
    if (tocado && !tocados.current.has(tocado)) {
      tocados.current.add(tocado);
      registrar(`formulario_campo_${tocado}`);
    }
    if (comecou.current) return;
    comecou.current = true;
    registrar("formulario_inicio");
  };
  /** O navegador dispara `invalid` em cada campo barrado, de uma vez: conta o primeiro. */
  const aoBarrar = (e: FormEvent<HTMLFormElement>) => {
    const agora = Date.now();
    if (agora - ultimoBloqueio.current < 1000) return;
    ultimoBloqueio.current = agora;
    const barrado = nomeDoCampo(e.target);
    if (barrado) registrar(`formulario_bloqueio_${barrado}`);
  };
  const recusa = (motivo: unknown) => {
    const m = (MOTIVOS_CURSOS as readonly unknown[]).includes(motivo) ? (motivo as (typeof MOTIVOS_CURSOS)[number]) : "falha";
    registrar(`formulario_erro_${m}`);
  };

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setErro(null);
    /* Conferido ANTES de enviar (o CPF desde 2026-12-17): quem errava um dígito
       voltava do servidor sem saber o campo. Mesmas regras de lá. */
    const texto = (c: Campo) => String(f.get(c) ?? "");
    const barrado = conferirTudo(form, { nome: texto("nome"), email: texto("email"), cpf: texto("cpf"), telefone: texto("telefone") });
    if (barrado) return registrar(`formulario_bloqueio_${barrado}`);
    setEstado("enviando");
    registrar("formulario_envio");
    try {
      const r = await fetch(endereco, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: f.get("nome"),
          email: f.get("email"),
          cpf: f.get("cpf"),
          telefone: f.get("telefone"),
          consentimento: f.get("consentimento") === "on",
          compartilhamento: f.get("compartilhamento") === "on",
          ...extra,
        }),
      });
      const corpo = await r.json().catch(() => ({}));
      if (r.ok && corpo.url) {
        registrar("formulario_ok");
        conversaoGa("begin_checkout", "assinatura");
        setEstado("feito");
        window.location.href = corpo.url;
        return;
      }
      registrar("formulario_erro");
      recusa(corpo.error);
      const recusado = CAMPOS.find((c) => c === corpo.error);
      if (recusado) {
        marcar(recusado, t.erros[recusado]);
        (form.elements.namedItem(recusado) as HTMLInputElement | null)?.focus();
      } else setErro(t.erros[corpo.error] ?? t.erros.falha);
    } catch {
      registrar("formulario_erro");
      recusa("falha");
      setErro(t.erros.falha);
    }
    setEstado("parado");
  }

  const entrada = (nome: Campo, rotulo: string, atributos: InputHTMLAttributes<HTMLInputElement>, nota?: ReactNode) => (
    <div className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5">
        {/* Os espaços entre os itens não mudam nada no flex, mas separam
            rótulo e nota na leitura em texto ("CPFPedido pelo Asaas…"). */}
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-muted">{rotulo}</span>{" "}
        <input name={nome} required {...atributos} {...campo(nome)} className="rounded-control border border-line bg-bg px-4 py-3 text-fg outline-none focus-visible:border-fg" />{" "}
        {nota}
      </label>
      <ErroCampo id={idDe(nome)} className="text-sm text-fg">
        {erros[nome]}
      </ErroCampo>
    </div>
  );

  return (
    <form onSubmit={enviar} onFocusCapture={aoComecar} onInvalidCapture={aoBarrar} className="flex flex-col gap-4">
      {entrada("nome", t.nome, { autoComplete: "name" })}
      {entrada("email", t.email, { type: "email", autoComplete: "email" })}
      {entrada("cpf", t.cpf, { inputMode: "numeric", autoComplete: "off" }, <span className="text-xs text-fg-muted">{t.cpfNota}</span>)}
      {entrada("telefone", t.telefone, { type: "tel", autoComplete: "tel" })}
      <label className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
        <input name="consentimento" type="checkbox" required className="mt-1 size-4 shrink-0 accent-[var(--accent)]" />
        <span>{t.consentimento}</span>
      </label>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-fg-muted">
        <input name="compartilhamento" type="checkbox" required className="mt-1 size-4 shrink-0 accent-[var(--accent)]" />
        <span>
          {t.compartilhamento}{" "}
          <Link href="/privacidade" className="text-fg underline" prefetch={false}>
            {t.privacidade}
          </Link>
        </span>
      </label>
      <BotaoStatus
        estado={estado}
        textos={{ parado: t.botao, enviando: t.enviando, feito: t.enviado }}
        className="mt-2 rounded-control bg-accent px-7 py-3.5 font-medium text-accent-on hover:bg-accent-hover disabled:opacity-60"
      />
      <p className="text-center text-xs text-fg-muted">{cursos.assinatura.garantia}</p>
      {erro ? (
        <p role="alert" className="treme text-sm text-fg">
          {erro}
        </p>
      ) : null}
    </form>
  );
}
