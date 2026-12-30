import { useSyncExternalStore } from "react";
import { GA_ID } from "@/lib/ga";

/**
 * A escolha sobre os cookies de medição (2026-12-30, pedido do Rodrigo).
 *
 * O Google Analytics e a Metricool só carregam depois do "Aceitar". Sem
 * resposta vale o mesmo que recusar. O contador próprio do site (Beacon e
 * lib/eventos.ts) não usa cookie nem identifica ninguém e não depende disto.
 *
 * A escolha mora no localStorage, então vale por navegador. Se ele falhar
 * (Safari em janela privada), ela vale até a página fechar.
 */
export const CHAVE_COOKIES = "iagentics:cookies";

export type EscolhaCookies = "aceitou" | "recusou";
/** `lendo` é o que o servidor e a primeira pintura veem: nada aparece ainda. */
export type EstadoCookies = EscolhaCookies | "pendente" | "lendo";

let naMemoria: EscolhaCookies | null = null;
let reaberto = false;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

function assinar(f: () => void) {
  ouvintes.add(f);
  /* A escolha feita em outra aba vale aqui também. */
  window.addEventListener("storage", f);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", f);
  };
}

function ler(): EstadoCookies {
  try {
    const v = window.localStorage.getItem(CHAVE_COOKIES);
    if (v === "aceitou" || v === "recusou") return v;
  } catch {
    /* Sem localStorage, fica o que foi escolhido nesta página. */
  }
  return naMemoria ?? "pendente";
}

export function escolherCookies(escolha: EscolhaCookies): void {
  naMemoria = escolha;
  try {
    window.localStorage.setItem(CHAVE_COOKIES, escolha);
  } catch {
    /* Vale só nesta página. */
  }
  reaberto = false;
  aplicarEscolha(escolha);
  avisar();
}

/** O botão do rodapé traz o aviso de volta, para mudar de ideia. */
export function reabrirCookies(): void {
  reaberto = true;
  avisar();
}

/**
 * Sem aceite, apaga os cookies que o Google Analytics já tenha deixado, também
 * de visitas anteriores ao aviso. O checkout lê o `_ga` para avisar a compra ao
 * Google (lib/ga-servidor.ts): sem o cookie, esse aviso também não sai. A marca
 * `ga-disable` é do próprio Google e para o script que já estiver na página.
 */
export function aplicarEscolha(estado: EstadoCookies): void {
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = estado !== "aceitou";
  if (estado === "aceitou") return;
  const partes = window.location.hostname.split(".");
  const dominios = ["", ...partes.map((_, i) => `; domain=.${partes.slice(i).join(".")}`)];
  for (const nome of cookiesDoGa(document.cookie)) {
    for (const d of dominios) document.cookie = `${nome}=; max-age=0; path=/${d}`;
  }
}

export function cookiesDoGa(cookie: string): string[] {
  return cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => /^_(ga|gid)(_|$)/.test(n));
}

export function useCookies(): EstadoCookies {
  return useSyncExternalStore(assinar, ler, () => "lendo");
}

export function useCookiesReaberto(): boolean {
  return useSyncExternalStore(assinar, () => reaberto, () => false);
}

/** /app e /admin não têm rastreador de terceiro, então também não têm aviso. */
export function rotaComMedicao(pathname: string | null): boolean {
  return Boolean(pathname) && !/^\/(app|admin)(\/|$)/.test(pathname!);
}
