/**
 * Textos das imagens de compartilhamento (2026-12-30, item 22 da análise do
 * Jesse): o que aparece no cartão quando alguém cola o link de uma página no
 * WhatsApp, no LinkedIn ou no Slack. Uma por página; os artigos usam o próprio
 * título. O desenho está em lib/og/desenho.tsx e a rota em app/og/.
 *
 * Só textos: os números dos cartões das ferramentas saem do código de cada
 * ferramenta (lib/og/paginas.ts). Reexportado por content.ts; NÃO importe
 * content.ts daqui.
 */
export const imagensOg = {
  nexoCompras: { rotulo: "Nexo Compras", titulo: "Do pedido à ordem de compra, com agentes de IA" },
  nexoAtivos: { rotulo: "Nexo Gestão de Ativos", titulo: "O inventário de TI sempre em dia, com agentes de IA" },
  nexoDemo: {
    pt: { rotulo: "Nexo Demo", titulo: "Teste o Nexo com as suas mãos, sem cadastro" },
    en: { rotulo: "Nexo Demo", titulo: "Try Nexo yourself, with no sign-up" },
  },
  academy: {
    pt: { rotulo: "IAgentics Academy", titulo: "Capacitação em IA para times e lideranças" },
    en: { rotulo: "IAgentics Academy", titulo: "AI training for teams and leaders" },
  },
  cursos: { rotulo: "Cursos", titulo: "Mais de 300 horas de IA aplicada aos negócios" },
  artigos: { rotulo: "Artigos", titulo: "IA em Compras e gestão de gastos, na prática" },
  ferramentas: {
    indice: { rotulo: "Ferramentas gratuitas", titulo: "Para usar hoje na sua área de Compras" },
    calculadora: {
      rotulo: "Ferramenta gratuita",
      titulo: "Calculadora da Reforma Tributária para Compras",
      exemplo: (ano: number) => `Fornecedor do regime regular, em ${ano}`,
      linhas: ["Total da nota", "Crédito de IBS e CBS", "Custo líquido"],
    },
    consulta: {
      rotulo: "Ferramenta gratuita",
      titulo: "Consulta de cClassTrib por NCM",
      exemplo: "Sabão de toucador",
      linhas: ["NCM", "cClassTrib", "Redução de IBS e CBS"],
    },
    icms: {
      rotulo: "Ferramenta gratuita",
      titulo: "IBS e CBS na base de cálculo do ICMS",
      exemplo: (valor: string, icms: number, ano: number) => `Compra de ${valor}, ICMS de ${icms}%, em ${ano}`,
      linhas: ["ICMS sem IBS e CBS na base", "ICMS com IBS e CBS na base", "A mais de ICMS"],
    },
    raioX: {
      rotulo: "Ferramenta gratuita",
      titulo: "Raio-x do gasto: a curva ABC em um minuto",
      exemplo: "Curva ABC por fornecedor",
      linhas: [["Classe A", "até 80% do gasto"], ["Classe B", "até 95%"], ["Classe C", "o restante"]],
    },
    pedido: {
      rotulo: "Ferramenta gratuita",
      titulo: "O pedido de cotação pronto em um minuto",
      exemplo: "O que o pedido leva",
      linhas: ["Escopo e quantidade", "Prazos", "Critérios de escolha", "O que a proposta deve trazer"],
    },
    diagnose: { rotulo: "Diagnose de Compras", titulo: "Qual é a maturidade da sua área de Compras?", exemplo: "Autoavaliação gratuita" },
  },
} as const;
