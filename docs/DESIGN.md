# IAgentics — Design & Brand

Fonte de verdade visual do site. Os tokens vivem em [`app/globals.css`](../app/globals.css); este documento explica **o que é lei** e por quê. Cores oficiais vêm de `Cores_IAgentics.pdf` (cópia em [`public/brand-colors-reference.pdf`](../public/brand-colors-reference.pdf)).

## 1. Paleta oficial (8 valores, verbatim)

| Token | Hex | Nome |
|---|---|---|
| `--brand-violet` | `#7607E8` | Violeta — **o** acento da marca |
| `--brand-violet-light` | `#8426EA` | Violeta claro (hover no dark) |
| `--brand-indigo` | `#6020EE` | Índigo (hover no light) |
| `--brand-periwinkle` | `#6C66F3` | Periwinkle |
| `--brand-blue` | `#6693F8` | Azul — vira `--accent-text` no dark |
| `--brand-sky` | `#55AFED` | Céu |
| `--brand-ink` | `#131723` | Tinta — fundo do dark, texto do light |
| `--brand-paper` | `#F8F8F8` | Papel — fundo do light, texto do dark |

Nenhum valor fora da rampa entra como cor de marca. Cinzas semânticos (`--fg-muted`, `--fg-subtle`, `--line`) derivam de ink/paper com alpha ou vizinhança e têm contraste medido no globals.css.

### Trava de cor (COLOR CONSISTENCY LOCK)

Um acento só para a página inteira: o violeta `#7607E8`.

- **Usos sancionados**: FILL (botões, barras, véus) e, desde 2026-08-12 (decisão do Rodrigo), **BORDER como indicador de estado** (ex.: marcador da aula atual).
- **Nunca como texto direto.** `#7607E8` sobre ink dá 2.54:1 (reprova). Texto acentuado passa por `--accent-text`, que resolve por tema: light `#7607E8` sobre paper (6.73:1 AA), dark `#6693F8` sobre ink (6.09:1 AA). Ambos são valores oficiais — a identidade se mantém com contraste legal.
- Fill violeta + texto paper = 6.73:1 (AA).

## 2. Trava de forma (SHAPE CONSISTENCY LOCK)

Regra de dois níveis, aplicada em tudo:

- **Superfícies / painéis / imagens / inputs** → raio **0** (`--radius-surface`).
- **Controles interativos (botões, pills)** → raio **total** (`--radius-control: 9999px`). O pill ecoa os círculos perfeitos do símbolo IAgentics.

Card com canto arredondado ou botão quadrado = quebra de sistema.

**Onde a superfície é arredondada de propósito**: Nexo Demo (pele do produto), painel da MIA na home, capas de curso, buscador de fornecedores e "Comprar tem Nexo". Nelas o canto é concêntrico: raio de fora = raio de dentro + espaçamento.

Em formulário com campo em pill, a caixa de texto grande usa `rounded-3xl`: em pill, a curva corta as letras do canto (`campoLongo` em `components/sections/ferramentas/Molde.tsx`).

## 3. Tipografia

- **Sans**: **Manrope** (`--font-sans`, via `next/font`), a fonte entregue junto com o logo. Substituiu a Space Grotesk em 2026-12-22, a pedido do Rodrigo. Display: `tracking-[-0.03em]`, títulos `text-4xl → lg:text-6xl`. O espaço dela é estreito, por isso `h1` a `h3` levam `word-spacing: 0.04em` no `globals.css`.
  - As letras desenhadas no logo são parecidas com a Manrope, e não idênticas (o pingo do "i" é redondo, por exemplo). Onde vai o logo, use o lockup, nunca o nome escrito com a fonte.
  - Filmes e imagens prontas usam a mesma fonte desde 2026-12-22 (`remotion/nexo-kit/kit.tsx` e `remotion/hero-cursos/base.tsx`). Neles o espaço entre palavras é de `0.055em` (`remotion/style.css`), e número grande passa pelo `Numero` do kit: com algarismos de largura fixa, o "1" da Manrope fica solto no meio do vão.
  - Continuam com outra letra a capa do Fundamentos de IA, que é a da própria plataforma Solution, e o `nexo-comercial.mp4`, que não tem código no repositório.
- **Mono**: **JetBrains Mono** (`--font-mono`) — códigos de agente, rótulos e eyebrows. Padrão de rótulo: `font-mono text-[11px] uppercase tracking-[0.16em]`.
- Números tabulares onde algarismos se alinham: classe `.tnum`.
- Sem serifa no projeto. Ênfase dentro de título = itálico/negrito da mesma família.

## 4. Logos e ativos de marca

- **Lockup IAgentics**: `public/iagentics-lockup.png` (branco sobre transparência). Renderiza via **CSS mask** (`.brand-lockup`) pintado com `currentColor` — tematiza sem redesenhar. **Nunca traçar/recriar o logo.**
- **Nexo**: ícone do app em `public/nexo-app-icon.svg` (variantes `nexo-icone.svg` / `nexo-icone-branco.svg`). Gradiente do kit: `#7B5EED → #397CEF`. Nas strings, **"Nexo" em caixa mista** — caps faz leitor de tela soletrar N-E-X-O; o peso visual vem da tipografia.
- **Placas de parceiros e selos** (Desk Manager, Microsoft, Oracle, SAP, ISO 27001, ITIL): sempre sobre placa clara `bg-brand-paper`, **nunca invertidos nem recoloridos** — são arte registrada de terceiros. `--color-brand-paper`/`--color-brand-ink` existem como constantes fixas exatamente para isso (não flipam com o tema).
- Ativos originais fora do repo, em `~/Documents/IAgentics/` (Logos/, PPTS/, kit do Nexo).

## 5. Tema claro/escuro

- Variante por classe: `@custom-variant dark (&:where(.dark, .dark *))`; a classe em `<html>` é setada por script inline no `layout.tsx` antes do paint (preferência do sistema + toggle manual).
- Tudo passa por token semântico (`bg`, `surface`, `fg`, `fg-muted`, `fg-subtle`, `line`, `accent*`). Componente nunca usa hex direto — exceto as constantes de placa (item 4).
- Sombras tintadas: `--shadow-tint` (ink no light, preto no dark). Nada de sombra preta pura sobre fundo claro.
- Cartão usa `shadow-cartao` no lugar da borda (2026-12-27). No escuro, onde a sombra some, o mesmo token desenha um fio de luz por dentro.

## 6. Movimento

- **Toda animação de entrada é CSS puro** com fill `backwards`/`both`: o estado de repouso é o visível e o escondido só existe durante a animação. Sem JS a página renderiza completa. `initial={{opacity:0}}` do Motion já causou SSR de página em branco aqui — proibido.
- Revelação por scroll: componente `Reveal` (IntersectionObserver adicionando classe). Scrollytelling (ex.: fluxo do Nexo): observer com `rootMargin "-45% 0px -45% 0px"` + crossfade de opacidade, palco `sticky`.
- **`motion-reduce` sempre respeitado** (`motion-reduce:transition-none` / media query nos keyframes).
- Transições de estado: `duration-300`–`500`. Movimento carrega significado (sequência, estado ativo), não decoração.
- Toda transição começa rápido e termina devagar: `cubic-bezier(0.22, 1, 0.36, 1)` é o padrão do Tailwind aqui, `var(--curva)` no CSS e `CURVA` em `lib/movimento.ts`. A exceção é o botão de segurar, que enche em linha reta porque é um relógio.
- Resposta a clique, erro, desfazer, abas e menus têm peça pronta: ver o item 10.

## 7. Layout

- Contêiner: `max-w-[1400px] mx-auto px-5 sm:px-8`. Grid de 12 colunas no `lg`.
- Hero nunca com `h-screen` — usar `min-h-[100dvh]`.
- Separação por **hairlines** (`border-line`, `border-line-strong`, `divide-y`) e espaço negativo; card só quando elevação comunica hierarquia real, e então com sombra suave e sem borda. Linha entre seções, item de lista e grade de linhas continuam com hairline.
- Linguagem editorial: eyebrow mono em caps, título com tracking negativo, lead `text-lg text-fg-muted max-w-[46ch]`, colunas assimétricas (5/7, 6/6).
- Z-index só na escala documentada: `--z-grain: 60`, `--z-nav: 50`, `--z-overlay: 40`.

## 8. Copy

- Toda string visível em `lib/content.ts` (+ `content-plataforma.ts`, `content-admin.ts`), verbatim do deck `IAgentics_Clientes_V2.pptx`. pt-BR.
- Ícones: **@phosphor-icons/react**, uma família só, `weight` consistente por contexto.
- Sem emoji na interface.

## 9. Checklist antes de shippar uma seção

1. Acento só violeta, e só como fill/borda de estado? Texto acentuado via `text-accent-text`?
2. Superfícies com raio 0, controles em pill?
3. Strings em `lib/content.ts`?
4. Entrada em CSS com `backwards`/`both`? `motion-reduce` coberto?
5. Placas de terceiros sobre `bg-brand-paper`, sem recolorir?
6. Funciona nos dois temas (rodar com `.dark` no html)?
7. Mobile: sem overflow horizontal, `min-h-[100dvh]` no hero, imagens `max-w-full`?
8. Botão, formulário, aba, menu, diálogo ou lista usa a peça do item 10, e funciona com toque e teclado?

## 10. Interação

As 39 regras de interface do Rodrigo (2026-12-27) já viraram peça pronta. O CSS está em [`app/interacao.css`](../app/interacao.css), com o número da regra em cada bloco; o que precisa medir a tela, em `lib/movimento.ts`; os componentes, em `components/ui/`; os textos ("Salvando", "Desfazer"), em `lib/content-interacao.ts`. A regra só se aplica a elemento que já existe na tela: não crie um para usar o efeito.

| Quando houver | Use | Cuidado |
|---|---|---|
| Botão | Nada: ele já encolhe ao ser pressionado | Link com classe própria leva `aperta`; peça larga, `aperto-leve`; área transparente, `sem-aperto`. Classe de CSS module com `transition` própria tem de incluir `scale` |
| Envio de formulário | `BotaoStatus`, ou `BotaoAcao` com ação do servidor | `conclusao={null}` quando o desfecho aparece na página |
| Apagar ou trocar algo que volta | `useDesfazer` + `<Desfazer>` | Sem relógio: a oferta sai quando a pessoa segue em frente |
| Ação sem volta | `BotaoSegurar` (2 s) | Nada muda de lugar enquanto a pessoa segura |
| Botão do `/admin` que muda a cobrança no Asaas | `AcaoNoAsaas` | Já segura e avisa quando não dá certo. O aviso é texto nosso: a mensagem do Asaas pode trazer dado do cliente |
| Erro de campo | `useErrosPacientes` + `<ErroCampo>` | O texto vai fora do `<label>`. Nunca `checkValidity()` ao sair do campo: dispara `invalid`, que a medição conta como envio barrado |
| Erro em `onBlur` próprio | `depoisDoClique` | Mostrado antes de o clique terminar, ele empurra o botão e o envio se perde |
| Campos lado a lado | `content-start` ou subgrid | Sem isso, o erro de um estica o vizinho |
| Número digitado | `numeroBr` (`lib/numero.ts`) | Aceita R$, espaço, ponto e vírgula |
| Número que muda | `NumeroVivo` | `pulsa` só no contador que recebeu a ação |
| Copiar, tocar, abrir | `BotaoCopiar`, `TrocaIcone`, `CheckDesenhado` | O nome do botão diz o estado; o ícone é decoração |
| Abas e filtros | `useDesliza` ou `<Desliza>` | O texto da aba vai dentro de um `<span>`. Faixa que rola de lado traz a escolhida para o meio |
| Lista ou tabela que rola | `esmaece-x` ou `esmaece-y` | A máscara apaga também a sombra do próprio elemento. Cabeçalho grudado leva `data-fixo="topo"` |
| Linha apagada | `sumir()` | `key` estável, nunca o índice |
| Menu, submenu, diálogo | `menu-cresce`, `submenu`, `dialog.janela` | |
| Perguntas que abrem e fecham | `SecaoFaq`; em coluna de texto, `ListaFaq` | `<details>` solto fica sem a seta, e nada diz que ele abre |
| Cartão que abre uma página | `LinkQueExpande`; dentro da mesma tela, `crescer()` | |
| Etapas | `vai-adiante` e `vai-atras` | |
| Texto gerado na hora | `revela`; em peças, `em-ordem` ou `filhos-em-ordem` | Só no que nasce depois de carregado, nunca no que já vem no HTML |
| Foto, capa ou tela | `{...borrao(src)}` no `<Image>` | Só em componente de servidor. Imagem nova: `node scripts/borroes.mjs` |
| Botão no canto da tela | `canto` com `--ate-*` | Cresce só a área do clique |

Uma transição de CSS em curso vence a animação da mesma propriedade: para animar `scale` ou `opacity` num elemento que já tem transição delas, desligue a transição antes.
