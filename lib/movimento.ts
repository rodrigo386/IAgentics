import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * A parte das regras de interface que precisa medir a tela (2026-12-27). O
 * resto é CSS, em app/interacao.css. Tudo aqui parte de um estado final já
 * desenhado: sem suporte, ou para quem pede menos movimento, nada se move e o
 * resultado é o mesmo.
 */

export const CURVA = "cubic-bezier(0.22, 1, 0.36, 1)";

export const menosMovimento = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Regra 5: treme de novo o campo que recusou a entrada pela segunda vez (a
 *  primeira é do CSS, quando `aria-invalid` acende). O texto do erro é de quem chama. */
export function tremer(el: Element | null | undefined) {
  if (!el || menosMovimento()) return;
  el.animate(
    [0, -6, 6, -4, 3, 0].map((x) => ({ translate: `${x}px 0` })),
    { duration: 360, easing: "ease-in-out" },
  );
}

/**
 * Regra 35: a linha apagada some e a lista fecha o espaço. Devolve a promessa
 * de que o espaço já fechou, para então tirar a linha do estado. A lista
 * precisa de `key` estável: com o índice como chave, o React aproveitaria a
 * linha encolhida para a seguinte.
 */
export async function sumir(el: HTMLElement | null | undefined): Promise<void> {
  if (!el || menosMovimento()) return;
  const e = getComputedStyle(el);
  const vao = el.parentElement ? Number.parseFloat(getComputedStyle(el.parentElement).rowGap) || 0 : 0;
  const cheia = {
    height: `${el.offsetHeight}px`,
    paddingTop: e.paddingTop,
    paddingBottom: e.paddingBottom,
    borderTopWidth: e.borderTopWidth,
    borderBottomWidth: e.borderBottomWidth,
    marginBottom: e.marginBottom,
  };
  el.style.overflow = "clip";
  el.inert = true;
  const sai = el.animate([{ opacity: 1 }, { opacity: 0, translate: "-12px 0" }], { duration: 160, easing: CURVA, fill: "forwards" });
  const fecha = el.animate(
    [cheia, { height: "0px", paddingTop: "0px", paddingBottom: "0px", borderTopWidth: "0px", borderBottomWidth: "0px", marginBottom: `${-vao}px` }],
    { duration: 280, delay: 60, easing: CURVA, fill: "both" },
  );
  await Promise.allSettled([sai.finished, fecha.finished]);
}

// O servidor não mede nada: lá o efeito de layout só geraria aviso.
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Regra 26: o destaque desliza da aba anterior até a escolhida. Vai na caixa
 * `.desliza`; cada aba leva `data-aba` e a escolhida, `data-ativa`. O destaque
 * é o `::before` da própria aba ativa (app/interacao.css), então o estado
 * parado não depende deste efeito. Na faixa que rola de lado, a escolhida vem
 * para o meio: senão o destaque deslizaria fora da vista, ou pararia embaixo do
 * esmaecido da ponta.
 */
export function useDesliza<T extends HTMLElement>(ativa: unknown) {
  const caixa = useRef<T>(null);
  const antes = useRef<HTMLElement | null>(null);
  useLayout(() => {
    const c = caixa.current;
    const nova = c?.querySelector<HTMLElement>("[data-aba][data-ativa]") ?? null;
    const velha = antes.current;
    antes.current = nova;
    if (!c || !nova || velha === nova) return;
    const anima = Boolean(velha?.isConnected) && !menosMovimento();
    const a = velha?.getBoundingClientRect();
    const b = nova.getBoundingClientRect();
    if (c.scrollWidth > c.clientWidth) {
      const meio = b.left - c.getBoundingClientRect().left - (c.clientWidth - b.width) / 2;
      c.scrollTo({ left: c.scrollLeft + meio, behavior: anima ? "smooth" : "auto" });
    }
    if (!anima || !a?.width || !b.width) return;
    // Sublinhado e fio de etapa têm altura própria: só a largura acompanha a aba.
    const cheio = Number.parseFloat(getComputedStyle(nova, "::before").height) > b.height / 2;
    nova.animate(
      [
        { translate: `${a.left - b.left}px ${a.top - b.top}px`, width: `${a.width}px`, ...(cheio && { height: `${a.height}px` }) },
        { translate: "0 0", width: `${b.width}px`, ...(cheio && { height: `${b.height}px` }) },
      ],
      { duration: 280, easing: CURVA, pseudoElement: "::before" },
    );
  }, [ativa]);
  return caixa;
}

/**
 * Regra 25: o cartão clicado cresce até ocupar a tela e vira o detalhe que ele
 * abre. É uma folha por cima da página, então nada espera por ela: quem chama
 * já trocou de tela, e a folha se apaga quando `pronto` se cumpre. Ela fica
 * abaixo do cabeçalho (z 50) e, por garantia, sai sozinha em 4 segundos.
 */
export function crescer(cartao: HTMLElement, pronto: Promise<unknown>) {
  if (menosMovimento()) return;
  const r = cartao.getBoundingClientRect();
  const copia = cartao.cloneNode(true) as HTMLElement;
  Object.assign(copia.style, { position: "absolute", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", boxShadow: "none" });
  const folha = document.createElement("div");
  folha.inert = true;
  folha.className = "folha-cresce";
  folha.style.background = getComputedStyle(cartao).backgroundColor;
  folha.append(copia);
  // Dentro do Nexo Demo as cores são outras: a folha nasce onde o cartão mora.
  (cartao.closest<HTMLElement>("[data-pele]") ?? document.body).append(folha);
  copia.animate({ opacity: [1, 0] }, { duration: 220, easing: CURVA, fill: "forwards" });
  const cresce = folha.animate(
    { clipPath: [`inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px)`, "inset(0px)"] },
    { duration: 420, easing: CURVA, fill: "forwards" },
  );
  const limite = new Promise((ok) => window.setTimeout(ok, 4000));
  void Promise.allSettled([cresce.finished, Promise.race([pronto, limite])])
    .then(() => folha.animate({ opacity: [1, 0] }, { duration: 260, easing: CURVA, fill: "forwards" }).finished)
    .finally(() => folha.remove());
}
