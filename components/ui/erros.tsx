"use client";

import { useId, useState, type FormEvent, type FocusEvent } from "react";
import { tremer } from "@/lib/movimento";

type Editavel = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Erros<C extends string> = Partial<Record<C, string>>;

/* O botão do mouse, ou o dedo, está apertando a tela agora? */
let apertado = false;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => void (apertado = true), true);
  for (const fim of ["pointerup", "pointercancel"]) window.addEventListener(fim, () => void (apertado = false), true);
}

/**
 * Quem sai do campo apertando um botão dispara o `blur` ANTES do clique. O erro
 * mostrado ali empurraria a tela, o botão sairia de baixo do cursor e o clique
 * se perderia (medido em 2026-12-27: o "Vamos conversar" descia 28 px e nada era
 * enviado). Então o erro espera o clique terminar.
 */
export function depoisDoClique(mostrar: () => void) {
  const depois = () => window.setTimeout(mostrar, 0);
  if (!apertado) return void depois();
  const solto = new AbortController();
  for (const fim of ["pointerup", "pointercancel"]) window.addEventListener(fim, () => (solto.abort(), depois()), { capture: true, signal: solto.signal });
}

/**
 * Erros pacientes (regras 4 e 5, 2026-12-27): o campo só reclama depois que a
 * pessoa sai dele, e só se ela escreveu algo; para de reclamar assim que o
 * valor serve. Campo vazio que ninguém tocou espera o envio. A tremida é do
 * CSS (`aria-invalid`, app/interacao.css) e o texto é obrigatório.
 *
 * `conferir` devolve o texto do erro, ou nada quando o valor serve. Não chame
 * `checkValidity()` aqui: ele dispara `invalid`, e dois formulários contam esse
 * evento como "o navegador barrou o envio".
 */
export function useErrosPacientes<C extends string>(
  conferir: (campo: C, valor: string) => string | null | undefined | false,
  /** `vazioConta`: o campo já nasce preenchido, então sair dele vazio também é erro. */
  { vazioConta = false }: { vazioConta?: boolean } = {},
) {
  const prefixo = useId();
  const [erros, setErros] = useState<Erros<C>>({});
  const idDe = (campo: C) => `${prefixo}-${campo}-erro`;
  const com = (a: Erros<C>, campo: C, erro: string | null | undefined | false) => {
    if ((a[campo] ?? null) === (erro || null)) return a;
    const b = { ...a };
    if (erro) b[campo] = erro;
    else delete b[campo];
    return b;
  };
  const marcar = (campo: C, erro: string | null | undefined | false) => setErros((a) => com(a, campo, erro));

  return {
    erros,
    marcar,
    limpar: () => setErros({}),
    idDe,
    /** Vai espalhado no campo. `ajuda` é o id do texto de apoio, que volta quando o erro sai. */
    campo: (nome: C, ajuda?: string) => ({
      "aria-invalid": Boolean(erros[nome]),
      "aria-describedby": erros[nome] ? idDe(nome) : ajuda,
      onBlur: (e: FocusEvent<Editavel>) => {
        const el = e.currentTarget;
        // O valor é o de depois do clique: ele pode ter limpado o formulário.
        depoisDoClique(() => {
          if (!el.isConnected) return;
          const valor = el.value;
          setErros((a) => (vazioConta || valor.trim() || a[nome] ? com(a, nome, conferir(nome, valor)) : a));
        });
      },
      onInput: (e: FormEvent<Editavel>) => {
        if (erros[nome] && !conferir(nome, e.currentTarget.value)) marcar(nome, null);
      },
    }),
    /** No envio: confere todos, leva o foco ao primeiro que falhou e o faz tremer. Devolve qual foi, ou null se passou. */
    conferirTudo: (form: HTMLFormElement | null, valores: Record<C, string>): C | null => {
      const novos: Erros<C> = {};
      const nomes = Object.keys(valores) as C[];
      for (const nome of nomes) {
        const erro = conferir(nome, valores[nome]);
        if (erro) novos[nome] = erro;
      }
      setErros(novos);
      const primeiro = nomes.find((n) => novos[n]);
      if (!primeiro) return null;
      const el = form?.querySelector<HTMLElement>(`[name="${primeiro}"]`);
      el?.focus();
      // Quem já estava em erro não muda de estado: treme por aqui.
      for (const n of nomes) if (novos[n] && erros[n]) tremer(form?.querySelector(`[name="${n}"]`));
      return primeiro;
    },
  };
}

/** O texto do erro, logo abaixo do campo e FORA do <label>: dentro dele, viraria
 *  parte do nome do campo e o leitor de tela o leria duas vezes. Sem erro, não
 *  ocupa lugar. */
export function ErroCampo({ id, children, className = "text-sm text-accent-text" }: { id: string; children?: string; className?: string }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className={`erro-chega ${className}`}>
      {children}
    </p>
  );
}
