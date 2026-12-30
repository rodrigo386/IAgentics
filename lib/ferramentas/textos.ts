import { ROTA_ICMS, ROTA_RAIO_X, ROTA_RFQ } from "./rotas";

/**
 * Textos das ferramentas gratuitas de Compras (2026-12-03). Reexportado por
 * lib/content.ts como `ferramentas` (a regra "toda string vive em content.ts"
 * vale; este arquivo existe para o content.ts não crescer mais, e NÃO deve
 * importar content.ts de volta).
 */
export const ferramentas = {
  indice: {
    meta: {
      titulo: "Ferramentas gratuitas de Compras | IAgentics",
      descricao: "Calculadora de custo líquido da Reforma Tributária, consulta de NCM, ICMS com IBS e CBS, raio-x do gasto, pedido de cotação e Diagnose de Compras. Grátis.",
    },
    kicker: "Ferramentas gratuitas",
    titulo: "Para usar hoje na sua área de Compras.",
    lead: "Calculadoras, consultas e modelos para a rotina de Compras. Grátis e sem cadastro. O raio-x, o ICMS e o pedido de cotação rodam inteiros no seu navegador.",
    abrir: "Abrir",
    itens: [
      { id: "calculadora", rota: "/reforma-tributaria-compras", etiqueta: "Reforma Tributária", titulo: "Calculadora de custo líquido", texto: "Compare cotações depois do crédito de IBS e CBS, de 2027 a 2033." },
      { id: "consulta", rota: "/consulta-ncm-cclasstrib", etiqueta: "Reforma Tributária", titulo: "Consulta de NCM", texto: "cClassTrib, redução e Imposto Seletivo por item, com a base da Receita." },
      { id: "raio-x", rota: ROTA_RAIO_X, etiqueta: "Spend", titulo: "Raio-x do gasto", texto: "Cole o relatório de compras e veja a curva ABC de fornecedores e itens, a cauda e onde consolidar." },
      { id: "icms", rota: ROTA_ICMS, etiqueta: "Reforma Tributária", titulo: "ICMS com IBS e CBS", texto: "Quanto muda o ICMS de uma compra quando IBS e CBS entram na base." },
      { id: "rfq", rota: ROTA_RFQ, etiqueta: "Cotação", titulo: "Pedido de cotação", texto: "Descreva o que precisa e receba o pedido pronto para enviar aos fornecedores." },
      { id: "diagnose", rota: "/diagnose-compras", etiqueta: "IAgentics Academy", titulo: "Diagnose de Compras", texto: "A maturidade da sua área em 7 pilares e 38 processos, com o radar no final." },
    ],
  },
  comum: {
    privacidade: "Tudo é calculado no seu navegador. Nada do que você digita ou cola é enviado ou guardado.",
    todas: "Todas as ferramentas",
    nexo: {
      titulo: "Quer agentes de IA na sua operação de Compras?",
      texto: "O Nexo compara as propostas de cada cotação, lê o seu ERP e leva a compra do pedido à ordem de compra, com aprovação por alçada.",
      cta: "Conhecer o Nexo",
      demo: "Testar o Nexo Demo",
    },
  },

  raioX: {
    meta: {
      titulo: "Raio-x do gasto: curva ABC de fornecedores | IAgentics",
      descricao: "Cole o relatório de compras e veja a curva ABC por fornecedor e por item, a cauda de fornecedores e os itens comprados de mais de um. Grátis, no navegador.",
    },
    kicker: "Spend",
    titulo: "Raio-x do gasto em um minuto.",
    lead: "Cole o relatório de compras do ERP ou envie o CSV. A ferramenta acha as colunas pelo título, soma o gasto e mostra onde ele se concentra, quantos fornecedores formam a cauda e quais itens vocês compram de mais de um.",
    entrada: {
      titulo: "1. O relatório de compras",
      instrucao: "Uma linha por compra, nota ou item de pedido. Precisa de uma coluna de fornecedor e uma de valor. Descrição do item e quantidade são opcionais e liberam mais análises.",
      colar: "Cole aqui as linhas copiadas do Excel, com o cabeçalho",
      arquivo: "Ou escolha um arquivo CSV",
      exemploProdutos: "Usar o exemplo de produtos",
      exemploServicos: "Usar o exemplo de serviços",
      limpar: "Limpar",
      analisar: "Fazer o raio-x",
      limite: (n: number) => `Até ${n.toLocaleString("pt-BR")} linhas. Arquivo Excel: salve como CSV antes, ou copie as células e cole.`,
    },
    erros: {
      vazio: "Cole o relatório com o cabeçalho na primeira linha e pelo menos uma linha de dados.",
      fornecedor: "Não achei a coluna de fornecedor. Dê ao título uma destas palavras: fornecedor, supplier, vendor, razão social ou favorecido.",
      valor: "Não achei a coluna de valor. Dê ao título uma destas palavras: valor, total, vlr, montante ou amount.",
      limite: (n: number) => `O relatório passa de ${n.toLocaleString("pt-BR")} linhas. Divida em partes ou filtre o período.`,
      semValor: "Nenhuma linha tinha fornecedor e valor positivo. Confira se a coluna de valor é a certa.",
    },
    leitura: {
      colunas: "Colunas lidas",
      fornecedor: "Fornecedor",
      item: "Item",
      valor: "Valor",
      quantidade: "Quantidade",
      descartadas: (n: number) => `${n.toLocaleString("pt-BR")} ${n === 1 ? "linha foi deixada de fora" : "linhas foram deixadas de fora"} por não ter fornecedor ou valor positivo (estornos e devoluções entram aqui).`,
    },
    resultado: {
      titulo: "2. O que o seu gasto mostra",
      indicadores: { total: "Gasto analisado", linhas: "Linhas", fornecedores: "Fornecedores", itens: "Itens diferentes" },
      mesclados: (n: number) => `${n} ${n === 1 ? "nome foi unido a outro" : "nomes foram unidos a outros"} por diferirem só em maiúscula, pontuação ou sufixo (Ltda, S/A).`,
      curvaFornecedor: "Curva ABC por fornecedor",
      curvaItem: "Curva ABC por item",
      regra: "A: os que somam os primeiros 80% do gasto. B: até 95%. C: o restante.",
      classes: { A: "Classe A", B: "Classe B", C: "Classe C" },
      colunasTabela: { posicao: "#", nome: "Nome", valor: "Valor", parte: "Parte", acumulado: "Acumulado", classe: "Classe", quantidade: "Quantidade" },
      quantosDe: (q: number, t: number) => `${q.toLocaleString("pt-BR")} de ${t.toLocaleString("pt-BR")}`,
      mostrando: (n: number, t: number) => `Mostrando os ${n} maiores de ${t.toLocaleString("pt-BR")}. A planilha completa sai no botão de baixar.`,
      baixar: "Baixar a curva em CSV",
      cauda: {
        titulo: "A cauda de fornecedores",
        texto: (q: number, pf: string, pg: string) => `${q.toLocaleString("pt-BR")} fornecedores (${pf} da base) somam só ${pg} do gasto. É onde cadastro, cotação e pagamento custam mais do que a compra vale.`,
        sem: "Nenhum fornecedor ficou na classe C neste relatório.",
      },
      varios: {
        titulo: "Itens comprados de mais de um fornecedor",
        texto: "Os dez de maior diferença. Com quantidade no relatório, mostramos o preço unitário pago a cada um e quanto sairia a menos se tudo fosse pago ao menor preço do período. É um ponto de partida para negociar, não uma promessa de economia.",
        semQuantidade: "Sem coluna de quantidade, mostramos só o valor por fornecedor.",
        nenhum: "Nenhum item apareceu com mais de um fornecedor. Se a coluna de descrição vem escrita de jeitos diferentes para o mesmo produto, padronize antes.",
        diferenca: "Diferença até o menor preço",
        precoUnit: "preço unitário",
      },
      semItem: "O relatório não trouxe coluna de descrição do item, então a curva por item e a comparação entre fornecedores ficaram de fora.",
    },
    notas: {
      titulo: "Como ler o resultado",
      itens: [
        "A curva ABC mostra concentração, não qualidade. Um fornecedor classe C pode ser crítico para a operação.",
        "A comparação de itens junta descrições iguais depois de tirar acento e pontuação. Descrições escritas de formas diferentes para o mesmo produto ficam separadas.",
        "Não classificamos o item em categoria de gasto. Isso exige ler a descrição de cada linha, o que o Nexo faz na análise de spend.",
      ],
    },
    /* A FAQ da página (2026-12-03, pedido de SEO): cada resposta repete só o que a
       própria ferramenta já diz na tela. O mesmo array alimenta o FAQPage. */
    faq: {
      titulo: "Perguntas frequentes",
      itens: [
        {
          pergunta: "O que o raio-x do gasto faz?",
          resposta:
            "Lê o relatório de compras que você cola do ERP ou envia em CSV, soma o gasto por fornecedor e por item e mostra a curva ABC, a cauda de fornecedores e os itens comprados de mais de um fornecedor.",
        },
        {
          pergunta: "Que colunas o relatório precisa ter?",
          resposta:
            "Uma de fornecedor e uma de valor. A ferramenta acha as colunas pelo título: fornecedor, supplier, vendor, razão social ou favorecido para o fornecedor, e valor, total, vlr, montante ou amount para o valor. Descrição do item e quantidade são opcionais e liberam mais análises.",
        },
        {
          pergunta: "Como a curva ABC é montada?",
          resposta:
            "A classe A reúne os fornecedores ou itens que somam os primeiros 80% do gasto, a B vai até 95% e a C é o restante. A curva mostra concentração do gasto, não a qualidade nem a criticidade de quem fornece.",
        },
        {
          pergunta: "O que é a cauda de fornecedores?",
          resposta:
            "São os fornecedores da classe C, que juntos somam uma parte pequena do gasto. É onde cadastro, cotação e pagamento custam mais do que a compra vale, e por isso é um ponto de partida para consolidar.",
        },
        {
          pergunta: "O relatório que eu colo é enviado a algum servidor?",
          resposta:
            "Não. Tudo é calculado no seu navegador, e nada do que você digita ou cola é enviado ou guardado.",
        },
      ],
    },
    exemplos: {
      produtos:
        "Fornecedor;Descrição;Quantidade;Valor total\nPapelaria Central Ltda;Papel A4 75g resma;400;11.800,00\nPAPELARIA CENTRAL;Caneta esferográfica azul;2000;3.100,00\nMega Escritório S/A;Papel A4 75g resma;600;19.200,00\nTech Suprimentos ME;Toner HP 85A;40;14.400,00\nMega Escritório S/A;Toner HP 85A;25;9.500,00\nDistribuidora Alfa;Cadeira de escritório ergonômica;30;27.000,00\nDistribuidora Alfa;Mesa de reunião 8 lugares;4;12.400,00\nMóveis Beta Ltda;Cadeira de escritório ergonômica;20;19.400,00\nClean Pro Ltda;Álcool em gel 500 ml;300;2.700,00\nLoja do Zé;Grampeador de mesa;12;540,00\nLoja do Zé;Pasta suspensa;200;980,00\nPapelaria Express;Clipes 100 un;150;420,00\nSul Embalagens;Fita adesiva 48 mm;100;610,00",
      servicos:
        "Fornecedor;Descrição;Quantidade;Valor\nLimpa Bem Serviços Ltda;Limpeza predial mensal;12;222.000,00\nBrilho Total ME;Limpeza predial mensal;6;99.000,00\nSegura Vigilância S/A;Vigilância patrimonial mensal;12;268.800,00\nConsult Alfa;Consultoria de processos hora;120;38.400,00\nConsult Beta Ltda;Consultoria de processos hora;80;28.000,00\nTreina Mais;Treinamento de liderança turma;4;19.200,00\nTI Suporte Ltda;Suporte de TI mensal;12;54.000,00\nGráfica Rápida;Impressão de material;1;7.800,00\nJardim Verde ME;Jardinagem mensal;12;14.400,00",
    },
    csvCabecalho: ["Posição", "Nome", "Valor", "Parte do gasto", "Acumulado", "Classe"],
  },

  icms: {
    meta: {
      titulo: "IBS e CBS na base de cálculo do ICMS: calculadora",
      descricao: "Veja quanto o ICMS de uma compra muda quando IBS e CBS entram na base de cálculo, com a alíquota de ICMS e o ano da transição à sua escolha. Grátis.",
    },
    kicker: "Reforma Tributária",
    titulo: "IBS e CBS na base de cálculo do ICMS: quanto muda na compra.",
    leituras: {
      titulo: "Para aprofundar",
      itens: [
        { rota: "/artigos/base-de-calculo-ibs-cbs-nota-fiscal", titulo: "Base de cálculo do IBS e da CBS na nota fiscal" },
        { rota: "/artigos/split-payment-para-compras", titulo: "Split payment: como funciona e quando começa" },
      ],
    },
    lead: "Informe o valor da mercadoria, a alíquota de ICMS e o ano. A calculadora mostra o ICMS com e sem IBS e CBS na base, a diferença em reais e a carga total da compra.",
    form: {
      titulo: "1. A operação",
      valor: "Valor da mercadoria, sem tributos (R$)",
      icms: "Alíquota do ICMS (%)",
      ano: "Ano",
      cbs: "CBS (%)",
      ibs: "IBS (%)",
      premissas: "As alíquotas de cada ano vêm da mesma tabela da calculadora de custo líquido: a CBS de 2027 parte da referência fixada pelo Senado, e os anos seguintes são estimativas. Edite se souber as da sua operação.",
      atalhos: "Alíquotas comuns",
      invalido: "Confira os números: o valor precisa ser maior que zero e as alíquotas, positivas e menores que 100%.",
      /** Debaixo do campo, depois que a pessoa sai dele. */
      valorInvalido: "Digite um valor maior que zero, como 1.500,00.",
      aliquotaInvalida: "Digite uma alíquota de 0 a 99,99. CBS e IBS somadas ficam abaixo de 100.",
    },
    resultado: {
      titulo: "2. O resultado",
      sem: "ICMS sem IBS e CBS na base",
      com: "ICMS com IBS e CBS na base",
      diferenca: "A mais de ICMS",
      diferencaPct: (p: string) => `${p} sobre o ICMS sem a inclusão`,
      ibs: "IBS",
      cbs: "CBS",
      totalSem: "Carga total, regra sem a inclusão",
      totalCom: "Carga total, regra com a inclusão",
      exemplo: (valor: string, icmsSem: string, icmsCom: string) => `Nesta compra de ${valor}, o ICMS vai de ${icmsSem} para ${icmsCom} se IBS e CBS entrarem na base.`,
      multiplica: "Multiplique pela quantidade comprada no ano: é isso que muda preço de tabela, margem e a comparação entre fornecedores.",
      /** Convite sob o resultado (2026-12-25): o mesmo texto da calculadora da Reforma. */
      demoTexto: "Quer ver uma compra andando do pedido à ordem de compra, com cotação e aprovação?",
      demoCta: "Testar o Nexo Demo",
    },
    guia: {
      titulo: "Como a conta é feita",
      itens: [
        "O ICMS é calculado por dentro: o próprio imposto faz parte da base. Sem a inclusão, ICMS = valor × a ÷ (1 − a), com a a alíquota.",
        "IBS e CBS são calculados por fora, cada um como alíquota vezes o valor da mercadoria.",
        "Com IBS e CBS na base, o ICMS é multiplicado por (1 + IBS + CBS). Esse é o único efeito que a calculadora mede.",
        "Não tratamos de créditos, de redução de alíquota por NCM, de IPI, de ISS nem do Imposto Seletivo. Para o crédito de IBS e CBS por cotação, use a calculadora de custo líquido.",
      ],
    },
    aviso: {
      titulo: "Qual regra vale?",
      texto: "Se IBS e CBS integram a base do ICMS a partir de 2027 é um tema em discussão entre fiscos estaduais, contribuintes e tribunais, e a resposta pode variar com o estado e com a decisão que a empresa tenha. A calculadora não escolhe lado: mostra as duas contas. Confirme a regra da sua operação com a contabilidade ou a consultoria tributária antes de decidir preço.",
    },
    /* A FAQ da página (2026-12-03, pedido de SEO): cada resposta repete só o que a
       própria ferramenta já diz na tela. O mesmo array alimenta o FAQPage. O exemplo
       e a pergunta sobre a base do IBS vieram das buscas do Search Console em
       2026-12-30: o exemplo é conferido em ferramentas.test.ts, e a regra tem a lei
       no artigo da base de cálculo. */
    faq: {
      titulo: "Perguntas frequentes",
      itens: [
        {
          pergunta: "O que a calculadora de ICMS com IBS e CBS mede?",
          resposta:
            "Mostra o ICMS de uma compra com e sem IBS e CBS na base de cálculo, a diferença em reais e a carga total da compra, a partir do valor da mercadoria, da alíquota de ICMS e do ano.",
        },
        {
          pergunta: "Como a conta é feita?",
          resposta:
            "O ICMS é calculado por dentro: sem a inclusão, ICMS = valor × a ÷ (1 − a), com a a alíquota. IBS e CBS são calculados por fora, cada um como alíquota vezes o valor. Com IBS e CBS na base, o ICMS é multiplicado por (1 + IBS + CBS).",
        },
        {
          pergunta: "Como fica um exemplo com ICMS de 18% em 2027?",
          resposta:
            "Em uma mercadoria de R$ 1.000,00, o ICMS por dentro é de R$ 219,51, porque ele faz parte da própria base: 18% de R$ 1.219,51. Com a CBS de 10,4% e o IBS de 0,1% na base, o ICMS passa a R$ 242,56, ou R$ 23,05 a mais.",
        },
        {
          pergunta: "O ICMS entra na base do IBS e da CBS?",
          resposta:
            "Não. De 2026 a 2032, o ICMS que incide na operação fica fora da base do IBS e da CBS (LC 214/2025, art. 12, § 2º, V). A discussão desta calculadora é a contrária: se IBS e CBS entram na base do ICMS.",
        },
        {
          pergunta: "IBS e CBS vão mesmo entrar na base do ICMS?",
          resposta:
            "É um tema em discussão entre fiscos estaduais, contribuintes e tribunais, e a resposta pode variar com o estado e com a decisão que a empresa tenha. A calculadora mostra as duas contas e não escolhe lado. Confirme a regra da sua operação com a contabilidade ou a consultoria tributária.",
        },
        {
          pergunta: "A calculadora considera crédito, IPI, ISS ou Imposto Seletivo?",
          resposta:
            "Não. Ela mede só o efeito de IBS e CBS na base do ICMS. Para o crédito de IBS e CBS por cotação, use a calculadora de custo líquido da Reforma Tributária.",
        },
        {
          pergunta: "De onde vêm as alíquotas de IBS e CBS?",
          resposta:
            "Da mesma tabela da calculadora de custo líquido. A CBS de 2027 parte da referência de 10,5% fixada pelo Senado (Resolução nº 61/2026), menos 0,1 ponto percentual. Os anos seguintes são estimativas, e você pode editar se souber as da sua operação.",
        },
      ],
    },
    ligacao: { texto: "Quer o crédito de IBS e CBS de cada cotação, até 2033?", cta: "Calculadora de custo líquido" },
  },

  rfq: {
    meta: {
      titulo: "Gerador de pedido de cotação (RFQ) | IAgentics",
      descricao: "Descreva o que você precisa comprar e receba o pedido de cotação pronto: escopo, prazos, critérios e o que a proposta deve trazer. Grátis, no navegador.",
    },
    kicker: "Cotação",
    titulo: "O pedido de cotação pronto em um minuto.",
    lead: "Descreva a necessidade e as condições. A ferramenta monta o pedido com escopo, prazos, critérios de escolha e a lista do que cada fornecedor precisa informar, para as propostas chegarem comparáveis.",
    form: {
      titulo: "1. O que você precisa comprar",
      tipo: "O que é",
      tipoProduto: "Produto",
      tipoServico: "Serviço",
      necessidade: "Necessidade",
      necessidadePlaceholder: "Ex.: 40 notebooks com 16 GB de memória, ou limpeza predial para 3 andares",
      quantidade: "Quantidade ou volume",
      prazoEntrega: "Prazo de entrega ou de início",
      local: "Local de entrega ou de execução",
      prazoProposta: "Receber as propostas até",
      pagamento: "Condição de pagamento desejada",
      pagamentoPlaceholder: "Ex.: 30 dias após a entrega",
      requisitos: "Requisitos e observações",
      requisitosPlaceholder: "Ex.: garantia mínima de 12 meses, fornecedor homologado, visita técnica antes da proposta",
      criterios: "O que mais pesa na escolha",
      empresa: "Sua empresa",
      contato: "Contato para dúvidas (nome e e-mail ou telefone)",
      opcional: "opcional",
      exemploProduto: "Preencher com exemplo de produto",
      exemploServico: "Preencher com exemplo de serviço",
      limpar: "Limpar",
      montar: "Montar o pedido",
      faltaNecessidade: "Descreva o que você precisa comprar para montar o pedido.",
    },
    criterios: {
      preco: "Menor preço",
      prazo: "Prazo de entrega",
      qualidade: "Qualidade e garantia",
      historico: "Histórico do fornecedor",
      pagamento: "Condição de pagamento",
    },
    resultado: {
      titulo: "2. O pedido, pronto para enviar",
      vazio: "Preencha ao lado e clique em “Montar o pedido”, ou use um dos exemplos para ver como fica.",
      assunto: "Assunto",
      corpo: "Mensagem",
      copiar: "Copiar o pedido",
      copiado: "Copiado",
      baixar: "Baixar em .txt",
      email: "Abrir no e-mail",
      editar: "Pode editar o texto antes de copiar ou enviar.",
      dica: "Envie o mesmo texto a todos os fornecedores. Propostas no mesmo formato são o que permite montar o mapa comparativo sem retrabalho.",
    },
    notas: {
      titulo: "Por que esse formato",
      itens: [
        "Pedir imposto destacado e regime tributário já na cotação evita comparar preços com e sem tributos, que é o erro mais comum na Reforma Tributária.",
        "Critérios avisados antes deixam a escolha defensável: o fornecedor sabe como será avaliado e a decisão fica registrada.",
        "O texto é montado por modelo, sem IA e sem enviar o que você escreveu a nenhum servidor.",
      ],
    },
    /* A FAQ da página (2026-12-03, pedido de SEO): cada resposta repete só o que a
       própria ferramenta já diz na tela. O mesmo array alimenta o FAQPage. */
    faq: {
      titulo: "Perguntas frequentes",
      itens: [
        {
          pergunta: "O que é um pedido de cotação (RFQ)?",
          resposta:
            "É o texto que a empresa envia aos fornecedores dizendo o que quer comprar, em que prazo e com que condições, para receber propostas que possam ser comparadas.",
        },
        {
          pergunta: "O que o pedido gerado traz?",
          resposta:
            "Escopo, prazos, condições, critérios de escolha e a lista do que cada fornecedor precisa informar. Para produto, entram preço com tributos destacados, regime tributário, marca, modelo, NCM, prazo, frete, garantia, validade e pagamento. Para serviço, escopo, preço, regime tributário, NBS, prazo, equipe e nível de serviço.",
        },
        {
          pergunta: "Por que pedir o imposto destacado e o regime tributário na cotação?",
          resposta:
            "Para não comparar preços com e sem tributos, que é o erro mais comum na Reforma Tributária. Com o regime tributário do fornecedor na proposta, a comparação sai no mesmo critério.",
        },
        {
          pergunta: "Por que avisar os critérios de escolha no pedido?",
          resposta:
            "O fornecedor sabe como será avaliado e a decisão fica registrada. Os critérios entram no pedido na ordem em que serão considerados.",
        },
        {
          pergunta: "O texto é feito por IA? O que eu escrevo sai do navegador?",
          resposta:
            "Não é IA: o texto é montado por modelo, no seu navegador, e o que você escreve não é enviado a nenhum servidor. Você pode editar o resultado antes de copiar, baixar ou abrir no e-mail.",
        },
      ],
    },
    modelo: {
      assunto: (necessidade: string) => `Pedido de cotação: ${necessidade}`,
      abertura: (empresa: string) => (empresa ? `Prezados, a ${empresa} solicita cotação para o item abaixo.` : "Prezados, solicitamos cotação para o item abaixo."),
      secoes: {
        precisamos: "O que precisamos",
        necessidade: "Descrição",
        quantidade: "Quantidade ou volume",
        local: "Local",
        prazos: "Prazos",
        entrega: "Entrega ou início",
        propostas: "Envio da proposta até",
        condicoes: "Condições",
        pagamento: "Pagamento desejado",
        requisitos: "Requisitos e observações",
        avaliacao: "Como vamos avaliar",
        proposta: "O que a proposta precisa trazer",
        fecho: "Contato",
      },
      avaliacaoNota: "Os critérios abaixo estão na ordem em que vamos considerá-los.",
      listaProduto: [
        "Preço unitário e total, com os tributos destacados (ICMS, IPI e, quando houver, IBS e CBS)",
        "Regime tributário da empresa (Simples Nacional, Lucro Presumido ou Lucro Real)",
        "Marca, modelo e código NCM do item cotado",
        "Prazo de entrega a partir da confirmação do pedido",
        "Frete e a condição (CIF ou FOB)",
        "Garantia e assistência técnica",
        "Validade da proposta",
        "Condição de pagamento",
      ],
      listaServico: [
        "Escopo do que será entregue e do que fica fora dele",
        "Preço total ou por unidade (hora, mês, visita), com os tributos destacados (ISS e, quando houver, IBS e CBS)",
        "Regime tributário da empresa (Simples Nacional, Lucro Presumido ou Lucro Real)",
        "Código NBS ou item da lista de serviços",
        "Prazo de início e duração",
        "Equipe e experiência em serviço parecido",
        "Nível de serviço e penalidades por descumprimento",
        "Validade da proposta",
        "Condição de pagamento",
      ],
      fechoTexto: "Agradecemos a atenção e ficamos à disposição para esclarecer qualquer dúvida.",
      naoInformado: "A combinar",
    },
    exemplos: {
      produto: {
        tipo: "produto",
        necessidade: "40 notebooks com processador de 12ª geração ou superior, 16 GB de memória e SSD de 512 GB",
        quantidade: "40 unidades",
        prazoEntrega: "Até 30 dias após o pedido",
        local: "Jundiaí/SP, matriz da empresa",
        pagamento: "30 dias após a entrega",
        requisitos: "Garantia mínima de 12 meses no local. Sistema operacional licenciado.",
        criterios: ["preco", "prazo", "qualidade"],
        empresa: "",
        contato: "",
      },
      servico: {
        tipo: "servico",
        necessidade: "Limpeza e conservação predial de 3 andares, com 2 auxiliares em período integral",
        quantidade: "12 meses, 2 profissionais",
        prazoEntrega: "Início em até 15 dias após a assinatura",
        local: "Jundiaí/SP, matriz da empresa",
        pagamento: "Mensal, 30 dias após a medição",
        requisitos: "Fornecedor com visita técnica prévia e certidões em dia. Uniforme e materiais por conta do contratado.",
        criterios: ["preco", "historico", "pagamento"],
        empresa: "",
        contato: "",
      },
    },
  },
} as const;
