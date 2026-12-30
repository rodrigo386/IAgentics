/**
 * A copy da página "Comprar tem Nexo" (/preview/comprar-tem-nexo, 2026-12-22).
 * Pedido do Rodrigo: uma landing "excepcional e inesquecível", com o frontend
 * pensado do zero. O conceito é dele: "abandonar o excel e e-mail e ir para o
 * Nexo, usar tudo dentro dele".
 *
 * A manchete é o mecanismo: "Comprar por planilha e por e-mail não tem nexo."
 * Quando o visitante fecha a planilha e o e-mail, sobra "Comprar tem Nexo."
 * Mudou uma palavra da manchete, confira se as DUAS frases continuam de pé.
 *
 * Diz "planilha", e não o nome do programa: a Microsoft é parceira e o logo
 * dela está no rodapé. Os nomes de arquivo e assuntos de e-mail são de mentira.
 * Reexportado por content.ts; NÃO importe content.ts daqui.
 */
export const comprarTemNexo = {
  meta: {
    titulo: "Comprar tem Nexo | IAgentics",
    descricao: "Feche a planilha e o e-mail. No Nexo, sua empresa pede, cota, compara, aprova e compra em um lugar só, com agentes de IA fazendo o trabalho repetido.",
    /** A abertura fotografada em 1200 x 630. Mudou a manchete, refaça com nome novo. */
    imagem: { url: "/comprar-tem-nexo-og-v3.png", width: 1200, height: 630, alt: "Comprar por planilha e por e-mail não tem nexo." },
  },
  pular: "Ir para o conteúdo",
  topo: {
    inicio: "IAgentics, página inicial",
    rotulo: "Principal",
    links: [
      { nome: "O que entra no Nexo", href: "#dentro" },
      { nome: "Perguntas", href: "#perguntas" },
      { nome: "Vamos conversar", href: "#conversar" },
    ],
  },
  cta: { demo: "Testar o Nexo Demo", contato: "Vamos conversar" },
  /** Dito só ao leitor de tela, antes do arquivo que cada etapa aposenta. */
  antes: "Antes:",

  /** Do lado de fora: a planilha e o e-mail abertos. */
  fora: {
    titulo: "Comprar por planilha e por e-mail não tem nexo.",
    partes: { comprar: "Comprar", planilha: "por planilha", e: "e", email: "por e-mail", nao: "não", tem: "tem", ne: "ne", o: "o." },
    texto: "No Nexo, a sua equipe pede, cota, compara, aprova e compra em um lugar só. Os agentes de IA fazem o trabalho repetido, e as pessoas decidem.",
    fechar: "Fechar a planilha e o e-mail",
    planilhas: ["compras_2026_v7_FINAL (2).xlsx", "compras_2026_v6_revisado.xlsx", "compras_2026_v5_usar_esta.xlsx", "compras_2026_v4_OLD.xlsx"],
    celulas: [
      ["Fornecedor", "Preço", "Frete", "Entrega", "Total"],
      ["Prisma", "7.452,00", "incluso?", "ver WhatsApp", "#REF!"],
    ],
    emails: ["RES: RES: ENC: cotação notebooks", "RES: ENC: cotação notebooks", "ENC: cotação notebooks", "cotação notebooks"],
    conversa: ["Cc: 14 pessoas", "Bom dia, segue a v7. Favor desconsiderar a v6.", "> Alguém recebeu a proposta da Prisma?", ">> Quem aprova isso? É a terceira vez que pergunto."],
  },

  /** Do lado de dentro: a mesma manchete, sem a planilha e sem o e-mail. */
  dentro: {
    titulo: { comprar: "Comprar", tem: "tem", ne: "Ne", o: "o." },
    lido: "Comprar tem Nexo.",
    rotulo: "Do que você precisa?",
    botao: "Pedir",
    exemplo: "40 notebooks para o time de vendas, até dia 20",
    exemplos: ["400 pares de luva nitrílica", "Limpeza predial por 12 meses", "6 fretes de SP para MG"],
    experimente: "Ou experimente:",
    falta: {
      item: "A MIA não reconheceu o item. Tente um dos exemplos abaixo.",
      quantidade: "Faltou a quantidade. Escreva quantos, junto do item.",
    },
  },

  /** A compra do visitante, de ponta a ponta. `sai` é o arquivo ou e-mail que
   *  aquela etapa aposenta: aparece ao lado do título e se fecha. */
  triar: {
    titulo: "A MIA lê, separa e confere.",
    texto: "Você escreve como falaria com um colega. A assistente do Nexo monta a requisição e avisa o que falta antes de o pedido chegar a Compras.",
    sai: "formulario_requisicao_v3.docx",
    pedido: "O seu pedido",
    campos: { quantidade: "Quantidade", item: "Item", para: "Para quem", prazo: "Até quando", categoria: "Categoria" },
    vazio: "não informado",
  },
  cotar: {
    titulo: "O fornecedor responde aqui dentro.",
    texto: "O convite é um link único, sem senha e sem conta. Preço, prazo e condições entram direto no Nexo.",
    sai: "RES: RES: ENC: cotação",
    colunas: { fornecedor: "Fornecedor", unitario: "Preço unitário", entrega: "Entrega", pagamento: "Pagamento" },
    dias: (n: number) => (n === 1 ? "1 dia" : `${n} dias`),
    semResposta: "não respondeu",
  },
  comparar: {
    titulo: "A comparação já sai pronta.",
    texto: "A IA lê os anexos e pontua cada proposta por preço, prazo e condições. Quanto melhor a proposta, maior o nome.",
    sai: "mapa_comparativo_v7_FINAL (2).xlsx",
    pergunta: "Comparar por",
    criterios: { preco: "Preço", prazo: "Entrega", pagamento: "Pagamento" },
    escolher: (nome: string) => `Escolher ${nome}`,
    escolhida: "Sua escolha",
    sugerida: "Sugerida",
    acao: "Escolher",
    frente: (nome: string, criterio: string) => `${criterio}: ${nome} na frente.`,
  },
  aprovar: {
    titulo: "Quem aprova é você.",
    texto: "Os agentes chegam até aqui. O Nexo mostra as propostas, o histórico e o motivo de a decisão ser sua. A assinatura é de uma pessoa e fica registrada.",
    sai: "RES: pode aprovar? (3º lembrete)",
    resumo: (total: string, fornecedor: string) => `${total} na ${fornecedor}.`,
    /* \u00a0 segura o valor junto do R$ na quebra de linha. */
    alcada: [
      "Até R$\u00a010.000, decide o gestor da área. Nesta compra, é você.",
      "De R$\u00a010.000 a R$\u00a0100.000, decide a gerência de Compras. Nesta compra, é você.",
      "Acima de R$\u00a0100.000, decide a diretoria financeira. Nesta compra, é você.",
    ],
    rotulo: "Assine com o seu nome",
    exemplo: "Seu nome",
    botao: "Aprovar",
    erro: "Escreva o seu nome para assinar.",
    aprovado: (hora: string) => `Aprovado às ${hora}. O registro fica no histórico da compra.`,
    desfazer: "Desfazer",
  },
  comprar: {
    titulo: "A ordem sai pronta para o ERP.",
    texto: "Um clique consolida requisição, cotação e proposta vencedora. O comprador não digita o pedido de novo.",
    sai: "pedidos_para_lancar_no_ERP.xlsx",
    numero: "OC-0142",
    espera: "Falta a sua assinatura.",
    assinar: "Assinar agora",
    campos: { fornecedor: "Fornecedor", item: "Item", total: "Total", entrega: "Entrega", pagamento: "Pagamento", aprovacao: "Aprovação" },
    erps: "Integra ao ERP que a empresa já usa",
  },
  /** A compra inteira em uma linha, sempre à vista durante o percurso. */
  linha: {
    rotulo: "A sua compra, etapa por etapa",
    etapas: ["Pedido", "Triagem", "Cotação", "Comparação", "Aprovação", "Ordem"],
    cotacao: (responderam: number, convidados: number) => `${responderam} de ${convidados} responderam`,
    esperando: "Esperando você",
  },
  fecho: {
    comprou: (pedido: string) => `Você comprou ${pedido} sem abrir planilha nem e-mail.`,
    semAssinar: "Uma compra inteira, sem abrir planilha nem e-mail.",
    texto: "No Nexo Demo você faz o mesmo percurso nas telas do produto, sem cadastro.",
  },

  numeros: {
    titulo: "Por que começar por Compras",
    rotuloFonte: "Fonte:",
    itens: [
      { valor: 70, texto: "do custo total de uma empresa pode estar em gastos externos com fornecedores", fonte: "McKinsey & Company, Procurement insights (2017, 2019)" },
      { valor: 57, texto: "das horas de trabalho já podem ser automatizadas com a tecnologia atual", fonte: "McKinsey Global Institute, “Agents, robots, and us” (2025)" },
    ],
  },

  /** O que mais muda de lugar: à esquerda o arquivo que se fecha, à direita o
   *  nome no Nexo. Cada descrição repete o que /nexo/compras e
   *  /nexo/gestao-de-ativos já publicam. */
  indice: {
    titulo: "O que mais sai da planilha e do e-mail",
    colunas: { sai: "Sai", entra: "Entra no Nexo" },
    frentes: [
      {
        nome: "Nexo Compras",
        link: { nome: "Conhecer o Nexo Compras", href: "/nexo/compras" },
        itens: [
          { sai: "gastos_por_categoria_2026.xlsx", entra: "Spend Análise", texto: "O gasto por categoria e por unidade, e o que foi comprado sem cotação." },
          { sai: "saving_apresentacao_diretoria.pptx", entra: "Sala de Comando", texto: "Valor comprado, saving realizado e compras fora do processo, contra a meta." },
          { sai: "ENC: alguém tem o relatório do mês?", entra: "Painel", texto: "Você descreve o relatório e a MIA monta os números e os gráficos na sua frente." },
        ],
      },
      {
        nome: "Nexo Gestão de Ativos",
        link: { nome: "Conhecer o Nexo Gestão de Ativos", href: "/nexo/gestao-de-ativos" },
        itens: [
          { sai: "inventario_TI_conferir.xlsx", entra: "Inventário", texto: "Computadores, celulares, linhas, impressoras e softwares em um cadastro só." },
          { sai: "termo_assinado_escaneado.pdf", entra: "Termos", texto: "O termo é assinado digitalmente e fica ligado ao equipamento." },
          { sai: "RES: RES: notebook de quem saiu", entra: "Desligamento", texto: "O agente abre o caso, cobra e acompanha até o equipamento voltar ao estoque." },
        ],
      },
    ],
  },

  mudanca: {
    titulo: "O que muda na sua empresa",
    itens: [
      { forte: "90 dias", texto: "É a meta para o primeiro agente operando. O prazo de cada empresa depende do escopo e fica escrito na proposta." },
      { forte: "Seu ERP", texto: "SAP, Oracle, TOTVS e Sankhya. A ordem de compra sai pronta para o sistema que a empresa já usa." },
      { forte: "Seu servidor", texto: "Os dados da operação ficam no servidor da sua empresa. Para responder, o Nexo envia o necessário somente ao Claude, em uma instância fechada da sua empresa ou no Amazon Bedrock." },
      { forte: "Seu escopo", texto: "O Nexo tem um valor de implantação e uma assinatura mensal. Os dois dependem do escopo e vêm na proposta." },
    ],
  },

  socios: {
    titulo: "Quem constrói o Nexo veio de Compras e de tecnologia",
    /** A foto dos decks comerciais, com uso autorizado pelo Rodrigo (2026-12-22).
     *  Trocou a foto? Nome novo (-v2), `pessoas` na ordem dela e `rostos` medido
     *  de novo: é a posição de cada rosto na largura da foto, em %. */
    foto: {
      src: "/comprar-tem-nexo-socios-v1.jpg", w: 1158, h: 606,
      rostos: [20, 53.5, 76],
      alt: (nomes: string) => `Os três sócios em um sofá, com almofadas da IAgentics. Da esquerda para a direita: ${nomes}.`,
    },
    /** Na ordem da foto, da esquerda para a direita (a legenda dos decks): cada
     *  nome fica embaixo da pessoa. Nome, cargo e universidade são os do pitch
     *  de 2026-12-18 (aprovado pelo Rodrigo em 2026-12-22). */
    pessoas: [
      { nome: "Rodrigo Costa", papel: "VP Comercial", texto: "Mais de 18 anos em Procurement. Foi Diretor de Compras LATAM da Bayer." },
      { nome: "Ronaldo Bueno", papel: "CTO", texto: "Desenvolve agentes de IA e trabalha com engenharia de LLM." },
      { nome: "Jessé Guimarães", papel: "CEO",
        /* A outra empresa do currículo é concorrente no pitch, e o site não nomeia concorrente. */
        texto: "Mais de 20 anos em TI. Professor de IA na FAAP, foi CTO no SBT e na Warner Bros." },
    ],
    selo: "Time certificado pela Anthropic",
  },

  perguntas: {
    titulo: "Perguntas frequentes",
    /** Saem de `nexoPage.faq` (content.ts), já aprovadas: aqui só a escolha. */
    escolhidas: [
      "A IA aprova a compra sozinha?",
      "O fornecedor precisa criar conta ou senha para cotar?",
      "Quanto tempo leva para implantar o Nexo?",
      "Como o Nexo é cobrado?",
      "Onde ficam os dados e como o Nexo trata a LGPD?",
      "Qual IA está por trás do Nexo?",
    ],
  },

  /** A última janela do lado de fora. "Salvar" cria mais uma versão. */
  despedida: {
    titulo: (arquivo: string) => `Deseja salvar as alterações em “${arquivo}”?`,
    programa: "Planilha",
    salvar: "Salvar",
    naoSalvar: "Não salvar",
    versoes: [
      "compras_2026_v7_FINAL (2).xlsx",
      "compras_2026_v8_FINAL_agora_vai.xlsx",
      "compras_2026_v9_FINAL_de_verdade.xlsx",
      "compras_2026_v10_revisado_diretoria.xlsx",
      "compras_2026_v11_NAO_MEXER.xlsx",
      "Cópia de compras_2026_v11_NAO_MEXER (3).xlsx",
    ],
    conta: (n: number) => `Agora são ${n} versões. Qual delas vale?`,
    /** Depois de fechar tudo. */
    vazia: "Mesa limpa.",
  },

  conversar: {
    titulo: "Vamos conversar",
    texto: "Conte onde o time de Compras perde mais tempo hoje. Respondemos com um próximo passo concreto.",
    campos: {
      nome: { rotulo: "Nome", exemplo: "Como podemos te chamar" },
      email: { rotulo: "E-mail corporativo", exemplo: "voce@suaempresa.com.br" },
      mensagem: { rotulo: "Onde o time perde mais tempo", exemplo: "Cotações, contratos, análise de gastos, homologação de fornecedores" },
    },
    botao: "Vamos conversar",
    enviando: "Enviando",
    enviado: "Enviado",
    sucesso: "Mensagem recebida. Retornamos em até um dia útil.",
    erros: {
      nome: "Informe seu nome.",
      email: "Informe um e-mail válido.",
      mensagem: "Conte em uma frase onde o time perde tempo hoje.",
      envio: "Não foi possível enviar agora. Tente de novo em instantes ou chame no WhatsApp.",
    },
    whatsapp: "Ou pelo WhatsApp:",
    lgpd: { texto: "Usamos estes dados só para responder ao seu contato, conforme a LGPD. Saiba mais na", link: "Política de Privacidade", href: "/privacidade" },
  },

  rodape: {
    links: [
      { nome: "Nexo Compras", href: "/nexo/compras" },
      { nome: "Nexo Gestão de Ativos", href: "/nexo/gestao-de-ativos" },
      { nome: "Nexo Demo", href: "/nexo/demo" },
      { nome: "Academy", href: "/academy" },
      { nome: "Política de Privacidade", href: "/privacidade" },
    ],
  },
} as const;
