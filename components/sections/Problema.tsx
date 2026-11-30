import { NumeroQueConta } from "@/components/ui/NumeroQueConta";
import { Reveal } from "@/components/ui/Reveal";
import { textos } from "@/lib/textos";

/**
 * "O problema" (pitch Hacktown, slides 3 e 4) num painel só.
 *
 * REFEITO EM 2026-11-30, pedido do Rodrigo: "está muito extensa esta parte,
 * pensei em juntar os dois em um só com animação". Eram dois painéis
 * empilhados (número, legenda, fonte, título, frase de apoio e três itens com
 * descrição, cada um), duas telas e meia. Ele escolheu a opção 2 de três:
 * os dois números lado a lado contando até o valor, e os seis itens reduzidos
 * ao nome, em etiquetas. A manchete que ligava os dois dados saiu no mesmo
 * dia, também a pedido dele.
 *
 * O número segue protagonista, no acento da marca via `text-accent-text`
 * (nunca o violeta cru como texto: DESIGN.md §1), e a fonte segue visível em
 * mono: número sem fonte na tela é copy que a regra da casa proíbe.
 */
export function Problema() {
  const { problema } = textos();
  /* RESPIRO DE CIMA MENOR QUE O DE BAIXO: a seção vem logo depois de uma hero
     de tela cheia, que já termina com a própria sobra. Cortado, a manchete
     espia acima da dobra numa janela de 900px, que é o que convida a rolar. */
  return (
    <section id="problema" className="border-t border-line pb-16 pt-12 sm:pb-20 sm:pt-16">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          {/* SEM MANCHETE (2026-11-30, pedido do Rodrigo no mesmo dia: "pode
              remover toda a frase, está ocupando muito espaço sem
              necessidade"). O rótulo vira o título da seção: continua com a
              cara de eyebrow, mas é o <h2> que o leitor de tela e o buscador
              usam para nomear o bloco. */}
          <h2 className="font-mono text-[11px] font-normal uppercase tracking-[0.2em] text-accent-text">{problema.eyebrow}</h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-x-16 gap-y-14 md:grid-cols-2">
          {problema.paineis.map((painel) => (
            <Reveal key={painel.numero}>
              <NumeroQueConta
                valor={painel.valor}
                className="tnum text-7xl font-medium leading-none tracking-[-0.04em] text-accent-text sm:text-8xl lg:text-9xl"
              />
              <p className="mt-6 max-w-[34ch] text-lg leading-snug text-fg">{painel.legenda}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {painel.itens.map((item) => (
                  <li key={item} className="border border-line-strong px-3 py-1.5 text-sm text-fg-muted">
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 max-w-[46ch] font-mono text-[11px] leading-relaxed tracking-[0.04em] text-fg-muted">
                {painel.fonte}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
