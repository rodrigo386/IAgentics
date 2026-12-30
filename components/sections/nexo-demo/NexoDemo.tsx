"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { CHAVE_LOCAL, ESTADO_INICIAL, estadoGuardado, type Estado } from "@/lib/nexo-demo/regras";
import { Desfazer, useDesfazer } from "@/components/ui/desfazer";
import { Aplicativo, type Acesso } from "./Aplicativo";
import { MEDICAO_DEMO, MedidorPagina } from "@/components/site/MedidorPagina";
import { registrarEvento } from "@/lib/eventos-cliente";
import { useDemo } from "./useDemo";

/**
 * Nexo Demo (2026-11-27, pedido do Rodrigo): uma réplica clicável do fluxo de
 * Compras do Nexo, com dados fictícios. Abre SEM cadastro desde 2026-12-22
 * ("abre a demo do Nexo sem cadastro, deixe o cadastro como opcional ao final"):
 * de 64 visitas, 2 tinham se cadastrado. O cadastro mora em CadastroFim.
 *
 * - A demonstração inteira roda no navegador (lib/nexo-demo/regras.ts): o que
 *   a pessoa clica não vai ao servidor. Vai só o PASSO alcançado, ligado ao
 *   cadastro (/api/nexo-demo/passo), para o comercial saber até onde ela foi.
 * - Acesso e avanço ficam no localStorage, lidos depois de montar: a primeira
 *   pintura é sempre a entrada, igual no servidor e no navegador.
 * - `?acesso=<token>` é o link do e-mail: troca o token pela empresa e some
 *   do endereço.
 */
type Guardado = { acesso: Acesso; estado: Estado };

function ler(): Guardado | null {
  try {
    const g = JSON.parse(
      localStorage.getItem(CHAVE_LOCAL) ?? "null",
    ) as Guardado | null;
    return g &&
      (g.acesso?.token === null || typeof g.acesso?.token === "string") &&
      typeof g.acesso?.empresa === "string"
      ? {
          acesso: {
            ...g.acesso,
            nome: typeof g.acesso.nome === "string" ? g.acesso.nome : "",
          },
          estado: estadoGuardado(g.estado),
        }
      : null;
  } catch {
    return null;
  }
}

function gravar(g: Guardado | null) {
  try {
    if (g) localStorage.setItem(CHAVE_LOCAL, JSON.stringify(g));
    else localStorage.removeItem(CHAVE_LOCAL);
  } catch {
    /* Sem localStorage a demo funciona; só não lembra na próxima visita. */
  }
}

export function NexoDemo({
  nav,
  rodape,
}: {
  nav: ReactNode;
  rodape: ReactNode;
}) {
  const { t } = useDemo();
  const [acesso, setAcesso] = useState<Acesso | null>(null);
  const [inicial, setInicial] = useState<Estado>(ESTADO_INICIAL);
  const [avisoAcesso, setAvisoAcesso] = useState(false);
  /** "Sair" apaga o avanço deste navegador: a volta fica à mão na entrada (regra 3). */
  const saida = useDesfazer();

  useEffect(() => {
    const guardado = ler();
    const token = new URLSearchParams(window.location.search).get("acesso");
    if (!token) {
      if (guardado) {
        setInicial(guardado.estado);
        setAcesso(guardado.acesso);
        registrarEvento("demo_retorno");
      }
      return;
    }
    window.history.replaceState(null, "", window.location.pathname);
    if (guardado?.acesso.token === token) {
      setInicial(guardado.estado);
      setAcesso(guardado.acesso);
      registrarEvento("demo_retorno");
      return;
    }
    fetch("/api/nexo-demo/entrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (r) => {
        const corpo = await r.json().catch(() => ({}));
        if (r.ok && typeof corpo.empresa === "string") {
          registrarEvento("demo_retorno");
          setAcesso({
            token,
            nome: typeof corpo.nome === "string" ? corpo.nome : "",
            empresa: corpo.empresa,
          });
        } else setAvisoAcesso(true);
      })
      .catch(() => setAvisoAcesso(true));
  }, []);

  if (acesso) {
    return (
      <Aplicativo
        acesso={acesso}
        cadastrou={setAcesso}
        inicial={inicial}
        guardar={(estado) => gravar({ acesso, estado })}
        sair={() => {
          const antes = ler();
          gravar(null);
          setInicial(ESTADO_INICIAL);
          setAcesso(null);
          if (antes)
            saida.oferecer(t.app.saiu, () => {
              gravar(antes);
              setInicial(antes.estado);
              setAcesso(antes.acesso);
            }, true);
        }}
      />
    );
  }
  return (
    <>
      {nav}
      <main id="conteudo" className="pt-16">
        <Entrada
          aviso={avisoAcesso}
          saida={saida.oferta ? <Desfazer oferta={saida.oferta} retirar={saida.retirar} /> : null}
          comecar={() => {
            registrarEvento("demo_comecou");
            saida.retirar();
            window.scrollTo(0, 0);
            setAcesso({ token: null, nome: "", empresa: "" });
          }}
        />
      </main>
      {rodape}
    </>
  );
}

function Entrada({
  aviso,
  saida,
  comecar,
}: {
  aviso: boolean;
  /** Quem acabou de sair ainda pode voltar para onde estava. */
  saida: ReactNode;
  comecar: () => void;
}) {
  const { t } = useDemo();
  const f = t.formulario;
  const c = t.entrada.comecar;
  return (
    <section className="mx-auto grid max-w-[1100px] gap-6 px-5 py-10 sm:px-8 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-x-16">
      {/* No celular a coluna se desfaz (`contents`) e o botão de começar vem antes dos passos. */}
      <MedidorPagina medicao={MEDICAO_DEMO} />
      <div className="contents lg:flex lg:flex-col lg:gap-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">
          {t.entrada.eyebrow}
        </p>
        <h1 className="max-w-[14ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl">
          {t.entrada.titulo}
        </h1>
        <p className="max-w-[48ch] leading-relaxed text-fg-muted">
          {t.entrada.lead}
        </p>
        <ol className="order-2 grid gap-4 sm:grid-cols-2 lg:order-none">
          {t.entrada.passos.map((p, i) => (
            <li
              key={p.titulo}
              className="flex flex-col gap-1 border-t border-line pt-3"
            >
              <span className="font-mono text-xs text-accent-text">
                0{i + 1}
              </span>
              <span className="font-medium text-fg">{p.titulo}</span>
              <span className="text-sm text-fg-muted">{p.texto}</span>
            </li>
          ))}
        </ol>
        <p className="order-2 text-sm text-fg-muted lg:order-none">
          {t.entrada.tempo}
        </p>
      </div>
      <div className="order-1 bg-surface p-6 shadow-cartao sm:p-8 lg:order-none lg:self-start">
        <div className="flex flex-col gap-4">
          <h2 className="text-2xl font-medium tracking-[-0.02em] text-fg">
            {c.titulo}
          </h2>
          {aviso ? (
            <p role="status" className="text-sm text-fg">
              {f.acessoInvalido}
            </p>
          ) : null}
          <p className="leading-relaxed text-fg-muted">{c.texto}</p>
          <button
            type="button"
            onClick={comecar}
            className="mt-2 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control bg-accent px-5 py-4 text-base font-medium text-accent-on hover:bg-accent-hover sm:px-7 sm:text-lg"
          >
            {c.botao}
            <ArrowRight size={18} weight="bold" aria-hidden="true" />
          </button>
          {saida}
        </div>
      </div>
    </section>
  );
}
