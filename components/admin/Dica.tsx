/** A dica de uma barra dos gráficos do painel (regra 32: a espera é do CSS,
 *  `.dicas` em app/interacao.css). Perto da borda ela se alinha à barra, para
 *  não sair da tela. */
export function Dica({ children, lugar, de }: { children: string; lugar: number; de: number }) {
  const lado = lugar < de * 0.2 ? "left-0" : lugar > de * 0.8 ? "right-0" : "left-1/2 -translate-x-1/2";
  return <span className={`dica absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-control bg-brand-ink px-2 py-1 text-[11px] text-brand-paper shadow-cartao ${lado}`}>{children}</span>;
}
