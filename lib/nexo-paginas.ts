/**
 * As páginas do Nexo, uma por produto (2026-12-03). O Rodrigo viu três
 * cenários para a /nexo, escolheu o 3 ("a conta para o diretor": a dor e a
 * conta primeiro, capa escura) e decidiu: "vamos ter que criar 2 páginas, uma
 * para Compras e outra para Gestão de Ativos, aí na página inicial incluímos
 * os 2 + Academy na solução", "sem inglês, promove só Compras e a home por
 * enquanto".
 *
 * NO AR: `compras` (/nexo/compras) e `home` (os três cartões da home).
 * EM PRÉVIA: `gestaoAtivos` (/preview/nexo/gestao-de-ativos), com texto
 * PROVISÓRIO, escrito sem fonte: falta o material do módulo.
 *
 * Os fatos de Compras vêm do que a /nexo já publicava (nexoPage em
 * content.ts). Reexportado por content.ts; NÃO importe content.ts daqui.
 */
export const nexoPaginas = {
  meta: {
    titulo: "Nexo Compras: agentes de IA do pedido à ordem de compra",
    og: "Nexo Compras · IAgentics",
    descricao: "Agentes de IA no processo de compras: requisição, cotação, mapa comparativo, aprovação por alçada e ordem de compra, dentro do ambiente da sua empresa.",
  },
  cta: { demo: "Testar o Nexo Demo", contato: "Vamos conversar" },
  avisoProvisorio: "Texto e imagem provisórios: falta o material do módulo.",
  telas: {
    mia: { src: "/nexo/telas/demo-mia-v1.jpg", alt: "Tela inicial do Nexo Demo: a assistente MIA oferece abrir uma requisição, listar aprovações e montar gráficos de gasto." },
    abrir: { src: "/nexo/telas/demo-abrir-v1.jpg", alt: "Nexo Demo: formulário de requisição de compra preenchido pela MIA." },
    cotacoes: { src: "/nexo/telas/demo-cotacoes-v1.jpg", alt: "Nexo Demo: Central de Compras com as cotações em andamento, prazos e status." },
    spend: { src: "/nexo/telas/demo-spend-v1.jpg", alt: "Nexo Demo: painel de Spend com o gasto por categoria e por fornecedor." },
    sala: { src: "/nexo/telas/demo-sala-v1.jpg", alt: "Nexo Demo: Sala de comando com os indicadores da operação de Compras." },
    legenda: "Telas do Nexo Demo, com dados fictícios.",
  },
  porQue: {
    eyebrow: "Por que o Nexo",
    titulo: "Agentes operando dentro da sua empresa",
    itens: [
      { numero: "90 dias", texto: "até o primeiro agente operando" },
      { numero: "ISO/IEC 27001", texto: "segurança da informação certificada" },
      { numero: "Sem licença", texto: "de plataforma para começar" },
      { numero: "No seu servidor", texto: "os dados ficam no ERP e no ambiente do cliente" },
    ],
  },
  faixaContato: {
    titulo: "Quer ver o Nexo na sua operação?",
    texto: "Conte como a sua empresa compra hoje. Mostramos onde os agentes entram primeiro.",
  },

  compras: {
    hero: {
      eyebrow: "Nexo Compras",
      titulo: ["Quanto custa comprar", "do jeito que sua empresa compra hoje?"],
      texto: "Requisição por e-mail, cotação em planilha, aprovação parada na caixa de alguém. O Nexo põe agentes de IA para fazer esse trabalho, dentro do seu ambiente.",
    },
    antesDepois: {
      eyebrow: "O que muda",
      titulo: "A mesma compra, sem o trabalho manual",
      colunas: ["Hoje", "Com o Nexo"],
      linhas: [
        { antes: "Pedido chega por e-mail, incompleto", depois: "A MIA abre a requisição e confere antes de enviar" },
        { antes: "Cotação cobrada fornecedor por fornecedor", depois: "Cada fornecedor responde por um link único" },
        { antes: "Comparação montada em planilha", depois: "Mapa comparativo montado pela IA" },
        { antes: "Aprovação sem regra clara", depois: "Aprovação por alçada, com trilha registrada" },
        { antes: "Pedido redigitado no ERP", depois: "Ordem de compra pronta para o ERP" },
      ],
    },
    calculadora: {
      eyebrow: "Faça a conta",
      titulo: "O tamanho do trabalho manual",
      texto: "Preencha com os números da sua operação. A conta mostra quanto tempo o time gasta hoje com o processo de compra.",
      campos: { compras: "Compras por mês", horas: "Horas de trabalho por compra", custo: "Custo médio da hora (R$)" },
      resultados: { horasMes: "horas por mês", custoAno: "por ano em trabalho manual" },
      nota: "Conta simples: compras × horas × custo da hora. Não é promessa de economia.",
    },
    clientes: "Empresas que utilizam soluções IAgentics",
    fluxo: { legenda: "Telas do Nexo Demo, com dados fictícios." },
  },

  /** TUDO PROVISÓRIO: falta o material do módulo de Gestão de Ativos. */
  gestaoAtivos: {
    hero: {
      eyebrow: "Nexo Gestão de Ativos",
      titulo: ["Sua empresa sabe onde está", "cada ativo que comprou?"],
      texto: "Notebook sem responsável, equipamento parado, planilha desatualizada. O Nexo Gestão de Ativos põe agentes de IA para manter esse controle, dentro do seu ambiente.",
    },
    antesDepois: {
      eyebrow: "O que muda",
      titulo: "O controle dos ativos, sem a planilha",
      colunas: ["Hoje", "Com o Nexo"],
      linhas: [
        { antes: "Inventário em planilha, conferido uma vez por ano", depois: "Cadastro vivo, com a localização de cada ativo" },
        { antes: "Ninguém sabe com quem está o equipamento", depois: "Responsável e histórico de movimentações" },
        { antes: "Compra de item que a empresa já tem parado", depois: "Consulta ao que existe antes de comprar" },
        { antes: "Dados soltos, fora do ERP", depois: "Integração ao ERP do cliente" },
      ],
    },
    tela: { eyebrow: "O produto", titulo: "As telas entram aqui" },
  },

  home: {
    titulo: "As soluções da IAgentics",
    itens: [
      {
        id: "compras",
        nome: "Nexo Compras",
        promessa: "Do pedido à ordem de compra, com agentes de IA",
        plataforma: "Integrado ao seu ERP",
        etiquetas: ["Requisição", "Cotação", "Aprovação", "Ordem de compra"],
        cta: "Conhecer o Nexo Compras",
        href: "/nexo/compras",
        segundo: { rotulo: "Testar a demo", href: "/nexo/demo" },
      },
      {
        id: "ativos",
        nome: "Nexo Gestão de Ativos",
        promessa: "Cada ativo com dono, lugar e histórico",
        plataforma: "Integrado ao seu ERP",
        etiquetas: ["Cadastro", "Responsável", "Movimentações"],
        /* Sem página própria por enquanto (a de Gestão de Ativos espera o
           material do módulo): o cartão leva ao contato. */
        cta: "Vamos conversar",
        href: "#contato",
        segundo: null,
      },
    ],
  },
} as const;
