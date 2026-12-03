/**
 * Textos das três propostas de capa para as páginas do Nexo (PRÉVIA,
 * 2026-12-03, pedido do Rodrigo: "a hero precisa de imagens criativas, só o
 * fundo azul não está legal"). Aprovada uma, o que ficar vai para
 * nexo-paginas.ts e este arquivo some. Nada aqui promete número de economia:
 * são os nomes das etapas e das telas que o produto tem.
 */
export const capasNexo = {
  compras: {
    /* Inspirado na dgenny: manchete em três verbos curtos, com a pergunta de
       hoje virando a linha de apoio; seis sinais de dor logo abaixo. */
    manchete: ["Peça.", "Compare.", "Aprove."],
    sinais: [
      "A requisição chega por e-mail e se perde no caminho",
      "A cotação vive em planilha, uma versão por pessoa",
      "O fornecedor responde por WhatsApp, fora do mapa comparativo",
      "A aprovação fica parada na caixa de alguém",
      "A compra sai do processo e não deixa rastro",
      "O saving existe, mas ninguém consegue provar",
    ],
    /* Opção A: três telas reais em perspectiva e avisos do que o agente faz. */
    telas: ["mia", "cotacoes", "spend"] as const,
    avisos: ["MIA preencheu a requisição", "Aprovação enviada ao gestor", "3 propostas na comparação"],
    /* Opção B: do caos à ordem. Cada linha vira o que o Nexo faz com ela. */
    caosTitulo: "O que entra",
    ordemTitulo: "O que o Nexo entrega",
    caos: [
      { de: "cotacao_final_v7.xlsx", para: "Mapa comparativo com todas as propostas" },
      { de: "“Alguém aprovou aquilo?”", para: "Aprovação por alçada, com registro" },
      { de: "E-mail com pedido de compra", para: "Requisição aberta pela MIA" },
      { de: "Proposta no WhatsApp", para: "Proposta pelo Portal do Fornecedor" },
      { de: "Pedido digitado no ERP", para: "Ordem de compra enviada ao ERP" },
    ],
    /* Opção C: o fluxo de agentes, etapa por etapa. */
    etapas: ["Requisição", "Cotação", "Negociação", "Aprovação", "Ordem de compra"],
    rodape: "Cinco etapas. Agentes de IA em cada uma, uma pessoa decidindo.",
    tela: "cotacoes" as const,
  },
  ativos: {
    manchete: ["Cadastre.", "Acompanhe.", "Recolha."],
    sinais: [
      "O inventário está numa planilha conferida uma vez por ano",
      "O notebook continua com quem já saiu da empresa",
      "O termo de responsabilidade está em papel, numa gaveta",
      "A garantia e o leasing vencem sem aviso",
      "A linha móvel sem uso segue sendo paga todo mês",
      "O custo de TI não tem dono",
    ],
    telas: ["ativosCusto", "ativosDesligamento", "ativosInsights"] as const,
    avisos: ["Equipamento recolhido", "Garantia vence em 30 dias", "Linha sem uso detectada"],
    caosTitulo: "O que entra",
    ordemTitulo: "O que o Nexo entrega",
    caos: [
      { de: "inventario_2023_final.xlsx", para: "Inventário único e atualizado" },
      { de: "Termo de responsabilidade em papel", para: "Termo assinado digitalmente" },
      { de: "Notebook com quem já saiu", para: "Caso de desligamento acompanhado" },
      { de: "Garantia vencida sem ninguém ver", para: "Alerta antes do vencimento" },
      { de: "Custo de TI sem dono", para: "Custo por centro de custo" },
    ],
    etapas: ["Cadastro", "Termo", "Uso", "Desligamento", "Descarte"],
    rodape: "Do cadastro ao descarte, cada ativo com dono, custo e prazo.",
    tela: "ativosCusto" as const,
  },
} as const;
