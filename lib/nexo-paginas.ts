/**
 * As páginas do Nexo, uma por produto (2026-12-03). O Rodrigo viu três
 * cenários para a /nexo, escolheu o 3 ("a conta para o diretor": a dor e a
 * conta primeiro, capa escura) e decidiu: "vamos ter que criar 2 páginas, uma
 * para Compras e outra para Gestão de Ativos, aí na página inicial incluímos
 * os 2 + Academy na solução", "sem inglês, promove só Compras e a home por
 * enquanto".
 *
 * NO AR: `compras` (/nexo/compras) e `home` (os três cartões da home).
 * `gestaoAtivos` está no ar em /nexo/gestao-de-ativos desde 2026-12-03 (era prévia).
 *
 * Os fatos de Compras vêm do que a /nexo já publicava (nexoPage em
 * content.ts). Reexportado por content.ts; NÃO importe content.ts daqui.
 */
export const nexoPaginas = {
  meta: {
    titulo: "Nexo Compras: IA do pedido à ordem de compra",
    og: "Nexo Compras · IAgentics",
    descricao: "Agentes de IA no processo de compras: requisição, cotação, mapa comparativo, aprovação por alçada e ordem de compra, dentro do ambiente da sua empresa.",
  },
  cta: { demo: "Testar o Nexo Demo", contato: "Vamos conversar" },
  /* Desde 2026-12-03 TODAS as telas são do sistema real (pedido do Rodrigo:
     "não use as telas da /demo, use as do sistema real"); as `demo-*` saíram.
     `compras-*` e `ativos-*` vieram do
     ambiente de homologação do Nexo no Desk Manager (2026-12-03), recortadas
     para ficar só a área de trabalho. Tudo com dados de demonstração. */
  telas: {
    mia: { src: "/nexo/telas/compras-mia-v1.jpg", w: 1600, h: 1000, alt: "Nexo Compras: a tela inicial da MIA, com as requisições e cotações em aberto, os alertas e a fila por categoria." },
    abrir: { src: "/nexo/telas/compras-abrir-v1.jpg", w: 1600, h: 1000, alt: "Nexo Compras: formulário de nova requisição de compra, com o resumo ao lado." },
    cotacoes: { src: "/nexo/telas/compras-cotacoes-v2.jpg", w: 1600, h: 1000, alt: "Nexo Compras: as cotações em cartões, com a etapa, as respostas dos fornecedores, o valor estimado e o prazo de cada uma." },
    spend: { src: "/nexo/telas/compras-spend-v1.jpg", w: 979, h: 581, alt: "Nexo Compras: Spend Análise com o gasto total, a parte comprada sem cotação, o gasto por mês, por categoria e por unidade." },
    sala: { src: "/nexo/telas/compras-sala-v1.jpg", w: 863, h: 280, alt: "Nexo Compras: Sala de Comando com valor comprado, saving realizado, compras fora do processo e cotações dentro do prazo." },
    ativosCusto: { src: "/nexo/telas/ativos-custo-v1.jpg", w: 1076, h: 641, alt: "Nexo Gestão de Ativos: custo mensal por centro de custo, com colaboradores, equipamentos, orçamento e termos pendentes." },
    ativosDesligamento: { src: "/nexo/telas/ativos-desligamento-v1.jpg", w: 1076, h: 641, alt: "Nexo Gestão de Ativos: casos de desligamento com prazo, equipamentos recebidos, cobranças e valor em risco." },
    ativosLeasing: { src: "/nexo/telas/ativos-leasing-v1.jpg", w: 1076, h: 515, alt: "Nexo Gestão de Ativos: contratos de leasing com vigência, mensalidade, fim de ciclo e garantias a vencer." },
    ativosInsights: { src: "/nexo/telas/ativos-insights-v1.jpg", w: 1076, h: 641, alt: "Nexo Gestão de Ativos: recomendações da IA com urgência, impacto estimado e ação sugerida." },
    legenda: "Telas do Nexo, com dados de demonstração.",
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
      /* Capa A (2026-12-03, escolha do Rodrigo entre três prévias): manchete
         de três verbos, a pergunta de antes abrindo o texto de apoio, três
         telas reais em perspectiva e avisos do que o agente faz. Os avisos
         descrevem coisas que o produto faz; nada de número de economia. */
      titulo: ["Peça.", "Compare.", "Aprove."],
      texto: "Quanto custa comprar do jeito que sua empresa compra hoje? Requisição por e-mail, cotação em planilha, aprovação parada na caixa de alguém. O Nexo põe agentes de IA para fazer esse trabalho, dentro do seu ambiente.",
      telas: ["mia", "cotacoes", "spend"],
      avisos: ["MIA preencheu a requisição", "Aprovação enviada ao gestor", "3 propostas na comparação"],
    },
    /* O filme da capa (2026-12-03, opção 1 de três, escolha do Rodrigo).
       `avisos` e `digitado` aparecem DENTRO do filme (remotion/nexo-filmes,
       `nexo-capa`): mudou, renderize. Um aviso por ato, na ordem dos verbos. */
    heroFilme: {
      src: "/nexo/nexo-capa-v2.mp4",
      label: "Vídeo sem som do Nexo Compras em uso: a requisição é escrita, a proposta aparece no mapa comparativo e o vencedor segue para aprovação.",
      digitado: "Licença Microsoft 365 Business Standard",
      avisos: ["Requisição conferida", "Melhor preço no mapa comparativo", "Enviado para aprovação"],
    },
    sinais: {
      titulo: "Por que implementar o Nexo Compras em sua empresa",
      itens: [
        "A requisição chega por e-mail e se perde no caminho",
        "A cotação vive em planilha, uma versão por pessoa",
        "O fornecedor responde por WhatsApp, fora do mapa comparativo",
        "A aprovação fica parada na caixa de alguém",
        "A compra sai do processo e não deixa rastro",
        "O saving existe, mas ninguém consegue provar",
      ],
    },
    /* Fora da página desde 2026-12-03 (pedido do Rodrigo: "tira a seção O que
       muda, deixa só os sinais"); guardado. */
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
    },
    clientes: "Empresas que utilizam soluções IAgentics",
    fluxo: { legenda: "Telas do Nexo, com dados de demonstração." },
    /* PRÉVIA (/preview/nexo-compras, 2026-12-03): dois blocos novos, ideia
       tirada da página da dgenny (ganhos por perfil; a reforma como gancho).
       Cada frase dos perfis descreve o que a pessoa faz no Nexo Demo. */
    /* Os sinais e os perfis em tom de guerrilha (prévia, pedido do Rodrigo:
       "use o marketing de guerrilha nas seções por que implementar e o que
       muda para quem usa"). O título dos sinais é o que ele ditou. Cada
       frase parte de uma dor que a página já descrevia; a segunda metade
       dos perfis descreve o que a pessoa faz no Nexo Demo. */
    sinaisGuerra: {
      titulo: "Por que implementar o Nexo Compras em sua empresa",
      /* `nexo` (2026-12-03, pedido do Rodrigo: "inclua o que o Nexo faz que
         resolve aquela dor"): o que o produto faz, como está no Nexo Demo e
         na seção de gastos. Sem número de resultado. */
      rotuloNexo: "Com o Nexo",
      itens: [
        { forte: "Sua requisição mora numa caixa de e-mail.", resto: "E some lá.", nexo: "Rastreio total da requisição de Compras, do começo ao fim, com status automático, consultado por e-mail ou pelo portal." },
        { forte: "Sua cotação tem sete versões.", resto: "Ninguém sabe qual vale.", nexo: "Cada cotação tem um registro só, com as propostas, o histórico e a etapa em que está." },
        { forte: "Seu fornecedor negocia pelo WhatsApp.", resto: "O mapa comparativo nunca viu a proposta.", nexo: "O fornecedor responde pelo Portal do Fornecedor, por um link no e-mail, e a proposta cai direto no mapa comparativo." },
        { forte: "Sua aprovação está parada.", resto: "Na caixa de alguém que saiu de férias.", nexo: "A aprovação segue a alçada de compra e fica à vista: com quem está, desde quando e por quê." },
        { forte: "Compraram por fora do processo.", resto: "Você descobre quando a nota fiscal chega.", nexo: "A Spend Análise mostra o que foi comprado sem cotação, por categoria e por unidade." },
        { forte: "Seu saving existe no PowerPoint.", resto: "O financeiro não acredita nele.", nexo: "O saving sai das cotações registradas, e a Sala de Comando põe o realizado contra a meta." },
      ],
    },
    perfis: {
      titulo: "O que muda para cada pessoa",
      rotuloNexo: "Com o Nexo",
      itens: [
        { papel: "Quem pede", golpe: "Para de correr atrás do comprador.", texto: "Escreve o que precisa em texto livre. A MIA monta a requisição, avisa o que falta e mostra em que etapa o pedido está." },
        { papel: "Quem compra", golpe: "Para de copiar proposta para planilha.", texto: "As propostas chegam pelo Portal do Fornecedor e caem sozinhas no mapa comparativo, com a sugestão da MIA para cada item." },
        { papel: "Quem aprova", golpe: "Para de aprovar no escuro.", texto: "Aprova pela alçada, com as propostas, o histórico da compra e o motivo de a decisão ser dele na mesma tela." },
        { papel: "Quem dirige", golpe: "Para de esperar o relatório do mês.", texto: "A Spend Análise e a Sala de Comando mostram, no dia, o gasto por categoria e por unidade e o que foi comprado sem cotação." },
      ],
    },
    /* Reports em tempo real (2026-12-03, pedido do Rodrigo: "nova seção de
       Reports em tempo real e faça um vídeo mostrando a análise de gastos e o
       painel em funcionamento, marketing de guerrilha falando de como isso
       pode ajudar a encontrar savings"). As quatro perguntas são os capítulos
       do filme (remotion/nexo-filmes, `nexo-reports`): mudou uma, renderize.
       Nenhum número de economia: os números das telas são de demonstração. */
    reports: {
      /* Título ditado pelo Rodrigo no mesmo dia; o rótulo "Reports em tempo
         real" e a manchete anterior saíram. `frase` abre o filme. */
      titulo: "Gestão de Gastos em tempo real",
      frase: "Gestão de Gastos em tempo real",
      itens: [
        { pergunta: "Quanto do seu gasto saiu sem cotação?", texto: "A Spend Análise mostra na hora o que foi comprado direto, sem concorrência. É por aí que se começa a procurar saving." },
        { pergunta: "Onde o seu dinheiro está concentrado?", texto: "Categoria por categoria, unidade por unidade. O que cresceu de um semestre para o outro aparece sozinho." },
        { pergunta: "Quantos fornecedores levam 80% do gasto?", texto: "A curva mostra a concentração e a cauda longa: centenas de fornecedores pequenos que ninguém negocia." },
        { pergunta: "Seu saving bate a meta ou só o PowerPoint?", texto: "A Sala de Comando põe valor comprado, saving realizado e compras fora do processo contra a meta." },
      ],
      video: {
        src: "/nexo/nexo-reports-v2.mp4",
        label: "Vídeo sem som do Nexo Compras: a Spend Análise por visão geral, categorias e fornecedores, e a Sala de Comando com os indicadores contra a meta.",
      },
      /* O segundo filme da seção (pedido do Rodrigo: "grave o painel montando
         o report customizado"; "coloca junto com o atual"): capturas reais
         do Painel enquanto a MIA monta o modelo "Visão executiva". `frase` e
         `pronto` aparecem dentro do filme: mudou, renderize. */
      painel: {
        titulo: "Peça o relatório. A MIA monta na sua frente.",
        texto: "Você escolhe um modelo ou descreve o que quer ver. A MIA põe os números e os gráficos na lousa, e você ajusta métrica, agrupamento e cor.",
        frase: "Montando a visão executiva de compras",
        pronto: "Painel pronto. Sem planilha, sem esperar o mês fechar.",
        src: "/nexo/nexo-painel-v1.mp4",
        label: "Vídeo sem som: a assistente MIA monta um painel de gastos no Nexo, com indicadores, gasto por mês e gasto por categoria.",
      },
    },
    /* Concorrência em tom de guerrilha (prévia, 2026-12-03, pedido do
       Rodrigo: "seja agressivo na parte de concorrência e diferenciais,
       marketing de guerrilha"). Os fatos são os do comparativo que a página
       já publicava (pitch Hacktown, slide 12). Duas travas continuam: nenhum
       concorrente pelo nome e nada de "única". A linha da ISO virou pergunta:
       afirmar que nenhum SaaS tem a certificação seria falso. */
    guerra: {
      eyebrow: "Concorrência e diferenciais",
      titulo: ["Seu SaaS de Compras cobra licença", "para o seu time continuar trabalhando."],
      texto: "Eles vendem software e uma implantação de 12 a 18 meses. Nós entregamos agentes operando em 90 dias, dentro do seu ambiente.",
      colunas: ["SaaS de Compras", "Nexo Compras"],
      linhas: [
        { criterio: "A conta", eles: "Licença anual antes do primeiro resultado", nos: "Sem licença de plataforma" },
        { criterio: "Seus dados", eles: "Na base do fornecedor, fora da sua empresa", nos: "No seu ERP e no seu servidor" },
        { criterio: "O prazo", eles: "12 a 18 meses de implantação", nos: "Agente operando em 90 dias" },
        { criterio: "Quem trabalha", eles: "Seu time, em mais um sistema para aprender", nos: "Os agentes, na plataforma que o time já usa" },
        { criterio: "O resultado", eles: "ROI não demonstrado", nos: "Horas de trabalho manual a menos" },
        { criterio: "A segurança", eles: "Pergunte se eles têm", nos: "ISO/IEC 27001 certificada" },
      ],
      perguntas: {
        titulo: "Cinco perguntas para fazer ao seu fornecedor antes de renovar",
        itens: [
          "Onde ficam os meus dados de compra, e quem mais tem acesso a eles?",
          "Quanto eu pago antes de ver o primeiro resultado?",
          "Em quantos meses o primeiro processo roda sem o meu time empurrar?",
          "Quantas horas de trabalho manual vocês tiraram de uma empresa como a minha?",
          "Posso testar o produto hoje, sem marcar reunião?",
        ],
        fecho: "Nós respondemos as cinco. A última você resolve agora.",
      },
    },
    /* Lista do Rodrigo (2026-12-03): "SAP, Oracle, TOTVS, Sankya". A marca se
       escreve Sankhya. Logos oficiais (SAP, Oracle e TOTVS do Wikimedia Commons; Sankhya do
       site dela), convertidos para PNG, sem recolorir. */
    erps: {
      eyebrow: "Integrações",
      titulo: "Integra ao ERP que sua empresa já usa",
      itens: [
        { nome: "SAP", src: "/erps/sap-v1.png", w: 606, h: 300 },
        { nome: "Oracle", src: "/erps/oracle-v1.png", w: 800, h: 104 },
        { nome: "TOTVS", src: "/erps/totvs-v1.png", w: 800, h: 229 },
        { nome: "Sankhya", src: "/erps/sankhya-v1.png", w: 800, h: 181 },
      ],
    },
  },

  /** Gestão de Ativos, escrita a partir do módulo que roda no Desk Manager
   *  (ambiente de homologação, demonstração com dados fictícios, visto em
   *  2026-12-03): inventário de TI (CMDB), custo por centro de custo, termos,
   *  desligamento e recolhimento, leasing e garantias, alertas e insights da
   *  IA. Cada linha abaixo descreve uma tela que existe lá. */
  gestaoAtivos: {
    meta: {
      titulo: "Nexo Gestão de Ativos: inventário de TI com IA",
      og: "Nexo Gestão de Ativos · IAgentics",
      descricao: "Inventário de TI vivo, termos assinados, desligamento e recolhimento, leasing e garantias, com agentes de IA que cobram, alertam e recomendam.",
    },
    hero: {
      eyebrow: "Nexo Gestão de Ativos",
      titulo: ["Cadastre.", "Acompanhe.", "Recolha."],
      telas: ["ativosCusto", "ativosDesligamento", "ativosInsights"],
      avisos: ["Equipamento recolhido", "Garantia vence em 30 dias", "Linha sem uso detectada"],
      texto: "Sua empresa sabe com quem está cada equipamento? Notebook com quem já saiu da empresa, linha móvel sem uso, garantia vencida sem ninguém ver. O Nexo Gestão de Ativos mantém o inventário de TI vivo e põe agentes de IA para cobrar, alertar e recomendar.",
    },
    /* O filme da capa (2026-12-03, pedido do Rodrigo: "faça o mesmo com
       gestão de ativos"). `avisos` aparecem DENTRO do filme (`nexo-capa-ativos`):
       mudou, renderize. Um por ato, na ordem dos verbos; cada um repete o
       que a tela daquele ato mostra. */
    heroFilme: {
      src: "/nexo/nexo-capa-ativos-v1.mp4",
      label: "Vídeo sem som do Nexo Gestão de Ativos em uso: o inventário por centro de custo, um contrato de leasing perto do fim e um recolhimento atrasado.",
      avisos: ["24 termos pendentes de assinatura", "Leasing termina em 56 dias", "Recolhimento atrasado há 8 dias"],
    },
    sinais: {
      titulo: "Por que implementar o Nexo Gestão de Ativos em sua empresa",
      itens: [
        "O inventário está numa planilha conferida uma vez por ano",
        "O notebook continua com quem já saiu da empresa",
        "O termo de responsabilidade está em papel, numa gaveta",
        "A garantia e o leasing vencem sem aviso",
        "A linha móvel sem uso segue sendo paga todo mês",
        "O custo de TI não tem dono",
      ],
    },
    /* Fora da página desde 2026-12-03 (pedido do Rodrigo: "tira a seção O que
       muda, deixa só os sinais"); guardado. */
    antesDepois: {
      eyebrow: "O que muda",
      titulo: "O controle dos ativos, sem a planilha",
      colunas: ["Hoje", "Com o Nexo"],
      linhas: [
        { antes: "Inventário em planilha, conferido uma vez por ano", depois: "Inventário único de computadores, celulares, linhas, impressoras e softwares" },
        { antes: "Equipamento fica com quem foi desligado", depois: "O agente detecta o desligamento, abre o caso, cobra e acompanha o recolhimento" },
        { antes: "Termo de responsabilidade em papel", depois: "Termo assinado digitalmente e ligado ao equipamento" },
        { antes: "Garantia e leasing vencem sem aviso", depois: "Alertas de garantia e de fim de ciclo do leasing" },
        { antes: "Custo de TI sem dono", depois: "Custo mensal por centro de custo e por colaborador" },
      ],
    },
    video: {
      eyebrow: "Em 34 segundos",
      titulo: "O Nexo Gestão de Ativos por dentro",
      src: "/nexo/nexo-ativos-passos-v2.mp4",
      label: "Vídeo sem som do Nexo Gestão de Ativos: custo por área, desligamento e recolhimento, leasing e garantias, e as recomendações da IA.",
    },
    /* O segundo filme da página (2026-12-03, pedido do Rodrigo: "faça o mesmo
       na página de gestão de ativos", depois do filme da MIA montando o painel
       em Compras). O módulo de Ativos não tem construtor de painel; o
       equivalente é o copiloto respondendo sobre o inventário. Cinco capturas
       reais da aba Copiloto (homologação, dados fictícios; lá o copiloto
       responde por regras, e o quadro mostra esse aviso). `frase` e `pronto`
       aparecem dentro do filme: mudou, renderize (`nexo-copiloto`). */
    copiloto: {
      titulo: "Pergunte. O copiloto responde na sua frente.",
      texto: "Quantos notebooks estão parados no estoque? Quanto vale o que ficou com quem saiu da empresa? Quantas linhas ninguém usa? O copiloto consulta o inventário e responde na hora, dentro do que o seu papel pode ver.",
      frase: "Perguntando ao copiloto do inventário",
      pronto: "Quatro respostas. Nenhuma planilha aberta.",
      src: "/nexo/nexo-copiloto-v1.mp4",
      label: "Vídeo sem som: o copiloto do Nexo Gestão de Ativos responde quantos notebooks há em estoque, o valor em risco com desligados, as garantias vencendo e as linhas sem uso.",
    },
    telas: {
      eyebrow: "O produto",
      titulo: "O que tem dentro",
      itens: [
        { tela: "ativosCusto", nome: "Colaboradores e custo", texto: "Quanto cada área custa por mês em equipamentos, linhas e serviços, com o orçamento e os termos pendentes." },
        { tela: "ativosDesligamento", nome: "Desligamento e recolhimento", texto: "O agente acompanha cada caso até o equipamento voltar ao estoque e mostra o valor em risco." },
        { tela: "ativosLeasing", nome: "Leasing e garantias", texto: "Contratos, mensalidades, fim de ciclo e garantias a vencer em um lugar só." },
        { tela: "ativosInsights", nome: "IA: insights e copiloto", texto: "Recomendações com impacto estimado, como linhas sem uso e contratos perto do fim. Nenhum dado pessoal sai do ambiente." },
      ],
    },
    /* A FAQ da página (2026-12-03, pedido de SEO): cada resposta repete só o que
       a própria página e a descrição já afirmam, sem número novo. O mesmo array
       alimenta o FAQPage (faqJsonLd), como nas outras páginas. */
    faq: {
      eyebrow: "Perguntas frequentes",
      titulo: "O que perguntam sobre o Nexo Gestão de Ativos",
      itens: [
        {
          pergunta: "O que é o Nexo Gestão de Ativos?",
          resposta:
            "É um inventário de TI com agentes de IA. Ele reúne em um só cadastro computadores, celulares, linhas, impressoras e softwares, e põe agentes para cobrar o recolhimento de equipamentos, alertar sobre garantias e leasing e recomendar ações.",
        },
        {
          pergunta: "O que acontece quando um colaborador é desligado?",
          resposta:
            "O agente detecta o desligamento, abre o caso, cobra e acompanha o recolhimento até o equipamento voltar ao estoque. A página do caso mostra o valor em risco enquanto o equipamento não volta.",
        },
        {
          pergunta: "O termo de responsabilidade pode ser assinado digitalmente?",
          resposta:
            "Pode. O termo é assinado digitalmente e fica ligado ao equipamento, no lugar do papel guardado em gaveta. A tela de custo mostra os termos pendentes de cada área.",
        },
        {
          pergunta: "O Nexo mostra quanto a TI custa por área e por pessoa?",
          resposta:
            "Mostra o custo mensal por centro de custo e por colaborador, com equipamentos, linhas e serviços, junto do orçamento e dos termos pendentes.",
        },
        {
          pergunta: "Como o Nexo avisa de garantia e leasing?",
          resposta:
            "Os contratos de leasing ficam em um lugar só, com vigência, mensalidade e fim de ciclo, e o agente alerta quando uma garantia está perto de vencer.",
        },
        {
          pergunta: "Os dados da empresa saem do ambiente dela?",
          resposta:
            "Não. Os dados ficam no ambiente do cliente, e nenhum dado pessoal sai dele.",
        },
      ],
    },
  },

  home: {
    titulo: "As soluções da IAgentics",
    /* As telas que se revezam no cartão de cada produto (a animação da home,
       2026-12-03), com o nome que aparece sobre cada uma. Sempre quatro: o
       ciclo em CSS (.palco-tela) divide o tempo em quatro partes iguais. */
    palco: {
      compras: [
        { tela: "mia", rotulo: "MIA, a assistente" },
        { tela: "abrir", rotulo: "Requisição de compra" },
        { tela: "cotacoes", rotulo: "Central de Compras" },
        { tela: "spend", rotulo: "Spend Análise" },
      ],
      ativos: [
        { tela: "ativosCusto", rotulo: "Custo por área" },
        { tela: "ativosDesligamento", rotulo: "Desligamento e recolhimento" },
        { tela: "ativosLeasing", rotulo: "Leasing e garantias" },
        { tela: "ativosInsights", rotulo: "Insights da IA" },
      ],
    },
    itens: [
      {
        id: "compras",
        nome: "Nexo Compras",
        promessa: "Do pedido à ordem de compra, com agentes de IA",
        cta: "Conhecer o Nexo Compras",
        href: "/nexo/compras",
        segundo: { rotulo: "Testar a demo", href: "/nexo/demo" },
      },
      {
        id: "ativos",
        nome: "Nexo Gestão de Ativos",
        promessa: "Ciclo de Vida dos ativos da empresa, do cadastro ao descarte",
        cta: "Conhecer o Nexo Gestão de Ativos",
        href: "/nexo/gestao-de-ativos",
        segundo: { rotulo: "Vamos conversar", href: "#contato" },
      },
    ],
  },
} as const;
