import { Reveal } from "@/components/ui/Reveal";

export type ItemFaq = { pergunta: string; resposta: string };

/** O sinal de abrir e fechar: a seta vira quando a pergunta abre (`.faq-seta`). */
function Seta({ tamanho }: { tamanho: "size-8" | "size-10" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex ${tamanho} shrink-0 items-center justify-center rounded-control border border-line-strong text-fg transition-[color,border-color,scale] duration-200 group-hover:border-fg in-[summary:active]:scale-90`}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="faq-seta">
        <path d="M4 6.5L8 10.5L12 6.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/**
 * O bloco de perguntas frequentes (home, páginas do Nexo, /academy, /cursos).
 *
 * Acordeão desde 2026-12-21 (pedido do Rodrigo: "usa a transitions.dev no
 * acordeão da FAQ"). Antes era tudo aberto, para quem extrai resposta
 * (buscador, assistente de IA) não perder conteúdo escondido atrás de clique.
 * Por isso o acordeão é `<details>` NATIVO, não um botão com estado: a resposta
 * continua no HTML, o Google indexa, o markdown para agentes lê, a busca do
 * navegador abre o item sozinha e, sem JavaScript, o clique funciona igual.
 *
 * O movimento é a transição "Accordion" do transitions.dev (plano grátis, uso
 * comercial permitido pelos termos de 10/10/2026): 250 ms, a curva
 * cubic-bezier(0.22, 1, 0.36, 1), resposta saindo do desfoque de 2 px e a seta
 * virando com scaleY. Lá a altura anima por grid 0fr→1fr com React; aqui ela
 * anima no `::details-content` (CSS `.faq-item` no globals.css). Navegador sem
 * esse seletor abre e fecha na hora, sem quebrar nada.
 *
 * O conteúdo NÃO mora aqui: cada página passa o seu, de lib/content.ts, e o
 * mesmo array alimenta o JSON-LD (faqJsonLd em lib/seo.ts). É o que impede o
 * dado estruturado de prometer uma resposta e a página mostrar outra.
 */
export function SecaoFaq({
  eyebrow,
  titulo,
  itens,
}: {
  eyebrow: string;
  titulo: string;
  itens: ReadonlyArray<ItemFaq>;
}) {
  return (
    <section className="border-t border-line py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <Reveal>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">{eyebrow}</p>
          <h2 className="mt-6 max-w-[18ch] text-4xl font-medium tracking-[-0.03em] text-fg sm:text-5xl lg:text-6xl">
            {titulo}
          </h2>
        </Reveal>

        <div className="mt-16 border-b border-line-strong">
          {itens.map((item) => (
            <Reveal key={item.pergunta}>
              <details className="faq-item group border-t border-line-strong">
                <summary className="faq-pergunta flex cursor-pointer items-center justify-between gap-6 py-8 text-xl font-medium tracking-[-0.02em] text-fg lg:py-10 lg:text-2xl">
                  <span>{item.pergunta}</span>
                  <Seta tamanho="size-10" />
                </summary>
                <p className="faq-resposta max-w-[62ch] pb-10 text-lg leading-relaxed text-fg-muted lg:pb-12">{item.resposta}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * As mesmas perguntas em letra menor, sem o bloco nem o título: para a coluna
 * de texto das ferramentas (consulta de NCM e Reforma Tributária).
 */
export function ListaFaq({ itens }: { itens: ReadonlyArray<ItemFaq> }) {
  return (
    <div className="mt-8 flex flex-col">
      {itens.map((item) => (
        <details key={item.pergunta} className="faq-item group border-b border-line">
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lg font-medium text-fg">
            <span>{item.pergunta}</span>
            <Seta tamanho="size-8" />
          </summary>
          <p className="faq-resposta pt-1.5 pb-5 leading-relaxed text-fg-muted">{item.resposta}</p>
        </details>
      ))}
    </div>
  );
}
