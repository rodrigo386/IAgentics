/**
 * PRÉVIA: três cenários para a nova /nexo (2026-12-03, pedido do Rodrigo:
 * "monta em preview os 3 cenários para eu comparar"). Missões da página, nas
 * palavras dele: mostrar os dois produtos, vender o Nexo, convidar para a demo
 * de Compras e atualizar vídeos e imagens.
 *
 * Os fatos vêm do que a /nexo já publica (nexoPage em content.ts). O que é
 * NOVO e ainda não tem fonte está marcado com `provisorio`: é o texto de
 * Gestão de Ativos, que espera o material do módulo. Escolhido o cenário, os
 * textos vão para content.ts (com o inglês) e este arquivo some.
 */
export const nexoCenarios = {
  seletor: {
    rotulo: "Prévia da nova /nexo",
    itens: [
      { id: "1", nome: "Cenário 1", ideia: "Teste antes de falar com a gente" },
      { id: "2", nome: "Cenário 2", ideia: "Dois produtos, um orquestrador" },
      { id: "3", nome: "Cenário 3", ideia: "A conta para o diretor" },
    ],
  },
  cta: { demo: "Testar o Nexo Demo", contato: "Vamos conversar", verCompras: "Ver o Nexo Compras", verAtivos: "Ver a Gestão de Ativos" },
  avisoProvisorio: "Texto e imagem provisórios: falta o material do módulo.",
  telas: {
    mia: { src: "/nexo/telas/demo-mia-v1.jpg", alt: "Tela inicial do Nexo Demo: a assistente MIA oferece abrir uma requisição, listar aprovações e montar gráficos de gasto." },
    abrir: { src: "/nexo/telas/demo-abrir-v1.jpg", alt: "Nexo Demo: formulário de requisição de compra preenchido pela MIA." },
    cotacoes: { src: "/nexo/telas/demo-cotacoes-v1.jpg", alt: "Nexo Demo: Central de Compras com as cotações em andamento, prazos e status." },
    spend: { src: "/nexo/telas/demo-spend-v1.jpg", alt: "Nexo Demo: painel de Spend com o gasto por categoria e por fornecedor." },
    sala: { src: "/nexo/telas/demo-sala-v1.jpg", alt: "Nexo Demo: Sala de comando com os indicadores da operação de Compras." },
    legenda: "Telas do Nexo Demo, com dados fictícios.",
  },
  produtos: {
    eyebrow: "Os produtos",
    titulo: "Dois produtos, um orquestrador",
    compras: {
      nome: "Nexo Compras",
      promessa: "Do pedido à ordem de compra, com agentes de IA em cada etapa.",
      pontos: [
        "A MIA abre a requisição a partir de uma conversa",
        "Fornecedor responde por link único, sem conta e sem senha",
        "Mapa comparativo montado pela IA e aprovação por alçada",
      ],
    },
    ativos: {
      nome: "Nexo Gestão de Ativos",
      promessa: "Os ativos da empresa em um lugar só, com responsável e histórico.",
      pontos: ["Cadastro e localização de cada ativo", "Responsável e histórico de movimentações", "Integração ao ERP do cliente"],
      provisorio: true,
    },
  },
  ativos: {
    eyebrow: "Nexo Gestão de Ativos",
    titulo: "Cada ativo com dono, lugar e histórico",
    texto: "O segundo produto do Nexo cuida do que a empresa já comprou. Roda no mesmo ambiente do Nexo Compras, com os dados no servidor da sua empresa.",
    cta: "Quero conhecer a Gestão de Ativos",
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

  um: {
    hero: {
      eyebrow: "Nexo",
      titulo: ["Teste o Nexo", "antes de falar com a gente"],
      texto: "Leve uma compra do pedido à ordem de compra em poucos minutos, com dados fictícios, direto no navegador. O cadastro leva um minuto.",
      nota: "Sem agenda e sem reunião: você entra na hora.",
    },
    passos: {
      eyebrow: "O que você faz na demo",
      titulo: "Uma compra inteira, do começo ao fim",
      itens: [
        { nome: "Peça", texto: "Descreva o que precisa e a MIA preenche a requisição.", tela: "abrir" },
        { nome: "Cote", texto: "Convide fornecedores, receba as propostas e compare no mapa.", tela: "cotacoes" },
        { nome: "Acompanhe", texto: "Veja o gasto e a operação nos painéis.", tela: "spend" },
      ],
    },
  },

  dois: {
    hero: {
      eyebrow: "Nexo",
      titulo: ["Compras e Gestão de Ativos,", "com agentes de IA"],
      texto: "O Nexo orquestra agentes de IA em dois produtos, dentro do ambiente da sua empresa, integrados ao seu ERP.",
      nota: "Entrega embarcada. Certificação ISO/IEC 27001.",
    },
    compras: {
      eyebrow: "Nexo Compras",
      titulo: "Do pedido à ordem de compra",
      texto: "A MIA abre a requisição, os fornecedores respondem por link, a IA monta o mapa comparativo e a aprovação segue a alçada. A ordem de compra sai pronta para o ERP.",
    },
  },

  tres: {
    hero: {
      eyebrow: "Nexo",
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
    produtos: { eyebrow: "Como entregamos", titulo: "Dois produtos em operação" },
  },
} as const;
