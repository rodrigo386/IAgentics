/**
 * SINGLE SOURCE OF COPY
 *
 * Every visible string on the site lives here, so translating the page to EN is a
 * one-file swap (an EN twin of the deck already exists as IAgentics_Clientes_V2_ENG.pptx).
 *
 * Source of truth: IAgentics_Clientes_V2.pptx (Documentos/IAgentics/PPTS).
 * Copy is taken from the deck as written. Nothing here is invented marketing.
 *
 * CTA INTENT LOCK - one label per intent, used identically everywhere:
 *   contact intent   -> "Vamos conversar"
 *   solutions intent -> "Ver as soluções"
 */

export const site = {
  name: "IAgentics",
  /* O APEX é o endereço canônico (2026-08-18). Era `www`, que não respondia:
     todo canonical/og:url do site apontava para um host morto. O www agora
     redireciona 301 para cá, então há UM endereço oficial - o que o Google
     precisa para não dividir a autoridade entre duas versões da mesma página. */
  domain: "iagentics.com.br",
  url: "https://iagentics.com.br",
  tagline: "Agentes de IA para Compras e Gestão de Gastos",
  /** O título da home na busca (2026-11-24, auditoria de SEO). "IAgentics ·
   *  tagline" dava 67 caracteres e era cortado perto dos 60 que o Google
   *  mostra; a tagline continua na manchete e no og. */
  titulo: "IAgentics · Agentes de IA para Compras e Gestão de Gastos",
  description:
    "A IAgentics coloca agentes de IA em Compras e Gestão de Gastos, integrados ao ERP que sua empresa já usa. Seus dados permanecem no servidor da sua empresa.",
} as const;

export const cta = {
  /** O Nexo Demo no menu (2026-12-22, pedido do Rodrigo): `demo` é o que se lê; `demoNome`, o nome completo. */
  demo: "Testar a demo",
  demoNome: "Testar a demo do Nexo",
  contact: "Vamos conversar",
  solutions: "Ver as soluções",
} as const;

/** 404 global (app/not-found.tsx): endereços inexistentes e códigos de
 *  certificado inválidos caem aqui — antes era o 404 cru do Next, sem marca. */
export const naoEncontrada = {
  eyebrow: "Erro 404",
  titulo: "Esta página não existe.",
  texto: "O endereço pode ter mudado ou o código digitado não confere. Verifique o link e tente de novo.",
  voltar: "Ir para o início",
} as const;

/**
 * Política de privacidade (/privacidade).
 *
 * ESTE TEXTO DESCREVE O QUE O CÓDIGO REALMENTE FAZ — foi escrito lendo o
 * schema do banco e os formulários do site, não um
 * modelo genérico. Se o comportamento mudar, o texto muda junto — foi
 * exatamente o que aconteceu em 2026-08-29, quando a plataforma de ensino saiu
 * e a política ainda declarava senha, CPF e cobrança que já não existiam:
 *
 *   - `lista_espera` guarda nome, e-mail e a data do consentimento (schema.ts)
 *   - o formulário de contato não persiste: entrega por e-mail e acabou
 *   - `page_views` agrega dia + rota, sem cookie, IP ou identificador
 *   - `entradas` agrega dia + rota + BALDE de origem (2026-09-09): o navegador
 *     manda só o hostname de quem indicou, e o servidor o reduz a uma de seis
 *     categorias antes de gravar — a URL nunca é persistida
 *
 * A URL existe também por um motivo de campo: /privacidade era a segunda
 * página mais exibida do domínio no Google (19 impressões em 7 dias) e
 * respondia 404, herança do site antigo.
 */
export const privacidade = {
  meta: {
    titulo: "Política de Privacidade",
    descricao:
      "Como a IAgentics trata dados pessoais no site e na assinatura da plataforma Solution, com o Pecege, conforme a LGPD.",
  },
  hero: {
    eyebrow: "Privacidade",
    titulo: "Política de Privacidade",
    atualizado: "Atualizada em 22 de dezembro de 2026",
    lead: "Esta página explica quais dados a IAgentics coleta, por que coleta, com quem compartilha e como você pede para removê-los. Está escrita em português direto, sem juridiquês desnecessário.",
  },
  secoes: [
    {
      titulo: "Quem é responsável pelos seus dados",
      paragrafos: [
        "A controladora dos dados pessoais tratados neste site é a IAgentics LTDA, inscrita no CNPJ sob o nº 56.920.339/0001-60, com sede na Rua Barão de Teffé, 160, conjunto 505, anexo V140, Jardim Ana Maria, Jundiaí/SP, CEP 13.208-760.",
        "Qualquer dúvida ou pedido sobre seus dados pode ser enviado pelos canais no fim desta página.",
      ],
      itens: [],
    },
    {
      titulo: "O que coletamos, e só isso",
      paragrafos: [
        "Coletamos o mínimo necessário para cada finalidade. Nada é vendido, e nada é usado para publicidade de terceiros.",
      ],
      itens: [
        {
          termo: "Formulário de contato",
          texto:
            "Nome, e-mail corporativo e a mensagem que você escreve. Servem para responder você, e chegam até nós por e-mail. Sem contato iniciado por você, não há coleta.",
        },
        {
          termo: "Assinatura da plataforma Solution",
          texto:
            "Nome, e-mail, celular, a situação de cada pagamento mensal, até quando o acesso está pago e a data em que você autorizou a cobrança e o compartilhamento com o Pecege. Servem para cobrar a mensalidade, para enviar o e-mail de boas-vindas quando o pagamento é confirmado e para o Pecege liberar e encerrar seu acesso na Solution. O CPF é pedido porque o Asaas, que emite as cobranças, exige: ele vai direto para o Asaas e não é gravado no nosso site.",
        },
        {
          termo: "Diagnose de Compras",
          texto:
            "Nome, e-mail de trabalho, empresa, cargo, WhatsApp (se você informar), seu papel na área e as notas que você dá a cada processo. Servem para a equipe da IAgentics Academy preparar o seu diagnóstico e falar com você sobre ele, e só são enviados com a sua autorização marcada. Chegam até nós por e-mail e não ficam gravados no site. Enquanto você responde, o progresso fica guardado apenas no seu navegador, para você poder parar e voltar depois; começar do zero apaga essas respostas.",
        },
        {
          termo: "Desafio Prova Real",
          texto:
            "O seu e-mail, o E-Proc que a sua empresa usa, a data e a hora da inscrição e a data de cada aceite. Servem para a seleção das bolsas pela ordem de chegada, para falar com você sobre ela e para conhecermos as ferramentas de compras de quem participa, e ficam gravados no nosso banco de dados. Conteúdos e novidades depois do desafio só chegam se você marcar a autorização opcional. Inscrições feitas até 30 de novembro de 2026 também guardam o que o formulário de então pedia: nome, WhatsApp, empresa, perfis no Instagram e no LinkedIn, o problema descrito e as autorizações marcadas.",
        },
        {
          termo: "Sorteio no Case 2026",
          texto:
            "Nome, e-mail, WhatsApp, área de atuação, empresa e cargo (se você informar), o seu número da sorte, a sua declaração de que segue a IAgentics no Instagram ou no LinkedIn e a data do aceite do regulamento. Servem para o sorteio, para enviar o seu número por e-mail e para avisar quem ganhar, e ficam gravados no nosso banco de dados. Conteúdos e novidades da IAgentics só chegam a quem marcou essa opção no cadastro.",
        },
        {
          termo: "Nexo Demo",
          texto:
            "A demonstração do Nexo abre sem cadastro. Se você preencher o cadastro opcional no fim dela, recebemos nome, e-mail, empresa, celular e, se informar, o perfil no LinkedIn, a data da sua ciência e o passo mais distante que você alcançou nela (por exemplo, se abriu a requisição ou chegou à ordem de compra). Servem para enviar o link de volta por e-mail e para o contato comercial da IAgentics, e ficam gravados no nosso banco de dados. O que você digita e clica dentro da demonstração fica só no seu navegador: os dados dela são fictícios.",
        },
        {
          termo: "Buscador de fornecedores",
          texto:
            "Na busca, o texto que você digita sobre o item (por exemplo, \"parafuso sextavado M8\"), o estado, o município e o valor de referência da compra, sem o seu nome ou e-mail. Para liberar mais resultados, a lista em CSV e a RFQ, pedimos nome, e-mail corporativo, empresa e, se você informar, cargo e telefone, o que você buscava e a data da sua autorização. Servem para fazer a busca, liberar a ferramenta e para a IAgentics falar com você sobre Compras, e os cadastros ficam gravados no nosso banco de dados. As empresas mostradas vêm da base aberta do CNPJ, publicada pela Receita Federal, e as sanções, do Portal da Transparência e do Cadastro de Empregadores: são dados públicos de pessoas jurídicas, e o telefone e o e-mail de empresário individual e de MEI nunca são exibidos.",
        },
        {
          termo: "Calculadora da Reforma Tributária",
          texto:
            "Enquanto você calcula, nada sai do seu navegador. Se você pedir o comparativo por e-mail, recebemos seu nome, e-mail de trabalho, empresa e cargo (se informar), o cenário que você calculou e a data da sua autorização, e, se marcar, o pedido de aviso sobre as alíquotas. Servem para enviar o comparativo e para a IAgentics falar com você sobre Compras e Reforma Tributária, e ficam gravados no nosso banco de dados. Se você pedir para ser avisado quando a regra mudar, gravamos só o seu e-mail, a data e de onde veio o pedido, para mandar esses avisos; para sair, responda o e-mail.",
        },
        {
          termo: "Lista de espera e compras avulsas anteriores",
          texto:
            "Quem entrou na lista de espera do lançamento (até outubro de 2026) ou comprou um curso avulso tem os dados informados naquela ocasião guardados para histórico, com o mesmo cuidado. Não há mais inscrição na lista nem venda avulsa.",
        },
        {
          termo: "Medição de visitas do site",
          texto:
            "Contamos quantas visitas cada página pública recebe por dia. Esse contador registra apenas a data e o endereço da página — sem cookie, sem endereço IP e sem qualquer identificador de pessoa.",
        },
        {
          termo: "De onde você chegou",
          texto:
            "Na primeira página de cada visita, registramos o TIPO de site que trouxe você — busca, rede social, assistente de IA, indicação de outro site, ou nenhum. Seu navegador nos envia apenas o domínio de quem indicou (por exemplo, google.com), nunca o endereço completo nem o termo que você pesquisou, e esse domínio vira categoria antes de ser gravado. É a categoria que fica; o domínio, não.",
        },
        {
          termo: "O que acontece nas páginas de cursos, do Desafio e do Nexo Demo",
          texto:
            "Nas páginas de cursos, do Desafio Prova Real, da calculadora da Reforma Tributária e do Nexo Demo, contamos algumas ações para saber onde a página precisa melhorar: quantas vezes alguém rola até a metade ou até o fim, clica em assinar, em participar ou em comparar cotações, monta uma comparação (sem guardar os valores), começa ou envia o formulário, é levado à fatura, conclui a inscrição ou o cadastro, começa ou termina a demonstração ou volta para ela. Na consulta de NCM, contamos quantas vezes alguém clica no convite para a demonstração. Nos formulários da assinatura, do Desafio e do Nexo Demo, contamos também qual campo obrigatório impediu o envio e o motivo de um envio recusado (por exemplo, e-mail inválido); no da assinatura, contamos ainda em quais campos a pessoa tocou. Em nenhum deles guardamos o que foi digitado. Cada ação vira só mais um no total do dia: não guardamos quem fez, o que foi digitado, nem nada que identifique você ou o seu navegador.",
        },
        {
          termo: "Google Analytics",
          texto:
            "Usamos o Google Analytics nas páginas públicas para entender o uso do site. Ele grava cookies no seu navegador e trata dados conforme a política do Google.",
        },
        {
          termo: "Metricool",
          texto:
            "As páginas públicas carregam uma imagem invisível da Metricool, que usamos para medir de onde vêm as visitas e cruzar com as nossas redes sociais. Ao carregar a imagem, o seu navegador envia à Metricool dados técnicos da visita, como endereço IP, navegador e a página de onde você veio, tratados conforme a política da Metricool.",
        },
      ],
    },
    {
      titulo: "Com quem compartilhamos",
      paragrafos: [
        "Compartilhamos dados apenas com os serviços necessários para o site funcionar, e apenas o que cada um precisa para cumprir sua função:",
      ],
      itens: [
        {
          termo: "Pecege e plataforma Solution",
          texto:
            "Se você assinou a Solution, seu nome, e-mail, celular e a situação da assinatura são compartilhados com o Pecege, responsável pela plataforma, para liberar e encerrar seu acesso. Os dados de quem entrou na lista de espera ou comprou um curso avulso foram compartilhados com o Pecege nas mesmas condições. É por causa desse compartilhamento que o formulário pede uma autorização explícita: sem ela marcada, não gravamos nem compartilhamos nada. A autorização pode ser revogada a qualquer momento pelos canais no fim desta página; revogá-la encerra a assinatura.",
        },
        {
          termo: "Asaas",
          texto: "Emissão e processamento das cobranças mensais da assinatura: recebe nome, e-mail, celular e CPF para gerar as cobranças, envia a fatura de cada mês para o seu e-mail e recebe os dados de pagamento que você informa nela.",
        },
        { termo: "Resend", texto: "Envio dos e-mails do site: a mensagem do formulário de contato, as respostas da Diagnose de Compras, os e-mails do Desafio Prova Real, o número da sorte do sorteio no Case 2026, o acesso ao Nexo Demo e o comparativo da calculadora da Reforma Tributária." },
        { termo: "Anthropic", texto: "Modelo Claude, usado pela MIA no buscador de fornecedores: recebe só o texto do item que você digitou, para identificar a atividade de quem o fornece, e o texto do pedido de cotação que você pede para escrever. Não recebe o seu nome nem o seu e-mail." },
        { termo: "Google Analytics", texto: "Medição de uso das páginas públicas." },
        { termo: "Metricool", texto: "Medição das visitas às páginas públicas e da origem delas nas redes sociais." },
        { termo: "Railway e Cloudflare", texto: "Hospedagem da aplicação e entrega do site, com tráfego sempre em HTTPS." },
      ],
    },
    {
      titulo: "Por quanto tempo guardamos",
      paragrafos: [
        "Dados da assinatura ficam enquanto ela existir e, depois do cancelamento, pelo prazo que a lei exige para registros de cobrança. Mensagens do formulário de contato e respostas da Diagnose de Compras ficam na nossa caixa de e-mail pelo tempo do atendimento, do diagnóstico e do relacionamento comercial. Pedidos do comparativo da calculadora da Reforma Tributária ficam enquanto durar o relacionamento comercial, ou até você pedir para sair. E-mails deixados para o aviso de mudança de regra ficam até você pedir para sair. Cadastros do Nexo Demo e do buscador de fornecedores ficam pelo mesmo prazo: enquanto durar o relacionamento comercial, ou até você pedir para sair. Inscrições no Desafio Prova Real ficam até o fim da bolsa e da oferta do voucher, em fevereiro de 2027; depois, ficam só as de quem virou assinante ou autorizou contato comercial. Cadastros do sorteio no Case 2026 ficam até a entrega do prêmio; depois, ficam só os de quem aceitou conteúdos e novidades da IAgentics. Registros de cobrança seguem os prazos legais e as regras do processador de pagamentos.",
      ],
      itens: [],
    },
    {
      titulo: "Como protegemos",
      paragrafos: [
        "Todo o tráfego do site é cifrado por HTTPS. Os dados da assinatura ficam em banco de acesso restrito, e o site não guarda senha alguma: não existe área de login. Endereços de e-mail e CPF não aparecem em registros técnicos.",
      ],
      itens: [],
    },
    {
      titulo: "Seus direitos",
      paragrafos: [
        "A Lei Geral de Proteção de Dados garante a você, a qualquer momento e sem custo, o direito de confirmar se tratamos seus dados, acessá-los, corrigi-los, pedir a anonimização ou a eliminação dos dados desnecessários, solicitar a portabilidade, saber com quem compartilhamos e revogar consentimento.",
        "Para exercer qualquer um desses direitos, fale com a gente pelos canais abaixo. Respondemos no menor prazo possível.",
      ],
      itens: [],
    },
    {
      titulo: "Cookies",
      paragrafos: [
        "Nas páginas públicas, o Google Analytics grava cookies, e a Metricool, cuja imagem de medição é carregada do domínio dela, pode gravar os seus. Não existe área de login e, portanto, nenhum cookie de sessão. Você pode bloquear cookies nas configurações do seu navegador, sem prejuízo algum ao uso do site.",
      ],
      itens: [],
    },
    {
      titulo: "Mudanças nesta política",
      paragrafos: [
        "Se o que fazemos com dados mudar, esta página muda junto, e a data de atualização no topo passa a refletir a revisão mais recente.",
      ],
      itens: [],
    },
  ],
  contato: {
    titulo: "Falar sobre seus dados",
    texto: "Para qualquer pedido relacionado a dados pessoais, use um destes canais:",
    /* O endereço eletrônico que a própria empresa declarou à Receita Federal
       no CNPJ, e de onde o site já envia as mensagens do formulário. Fica em
       primeiro lugar entre os canais: pedido de LGPD costuma pedir registro
       escrito, e e-mail deixa trilha dos dois lados. */
    email: "contato@iagentics.com.br",
  },
} as const;

/** Título e descrição de busca das páginas que têm versão em inglês
 *  (2026-11-06: estavam escritos em cada page.tsx). A home usa o título
 *  padrão do layout e a descrição da hero. */
/** As páginas do Nexo por produto (2026-12-03): os textos moram em arquivo
 *  próprio, como os do Nexo Demo. */
export { nexoPaginas } from "./nexo-paginas";

export const paginas = {
  nexo: {
    /* "Nexo" sozinho dava 16 caracteres com o sufixo do template, e o Bing
       marcou como título curto demais (2026-09-14). */
    titulo: "Nexo: agentes de IA para Compras e gestão de gastos",
    og: "Nexo · IAgentics",
  },
  spendLab: {
    titulo: "IA Spend Lab: diagnóstico de maturidade em IA",
    og: "IA Spend Lab · IAgentics",
    descricao: "Implemente IA com Mente, Método e Cultura. Diagnóstico de maturidade, consultoria e formação aplicada em 8 semanas.",
  },
  academy: {
    /* Reescrita em 2026-09-14: a anterior tinha 61 caracteres e o Bing marcou
       como curta. */
    titulo: "Academy: capacitação em IA para times e lideranças",
    og: "IAgentics Academy",
    descricao:
      "A escola de IA aplicada da IAgentics: trilhas In Company, workshops e mentoria executiva para times e lideranças, com projeto aplicado ao fim de cada formação.",
  },
} as const;

/** Rótulos de interface que não pertencem a uma seção (2026-11-06, junto da
 *  versão em inglês: estavam escritos direto nos componentes). */
export const ui = {
  inicio: "IAgentics, início",
  principal: "Principal",
  pularConteudo: "Ir para o conteúdo",
  /* Estes três moravam escritos nos componentes (Assurance, Practice, Courses). */
  certificacoes: "Certificações",
  duracaoVideoSpendLab: "Vídeo · 2 min 37",
  turmaAcademy: "Diga qual formação interessa e montamos a turma para a sua equipe.",
  abrirMenu: "Abrir menu",
  fecharMenu: "Fechar menu",
  rodape: "Rodapé",
  temaClaro: "Ativar tema claro",
  temaEscuro: "Ativar tema escuro",
  /** O seletor de idioma: o texto do botão é o idioma de DESTINO. */
  idioma: { rotulo: "EN", nome: "Read this page in English", lingua: "en" },
} as const;

export const nav = {
  links: [
    { label: "Soluções", href: "/#solucoes" },
    /* Um item só que abre os dois produtos (2026-12-03, decisão do Rodrigo).
       `href` segue sendo o de Compras: é o que o rodapé, o JSON-LD e quem não
       abre o menu usam; `filhos` só existe no português. */
    {
      label: "Nexo",
      href: "/nexo/compras",
      filhos: [
        { label: "Nexo Compras", href: "/nexo/compras" },
        { label: "Nexo Gestão de Ativos", href: "/nexo/gestao-de-ativos" },
      ],
    },
    { label: "Academy", href: "/academy" },
    { label: "Cursos", href: "/cursos" },
    /* Entrou junto com a primeira publicação (2026-08-20). Fica por último de
       propósito: os quatro anteriores são produto, artigo é o que sustenta a
       visita — vem depois do que a pessoa veio procurar. Este array alimenta o
       menu E o rodapé. */
    { label: "Artigos", href: "/artigos" },
  ],
} as const;

export const hero = {
  /** Split so both lines are close in length, which keeps the hero at exactly 2 lines. */
  headline: ["Agentes de IA para", "Compras e Gestão de Gastos"],
  /* Reescrito em 2026-09-22, ditado pelo Rodrigo. Passou de 19 para 34 palavras
     e de uma afirmação de produto para uma de POSIÇÃO DE MERCADO ("primeira
     empresa brasileira"), que é uma reivindicação que alguém pode cobrar —
     diferente de "nove módulos", que se verifica na própria página.

     Três correções de concordância sobre o ditado: "multi agêntica" →
     "multiagênticas", "integrado" → "integradas" (concordam com "soluções") e
     "ISO27001" → "ISO/IEC 27001", que é como o resto do site escreve. */
  /* Encurtado em 2026-12-02, ditado pelo Rodrigo: saiu "dentro do ambiente
     Microsoft e do Space da Desk Manager". */
  subtext:
    "Primeira empresa brasileira de soluções multiagênticas de IA para gestão de gastos, integradas ao seu ERP e com governança de dados.",
  /** Description da home (title vem do layout: nome · tagline, que é o título do pitch).
   *
   *  CABE NO QUE O BUSCADOR MOSTRA. A versão anterior tinha 192 caracteres e
   *  terminava em "certificação ISO/IEC 27001" — que era exatamente a parte
   *  cortada nos ~160 que o Google e o Bing exibem. O selo continua na página,
   *  onde a pessoa chega; aqui fica o que a faz clicar. */
  descricao:
    "O Nexo orquestra agentes de IA em Compras e Gestão de Ativos, integrados ao ERP que sua empresa já usa. Dados no servidor da sua empresa.",
  imageAlt:
    "Edifício corporativo iluminado à noite, com dezenas de estações de trabalho visíveis pelas janelas",
  /* O "NEXO APP" sob o grafo SAIU em 2026-09-22, a pedido do Rodrigo. Com ele
     foi embora o único link da hero para /nexo — o caminho para o produto
     agora é o "Nexo" do menu e o cartão em "Ver as soluções". */
} as const;

/**
 * "O problema" (pitch Hacktown, slides 3 e 4) — seção nova da home, entre a
 * hero e as soluções. Dois painéis, cada um com o número, a fonte e as três
 * dores. Tudo verbatim do deck; a fonte fica VISÍVEL, não em nota de rodapé —
 * número sem fonte na tela é o que a regra de copy proíbe.
 */
/** "O problema" da home, num painel só desde 2026-11-30 (pedido do Rodrigo:
 *  "está muito extensa esta parte, pensei em juntar os dois em um só com
 *  animação"). Sem manchete: houve uma, ditada por ele, e ele mesmo tirou no
 *  mesmo dia ("está ocupando muito espaço sem necessidade"). A frase de apoio
 *  e a descrição de cada item saíram, e os itens ficaram só com o nome.
 *  `valor` é o número que a tela conta; `numero` é o texto.
 *  Em 2026-12-02 saíram da tela, também a pedido dele, as três etiquetas de
 *  cada número e a linha da fonte. `fonte` continua AQUI, sem aparecer: é o
 *  registro de onde o número veio, para quem perguntar. */
export const problema = {
  eyebrow: "O problema",
  /** A fonte voltou à tela em 2026-12-16 (reunião de revisão do site: "citar
   *  a McKinsey como fonte dos números do problema"); tinha saído em 2026-12-02. */
  rotuloFonte: "Fonte:",
  paineis: [
    {
      numero: "57%",
      valor: 57,
      legenda: "das horas de trabalho já podem ser automatizadas com a tecnologia atual",
      fonte: "McKinsey Global Institute, “Agents, robots, and us” (2025)",
    },
    {
      numero: "70%",
      valor: 70,
      legenda: "do custo total de uma empresa pode estar em gastos externos com fornecedores",
      fonte: "McKinsey & Company, Procurement insights (2017, 2019)",
    },
  ],
} as const;

export const partners = {
  /** A faixa voltou à home em 2026-12-16, no FIM da página (reunião de revisão
   *  do site): Microsoft, Oracle, SAP, Desk Manager e Claude (a placa da
   *  Anthropic). Saiu o NVIDIA Inception; o SAP saiu e voltou no mesmo dia.
   *  Google só entra com contrato assinado. */
  label: "Parcerias",
  /**
   * Official partner badges supplied by the client, extracted from slide 3 of the deck.
   * These are trademarked lockups, so they are never recolored or redrawn - they render
   * at their official colors on a neutral brand plate.
   */
  logos: [
    { name: "Microsoft AI Cloud Partner", src: "/partner-microsoft-v2.png", w: 888, h: 182 },
    { name: "Oracle Partner", src: "/partner-oracle.png", w: 721, h: 233 },
    { name: "SAP Partner", src: "/partner-sap-v2.png", w: 600, h: 595 },
    { name: "Desk Manager Partners", src: "/partner-deskmanager.png", w: 1057, h: 347 },
  ],
  /** Anthropic ships a clean single-color mark via simple-icons, so it renders as SVG. */
  anthropic: { name: "Anthropic" },
} as const;

/**
 * Clientes, na hero da home logo abaixo das parcerias (2026-12-02, pedido do
 * Rodrigo, que ditou a frase e a lista). Logos oficiais, nunca recoloridos,
 * sobre a mesma placa clara das parcerias. Envu se escreve assim (o pedido
 * veio "Envue"); a Uchem assina o logo como "Universal Chemical".
 * Logo trocado ganha nome novo (-v2): o Cloudflare guarda pelo endereço.
 */
export const clientes = {
  label: "Empresas que utilizam soluções IAgentics",
  logos: [
    { name: "QuintoAndar", src: "/clientes/quintoandar-v1.png", w: 787, h: 104 },
    { name: "CTC", src: "/academy/ctc.png", w: 600, h: 334 },
    { name: "Envu", src: "/clientes/envu-v1.png", w: 900, h: 203 },
    { name: "Grupo Petrópolis", src: "/clientes/grupo-petropolis-v1.png", w: 901, h: 266 },
    { name: "Uchem (Universal Chemical)", src: "/clientes/uchem-v1.png", w: 377, h: 256 },
    { name: "Veiling Holambra", src: "/clientes/veiling-holambra-v1.png", w: 767, h: 300 },
  ],
} as const;

/**
 * Selo Claude Partner (Claude Code), emitido pela Anthropic em 2026-10-08 ao
 * Jessé Guimarães (CEO), verificável no Credly. Pedido do Rodrigo: em todas as
 * páginas (rodapé) e na faixa de parcerias.
 *
 * O SELO É DE UMA PESSOA, NÃO DA EMPRESA — por isso a legenda diz "time
 * certificado", e não "IAgentics é parceira Anthropic". Entra como IMAGEM com
 * link para a verificação, e não pelo embed do Credly (script + iframe de
 * terceiros em toda página, com cookies que a política de privacidade não
 * cobre). Validade: até 2027-04-08 — depois disso, renovar ou tirar.
 */
export const credenciais = {
  titulo: "Credenciais",
  claudePartner: {
    src: "/selo-claude-partner-v1.png",
    w: 600,
    h: 600,
    alt: "Selo Claude Partner (Claude Code), emitido pela Anthropic a Jessé Guimarães, CEO da IAgentics",
    legenda: "Time certificado pela Anthropic · Claude Partner (Claude Code)",
    verificar: "Verificar no Credly",
    href: "https://www.credly.com/badges/a34b4c93-a461-4c7e-8484-ce1b2403a2f1/public_url",
  },
} as const;

/** O preço da assinatura da Solution, numa constante só (2026-10-29): aparece
 *  na /cursos, na /academy, na home e no fim dos artigos. O valor COBRADO mora
 *  em lib/assinatura/regras.ts (VALOR_ASSINATURA_CENTAVOS): mudou um, mude o
 *  outro (o e2e confere a /cursos). */
export const PRECO_MENSAL = "R$ 49,90";

export const solutions = {
  /** Segundo botão de cada cartão (2026-12-02): os dois caminhos que antes
   *  eram linhas de texto no pé da seção. O da Academy leva à /cursos, a
   *  página da assinatura; o do Nexo, ao Nexo Demo (/nexo/demo). */
  assinaturaAcademy: {
    cta: `Assinar por ${PRECO_MENSAL} por mês`,
  },
  demoNexo: {
    cta: "Testar o Nexo Demo",
  },
  /** O Nexo como UM produto na home (2026-12-16, reunião de revisão do site:
   *  "juntar Nexo Compras e Gestão de Ativos como um produto só, o Nexo, com
   *  banner próprio"). As páginas de cada frente continuam. A Academy saiu do
   *  corpo da home com o botão de assinatura; segue com página e menu. As
   *  telas são as de `nexoPaginas.telas` (sempre QUATRO por frente: o ciclo
   *  em CSS, .palco-tela, divide o tempo em quatro). */
  nexo: {
    titulo: "Nexo",
    promessa: "Agentes de IA para Compras e Gestão de Ativos, integrados ao seu ERP.",
    texto: "Uma plataforma com duas frentes. Os agentes trabalham no processo que a sua empresa já tem, e a decisão final continua com o seu time.",
    ctaDemo: "Testar o Nexo Demo",
    ctaContato: "Vamos conversar",
    /* Link discreto para a Academy no fim da home (2026-12-16, pedido do
     * Rodrigo; item da reunião de revisão que tinha ficado em aberto). */
    academy: {
      texto: "Também da IAgentics: a Academy, escola de negócios de IA In Company e online.",
      cta: "Conhecer a Academy",
      href: "/academy",
    },
    frentes: [
      {
        id: "compras",
        nome: "Nexo Compras",
        promessa: "Do pedido à ordem de compra, com agentes de IA",
        cta: "Conhecer o Nexo Compras",
        href: "/nexo/compras",
        telas: [
          { tela: "mia", rotulo: "MIA, a assistente" },
          { tela: "abrir", rotulo: "Requisição de compra" },
          { tela: "cotacoes", rotulo: "Central de Compras" },
          { tela: "spend", rotulo: "Spend Análise" },
        ],
      },
      {
        id: "ativos",
        nome: "Nexo Gestão de Ativos",
        promessa: "Ciclo de Vida dos ativos da empresa, do cadastro ao descarte",
        cta: "Conhecer o Nexo Gestão de Ativos",
        href: "/nexo/gestao-de-ativos",
        telas: [
          { tela: "ativosCusto", rotulo: "Custo por área" },
          { tela: "ativosDesligamento", rotulo: "Desligamento e recolhimento" },
          { tela: "ativosLeasing", rotulo: "Leasing e garantias" },
          { tela: "ativosInsights", rotulo: "Insights da IA" },
        ],
      },
    ],
  },
  /* Sem rótulo acima do título desde 2026-12-02 (era "Modelos de negócio",
     virou "Soluções" e saiu no mesmo dia, a pedido do Rodrigo). */
  headline: "As soluções da IAgentics",
  /** A FAQ da home (2026-11-24, auditoria de SEO: FAQPage só vale com a FAQ
   *  visível). As perguntas NÃO são novas: são as das páginas de solução,
   *  escolhidas em components/paginas/Home.tsx (PERGUNTAS_DA_HOME). Aqui só
   *  a moldura. */
  faq: {
    eyebrow: "Perguntas frequentes",
    titulo: "O que perguntam antes da primeira conversa",
  },
  items: [
    {
      id: "nexo",
      /** Loop do palco da home (remotion/home-solucoes, 2026-10-07). */
      filme: "/solucoes/solucao-nexo-v3.mp4",
      capa: "/solucoes/solucao-nexo-v3-poster.jpg",
      name: "Nexo",
      /* 2026-09-04: era "Agentes de IA para Compras" com os cinco agentes em
         chips. O Nexo é o orquestrador; os módulos entram pelo nome. DOIS
         desde 2026-12-02 (pedido do Rodrigo: "deixar apenas nexo Compras e
         nexo Gestão de Ativos"); foram seis de 2026-11-30 até lá. */
      promise: "Orquestrador de gestão de gastos",
      platform: "Microsoft · Desk Manager",
      scope: ["Compras", "Gestão de Ativos"],
      cta: "Conhecer o Nexo",
      href: "/nexo/compras",
      image: "/agent-contratos.jpg",
      imageAlt: "Mãos revisando e anotando um documento impresso",
    },
    {
      id: "academy",
      /** Loop do palco da home (remotion/home-solucoes, 2026-10-07). */
      filme: "/solucoes/solucao-academy-v4.mp4",
      capa: "/solucoes/solucao-academy-v4-poster.jpg",
      name: "Academy",
      promise: "Escola de Negócios de IA In Company e Online",
      platform: "Escola de negócios de IA",
      scope: ["In Company", "Mentorias", "Online"],
      cta: "Conhecer a Academy",
      href: "/academy",
      image: "/academy-formacao.jpg",
      imageAlt: "Quatro profissionais reunidos analisando a tela de um notebook",
    },
  ],
} as const;

/** SPEND LAB ARQUIVADO (2026-11-30, pedido do Rodrigo: "remover o spend lab
 *  do site, deixa a página arquivada caso eu queira voltar"). O cartão que a
 *  home mostrava fica guardado aqui; os textos da página seguem em `spendLab`
 *  e a rota, em app/(pt)/_arquivo/spend-lab. Como voltar: CLAUDE.md. */
export const solucoesArquivadas = [
    {
      id: "spend-lab",
      /** Loop do palco da home (remotion/home-solucoes, 2026-10-07). */
      filme: "/solucoes/solucao-spend-lab-v2.mp4",
      capa: "/solucoes/solucao-spend-lab-v2-poster.jpg",
      name: "IA Spend Lab",
      promise: "Consultoria de Implementação de IA em Compras",
      platform: "Da maturidade ao resultado",
      scope: ["Diagnóstico", "Consultoria", "Formação"],
      cta: "Conhecer o IA Spend Lab",
      href: "/spend-lab",
      image: "/agent-spend.jpg",
      imageAlt: "Mãos examinando relatórios de gastos impressos com o apoio de uma lupa",
    },
] as const;

export const nexo = {
  kicker: "IAgentics Nexo",
  assurance:
    "Seus dados se mantêm protegidos dentro do servidor da sua empresa.",
  /** A plataforma onde o Nexo roda embarcado. Badge oficial do cliente. */
  platforms: [
    { name: "Desk Manager Partners", src: "/partner-deskmanager.png", w: 1057, h: 347 },
  ],
  /** Certificações de segurança da informação da Desk Manager, a plataforma
   *  onde o Nexo roda embarcado. Selos oficiais fornecidos pelo cliente. */
  certificacoes: {
    selos: [
      {
        name: "Certified Company ISO/IEC 27001 · QMS Certification",
        src: "/selo-iso27001-v1.jpg",
        w: 800,
        h: 1080,
      },
      {
        name: "ITIL Accredited Tool Vendor Assessor · by PeopleCert",
        src: "/selo-itil-v1.jpg",
        w: 587,
        h: 307,
      },
    ],
  },
  /** Captura real do Nexo. Fora de uso: o time vai fornecer prints melhores. */
  product: {
    src: "/nexo-deskmanager.jpg",
    alt: "Tela do Nexo aberta dentro do Desk Manager, com a abertura de requisição de compra e os agentes na navegação lateral",
    caption: "Nexo rodando dentro do Desk Manager",
  },
  /** O processo de compras de ponta a ponta (deck IAgentics_DeskManager_Promo,
   *  slide 3), com um print real por passo (slides 4-13). Substituiu o índice
   *  de agentes como seção principal da página em 2026-08-14. */
  fluxo: {
    /* "Nexo" em caixa mista de propósito (mesma regra do hero): caixa alta na
       string faz leitor de tela soletrar N-E-X-O. */
    titulo: "Processo de Compras no Nexo",
    lead: "Da requisição ao pedido no ERP: sete passos conduzidos pelos agentes do Nexo.",
    passos: [
      {
        n: "01",
        nome: "Abertura da Requisição de Compras",
        texto: "O chatbot MIA abre a RC a partir de uma descrição em linguagem natural — e a IA confere os dados antes de enviar para Compras.",
        src: "/nexo-print-rc-v2.png", w: 1917, h: 1078, inicio: 3,
      },
      {
        n: "02",
        nome: "Triagem e aprovação",
        texto: "A IA classifica por categoria, define a cadeia de aprovação por alçada e audita a requisição sozinha.",
        src: "/nexo-fluxo-triagem-v1.png", w: 1917, h: 1078, inicio: 10,
      },
      {
        n: "03",
        nome: "RFQ — seleção de fornecedores",
        texto: "A IA busca fornecedores na base cadastrada e novos na internet, e dispara a solicitação de cotação.",
        src: "/nexo-print-rfp-v2.png", w: 1917, h: 1078, inicio: 17,
      },
      {
        n: "04",
        nome: "Propostas via formulário web",
        texto: "Convite por link, sem senha e sem conta: o Portal do Fornecedor recebe proposta e anexo.",
        src: "/nexo-fluxo-portal-v1.jpg", w: 1568, h: 688, inicio: 24,
      },
      {
        n: "05",
        nome: "Negociação com suporte de IA",
        texto: "A IA lê os anexos, monta o mapa comparativo com scores e sugere a próxima mensagem de negociação.",
        src: "/nexo-fluxo-mapa-v1.jpg", w: 1568, h: 688, inicio: 31,
      },
      {
        n: "06",
        nome: "Seleção e aprovação final",
        texto: "A proposta vencedora é aprovada com nome e motivo registrados — a trilha fica no histórico.",
        src: "/nexo-fluxo-aprovacao-v1.jpg", w: 1568, h: 688, inicio: 38,
      },
      {
        n: "07",
        nome: "Pedido de compras no ERP",
        texto: "A OC nasce sozinha: RC, RFQ e proposta vencedora consolidadas, prontas para o ERP do cliente.",
        src: "/nexo-fluxo-oc-v1.jpg", w: 1568, h: 688, inicio: 45,
      },
    ],
    /** O passo a passo em vídeo (Nexo_Compras_v11_passo_a_passo, 2026-10-06)
     *  SUBSTITUIU os prints no palco do fluxo (pedido do Rodrigo, 2026-10-07).
     *  O `inicio` de cada passo acima é o segundo do vídeo em que o capítulo
     *  correspondente começa (medido quadro a quadro): o passo acende conforme
     *  o vídeo anda, e clicar num passo leva o vídeo até ele. Os `src` dos
     *  prints ficam como registro, mas não aparecem mais na página. */
    video: {
      /* Filme novo em 2026-12-03 (remotion/nexo-filmes): mudo, um capítulo
         por passo. Desde a v2 (mesmo dia) com as telas do Nexo real, não as
         do Nexo Demo. O antigo era narrado. */
      legenda: "Passo a passo · 55 s · do pedido à ordem de compra, com as telas do Nexo",
      irPara: "Ver no vídeo:",
      src: "/nexo/nexo-compras-passos-v5.mp4",
      label: "Vídeo sem som do passo a passo do Nexo Compras: abertura, triagem, fornecedores, propostas, mapa, aprovação e ordem de compra.",
    },
  },
  /** Botões dos vídeos da /nexo (VideoVitrine). */
  controlesVideo: {
    pausar: "Pausar vídeo",
    continuar: "Continuar vídeo",
    ligarSom: "Assistir do começo com som",
    desligarSom: "Desligar o som",
  },
} as const;

/* ---------------------------------------------------------------------------
   ACADEMY

   Transcrito do DOM de www.iagentics.com.br/academy, não de um resumo.

   O hero de vocês é um CARROSSEL de três slides, cada um com título e subtítulo
   próprios. Ler a página uma vez só captura um deles - foi o que aconteceu na
   primeira versão desta seção, que ficou com o slide 1 achando que era o hero
   inteiro. Os três estão abaixo.

   Uma frase aqui era realmente minha e foi removida: o lead dos cursos. O texto
   de vocês é "Para profissionais que desejam ser protagonistas...".

   O que está aqui é texto. O site atual também tem marquees, dois carrosséis,
   um vídeo de fundo e uma imagem por curso - ver o levantamento entregue ao
   time em 10/08 e as decisões pendentes sobre cada um.
--------------------------------------------------------------------------- */

export const academy = {
  /** Faixa depois dos cursos em destaque (2026-10-29): quem rolou a página
   *  inteira da Academy, que vende In Company, e prefere estudar sozinho. */
  assinatura: {
    titulo: "Prefere estudar no seu ritmo?",
    texto: `As formações da IAgentics Academy também estão na Solution, a plataforma online do Pecege. ${PRECO_MENSAL} por mês, sem fidelidade.`,
    cta: "Ver as trilhas e assinar",
  },
  /**
   * Os três slides do carrossel do hero, observados ao vivo por 60s. Qual deles
   * vira o H1 desta página - ou se os três giram - é decisão do time; hoje a
   * página usa o slide marcado com `primary`.
   */
  hero: {
    anterior: "Título anterior",
    proximo: "Próximo título",
    /* Sem kicker: o time pediu para tirar "Trilhas em destaque". O título já diz
       o que a página é, e um kicker acima de um carrossel de três títulos era
       uma etiqueta que servia a só um deles. */
    slides: [
      {
        primary: false,
        headline: "Escola de experiências com IA",
        subtext:
          "Uma escola de negócio feita para despertar novos olhares, perspectivas, métodos e aplicabilidade imediata.",
      },
      {
        primary: true,
        headline: "IA onde o negócio precisa evoluir",
        subtext:
          "Fundamentos, Assistentes e Agentes de IA — trilhas práticas que saem do slide e entram na operação.",
      },
      {
        primary: false,
        headline: "Desenhe junto conosco a solução",
        subtext:
          "Cursos, imersões, palestras e mentorias sob medida para transformar pessoas, processos e negócios.",
      },
    ],
  },

  /**
   * Os três números da capa (9+ empresas, 5 áreas, 100% foco) saíram a pedido do
   * time, trocados por este CTA. O fato das 9 empresas não se perdeu: continua em
   * `clients.lead`, na faixa de clientes.
   *
   * O botão "Ver os cursos" saiu da capa a pedido (2026-08-14) - ficou só o
   * "Acessar plataforma"; a landing /cursos segue no nav.
   */
  platform: {
    label: "Plataforma online de cursos",
    /* Reescrito em 2026-08-28: a plataforma própria saiu e o que vem é a
       construída com o Pecege. O quadro continua na home porque a educação
       segue sendo oferta da casa — o que mudou é com quem. */
    /* Atualizado em 2026-10-29 (análise de performance): dizia "em construção"
       duas semanas depois de a assinatura entrar no ar. */
    body: `Formações de IA aplicada da IAgentics e trilhas da Solution, do Pecege, por assinatura: ${PRECO_MENSAL} por mês.`,
    /**
     * O botão da plataforma. `appHref: null` = ainda sem endereço, e o botão
     * aparece desabilitado com a marca "em breve" em vez de fingir que leva a
     * algum lugar. Preencha aqui e ele vira link de verdade sozinho - mesmo
     * padrão dos quadros de mídia do /nexo.
     */
    appLabel: "Conhecer as trilhas",
    /* Aponta para /cursos, que desde 2026-08-28 é o aviso de "em breve" da
       parceria. O rótulo deixou de ser "Acessar plataforma" no mesmo dia: não
       há mais plataforma para acessar, e botão que promete o que não entrega
       gasta a confiança de quem clica. */
    appHref: "/cursos" as string | null,
  },

  /** Apoiadores. No site atual passam em marquee, repetidos 3x. */
  supporters: {
    kicker: "Apoiadores",
    title: "Empresas e instituições que acreditam em nós",
    logos: [
      { name: "Founders Club", src: "/academy/founders-club-logo.png", w: 600, h: 339 },
      { name: "Oracle", src: "/academy/oracle-logo.png", w: 600, h: 78 },
      { name: "Microsoft AI Cloud Partner", src: "/academy/microsoft-ai-cloud-partner.png", w: 600, h: 188 },
      { name: "Desk Manager", src: "/academy/deskmanager-logo.png", w: 600, h: 253 },
      { name: "Claude Partner Network", src: "/academy/claude-partner-network.png", w: 600, h: 232 },
      /* 600x215 depois de aparar: o arquivo original era 77% de margem branca, e
         sobre a placa branca isso fazia o Sebrae parecer menor que os outros. */
      { name: "Sebrae for Startups", src: "/academy/sebrae-for-startups-v2.png", w: 556, h: 178 },
    ],
  },

  pillars: {
    kicker: "Nossos pilares",
    title: "Por que IAgentics Academy",
    items: [
      {
        name: "Tudo é coconstruído",
        body: "O ensino do futuro deve ser criado com todos.",
        list: null,
      },
      {
        name: "Fazemos o que falamos",
        body: "Trazemos a realidade para cada aula, pois lecionamos tudo aquilo que testamos e aplicamos em nosso dia a dia.",
        list: null,
      },
      {
        /* No site é uma LISTA de cinco itens, não um parágrafo. A primeira versão
           daqui juntou tudo numa frase só e perdeu a forma. */
        name: "Prazer em ensinar",
        body: null,
        list: [
          "Amar o que faz",
          "Amar o processo",
          "Amar pessoas",
          "Amar mudanças",
          "Amar a transformação",
        ],
      },
      {
        name: "100% prático",
        body: "Facilitamos o aprendizado através da andragogia e das melhores práticas educacionais.",
        list: null,
      },
    ],
  },

  /** As quatro frases que correm em marquee entre os pilares e "Para empresas". */
  manifesto: [
    "Transformamos aprendizagem em ação",
    "IA aplicada ao mundo corporativo",
    "Pessoas, processos & negócios",
    "Aplicabilidade imediata",
  ],

  enterprise: {
    kicker: "Para empresas",
    title: "Desenhe junto conosco a solução",
    cta: "Falar com um especialista",
  },

  formats: {
    kicker: "Formatos de experiência",
    title: "Uma experiência para transformar pessoas, processos & negócios",
    cta: "Quero saber mais sobre isso",
    items: [
      {
        name: "Cursos",
        body: "Conteúdos personalizados para áreas de negócio que desejam promover pessoas, processos e tecnologia com as melhores práticas e metodologias de vanguarda.",
      },
      {
        name: "Imersões",
        body: "São experiências imersivas e práticas que estimulam a criatividade, a colaboração e a inovação. Cocriar faz parte deste momento com nossos facilitadores e entusiastas da educação corporativa.",
      },
      {
        name: "Palestras",
        body: "Encontros com provocações, reflexões profundas e desejo genuíno de despertar da consciência. Momentos que conectam pessoas a pensamentos, sempre apresentando conteúdo de forma empática, envolvente, estimulando a atitude de fazer e mudar.",
      },
      {
        name: "Mentoria",
        body: "Programa especial para grupos de executivos e especialistas de diversas áreas de negócio que ajudam a tornar iniciativas em resultados reais ao negócio. Além disso, conseguimos entregar conhecimento em IA para que líderes consigam tomar decisões e dar sustentação ao negócio.",
      },
    ],
  },

  /**
   * Clientes. No site atual são logotipos correndo em marquee, sobre um vídeo de
   * fundo (empresas-bg.mp4, 1280x720, autoplay mudo em loop). Os logotipos foram
   * baixados do site de vocês e reduzidos a 600px de largura - eles rendem a
   * ~150px na tela, então mais que isso é peso sem ganho.
   */
  clients: {
    title:
      "Empresas que já transformaram suas equipes com a IAgentics Academy",
    lead: "Mais de 9 empresas e centenas de profissionais impactados",
    logos: [
      { name: "Tenda", src: "/academy/tenda.png", w: 600, h: 148 },
      { name: "Marluvas", src: "/academy/marluvas.png", w: 600, h: 96 },
      { name: "CTC", src: "/academy/ctc.png", w: 600, h: 334 },
      { name: "Santa Helena", src: "/academy/santa-helena.png", w: 600, h: 315 },
      { name: "Abreu & Silva", src: "/academy/abreu-silva.png", w: 600, h: 383 },
      { name: "Sebrae", src: "/academy/sebrae.png", w: 600, h: 424 },
      { name: "Britânia", src: "/academy/britania.png", w: 600, h: 600 },
    ],
  },

  courses: {
    kicker: "Portfólio de cursos",
    title: "Cursos em destaque",
    lead: "Para profissionais que desejam ser protagonistas e que sonham com um ensino diferente e envolvente.",
    cta: "Falar com um consultor",
    /** `tags` são as etiquetas do site. As fotos vieram de lá também, convertidas
     *  de PNG para JPEG: são fotografia, e em PNG pesavam ~2,5 MB cada contra
     *  ~130 KB agora, sem diferença visível no tamanho em que aparecem. */
    items: [
      {
        hours: "8 horas",
        mode: "OnDemand",
        tags: ["Iniciante", "OnDemand", "Negócios"],
        name: "Fundamentos de IA aplicado aos Negócios",
        image: "/academy/fundamentos-ia-negocios.jpg",
        body: "Base sólida em Inteligência Artificial com foco em aplicações reais no mundo corporativo.",
      },
      {
        hours: "6 horas",
        mode: "OnDemand",
        tags: ["Iniciante", "Copilot", "Prático"],
        name: "Fundamentos de IA com Copilot",
        image: "/academy/copilot-course.jpg",
        body: "Domine o Microsoft Copilot para acelerar tarefas do dia a dia com IA generativa.",
      },
      {
        hours: "16 horas",
        mode: "Presencial",
        tags: ["Intermediário", "Imersão", "Hands-on"],
        name: "Imersão de Assistentes de IA para Negócios",
        image: "/academy/imersao-assistentes-ia.jpg",
        body: "Crie assistentes de IA sob medida para aumentar a produtividade da sua equipe.",
      },
      {
        hours: "16 horas",
        mode: "Presencial",
        tags: ["Intermediário", "Dados", "Estratégia"],
        name: "Imersão de Análise de Dados com IA",
        image: "/academy/imersao-analise-dados-ia.jpg",
        body: "Transforme dados em decisões estratégicas com o poder da IA aplicada à análise.",
      },
      {
        hours: "20 horas",
        mode: "Híbrido",
        tags: ["Processos", "Lean", "Automação"],
        name: "Lean Thinking — do mapeamento à automação",
        image: "/academy/lean-thinking-course.jpg",
        body: "Mapeie processos, elimine desperdícios e automatize com IA seguindo princípios Lean.",
      },
      {
        hours: "20 horas",
        mode: "Presencial",
        tags: ["Liderança", "Digital", "Estratégia"],
        name: "Imersão de Transformação Digital nos Negócios",
        image: "/academy/transformacao-digital-course.jpg",
        body: "Lidere a jornada de transformação digital da sua empresa com metodologias de vanguarda.",
      },
      {
        hours: "12 horas",
        mode: "Presencial",
        tags: ["Inovação", "UX", "Criatividade"],
        name: "Design Thinking aplicado com IA",
        image: "/academy/design-thinking-ia-course.jpg",
        body: "Combine Design Thinking e IA para criar soluções centradas no usuário com mais velocidade.",
      },
      {
        hours: "16 horas",
        mode: "Presencial",
        tags: ["Compras", "Finanças", "IA"],
        name: "Imersão de Spend Management com IA",
        image: "/academy/spend-management-course.jpg",
        body: "Otimize gastos corporativos e a cadeia de suprimentos com agentes de IA especializados.",
      },
      {
        hours: "12 horas",
        mode: "OnDemand + Presencial",
        tags: ["Pessoas", "Produtividade", "Comportamento"],
        name: "Neurociência & Produtividade",
        image: "/academy/neurociencia-produtividade-course.jpg",
        body: "Como produzir com eficácia na tríade Pessoas, Processos e Tecnologia à luz da neurociência.",
      },
    ],
  },

  /**
   * Depoimentos REAIS e anônimos, entregues pelo time em 11/08/2026. Substituíram
   * três fictícios que vieram do site antigo e cujas empresas (Nova Vertent, Órion
   * Logística, Marlin Ventures) não existiam em nenhum material da IAgentics.
   *
   * Escolhidos entre oito por um critério: dizer O QUE MUDOU, não elogiar. Ficaram
   * de fora "Afetou de forma positiva", "Muito boa! Conteúdo de fácil acesso" e
   * "Oportunidades do amanhã para agora" - elogio e slogan, que qualquer curso
   * poderia receber. Também ficou de fora um depoimento forte que nomeia a empresa
   * (Nitro) e o projeto interno dela: não cabe numa seção anônima sem que alguém
   * confirme que a Nitro topa aparecer.
   *
   * EDIÇÃO: só erro de digitação evidente. No segundo, "na área de compras da foi"
   * perdeu o "da" solto. Nada mais foi tocado - inclusive o "diferencial" repetido
   * no primeiro, que é a voz de quem escreveu.
   *
   * A atribuição sai da própria fala: quem diz "a Imersão" é atribuído à Imersão,
   * quem diz "o curso de IA na área de compras" ao curso. Nenhum cargo inventado.
   */
  testimonials: {
    kicker: "Quem já aprendeu com a gente",
    title: "Quem aprendeu conosco, vira fã",
    items: [
      {
        quote:
          "A Imersão mostrou como a IA aplicada a compras pode fazer com que a área funcione de uma forma muito mais automatizada, entretanto o maior diferencial foi a ênfase de que o diferencial está no conhecimento do profissional, e não necessariamente na IA utilizada.",
        role: "Participante · Imersão",
      },
      {
        quote:
          "Participar do curso de IA na área de compras foi uma experiência extremamente enriquecedora. O conteúdo é prático, atual e totalmente alinhado com a realidade de quem atua em suprimentos. Saio do curso com uma nova mentalidade, mais preparado(a) para inovar e gerar valor na área de compras.",
        role: "Participante · Curso de IA em Compras",
      },
      {
        quote:
          "Com a Imersão ficou bem mais claro como posso aplicar IA na rotina de compras de forma simples e eficaz.",
        role: "Participante · Imersão",
      },
    ],
  },

  /**
   * O depoimento em vídeo da Gabriela Junqueira, Head de Compras na Santa Helena
   * (gravado em 2026-08-29, 2min30, vertical). Fica na faixa de clientes, e a
   * Santa Helena já está entre os logotipos que correm ali — o vídeo põe rosto e
   * nome em cima de um logotipo que o visitante acabou de ver passar.
   *
   * É O ÚNICO DEPOIMENTO NOMEADO. Os três de `testimonials` são anônimos de
   * propósito, e continuam. A diferença não é hierarquia: é que uma pessoa
   * identificável falando com o rosto na câmera pesa diferente de uma frase sem
   * dono, e por isso ele vem primeiro e maior, com os anônimos abaixo.
   *
   * AS LEGENDAS DESTE VÍDEO ESTÃO QUEIMADAS NA IMAGEM — o arquivo chegou assim,
   * de uma edição para redes. Isso resolve para quem enxerga e não resolve para
   * máquina nenhuma, então a transcrição vai em TEXTO na página. Não colocamos
   * `<track>`: as legendas do navegador apareceriam por cima das gravadas, duas
   * camadas do mesmo texto na mesma tela. É o oposto da escolha do convite, onde
   * o arquivo não tinha legenda e o VTT era o jeito certo.
   */
  depoimento: {
    eyebrow: "Depoimento",
    nome: "Gabriela Junqueira",
    cargo: "Head de Compras",
    empresa: "Santa Helena",
    /* Verbatim, a primeira frase do vídeo — ela abre dizendo exatamente o que o
       resto dos 2min30 sustenta. */
    citacao:
      "Realmente é um treinamento que transforma e que foi construído dentro da nossa necessidade.",
    duracao: "Vídeo · 2 min 30",
    src: "/academy/depoimento-gabriela.mp4",
    poster: "/academy/depoimento-gabriela-poster.jpg",
    label:
      "Depoimento em vídeo de Gabriela Junqueira, Head de Compras na Santa Helena, com 2 minutos e 30 segundos e legendas gravadas na imagem",
    transcricaoLabel: "Ler a transcrição",
    notaTranscricao:
      "Transcrição gerada por reconhecimento de fala, com os nomes próprios revisados. As legendas deste vídeo estão gravadas na imagem.",
    transcricao: [
      "Realmente é um treinamento que transforma e que foi construído dentro da nossa necessidade. Eu tive o prazer de conhecer os meninos da IAgentics num treinamento aprofundado para compras, que foi incrível. E dali pra frente passei a ter bastante contato ali com Rodrigo, com Vinícius.",
      "Eu tava começando um desafio aqui na Santa Helena, como head da área de suprimentos. E quando fiz o meu mapeamento, meu diagnóstico aqui da área, eu entendi que eu precisava trabalhar a parte de formação dos meus compradores com um olhar mais estratégico — um time que tava muito focado em emitir pedido. Meu time aqui brincava que era a padaria, achava que tinha que sair na hora ali a compra, e não tinha um olhar estratégico para como entregar isso de forma melhor para a empresa.",
      "Nesse contexto, o Vinícius veio para dar uma trilha de formação para os nossos compradores, que tá só começando e que a gente já tá colhendo os benefícios. A gente tá desenvolvendo toda a parte de procedimento da área, documentando os procedimentos para poder otimizar os nossos processos e facilitar a forma como a gente trabalha no dia a dia. A gente tá contratando sistemas, o time tá trabalhando em projetos maiores, mais estratégicos, já com entregas de resultados muito bons em termos de redução de custo.",
      "Tudo muito direcionado nessa primeira conversa que a gente teve com o Vinícius. Foi um dia de treinamento, de seis dias que a gente ainda tem pela frente, e já tá sendo transformador. É o reconhecimento para o time, da gente tá investindo no desenvolvimento deles, e como que isso vai impactar também a empresa.",
      "Eu acho que uma coisa muito legal do treinamento foi trazer para a prática: como que o que a gente tá aprendendo aqui a gente leva para a transformação na prática, porque não adianta nada a gente ter o conceito e não trazer para o dia a dia. O Vinícius fez todo um processo de mapeamento, de conhecer cada um dos compradores para entender a necessidade, os pontos de oportunidade de desenvolvimento, e trabalhou a trilha em cima disso, alinhada comigo, para que a gente pudesse gerar o melhor resultado para a empresa e entregar algo que fizesse sentido, e não algo de prateleira. Foi realmente pensado e desenvolvido para a nossa necessidade.",
      "Obrigada, meninos. E se precisarem trocar ideia aí, os novos clientes que tiverem interesse em contratar, estou à disposição para conversar também.",
    ],
  },

  /** Os quatro artigos ainda não têm destino neste site - falta o blog. */
  articles: {
    kicker: "Degustação livre",
    title: "Ideias para aplicar amanhã",
    cta: "Mais artigos",
    items: [
      { tag: "IA aplicada", name: "3 padrões de agentes que já funcionam em Compras" },
      { tag: "Liderança", name: "Como preparar sua liderança para a era da IA" },
      { tag: "Operações", name: "Do piloto ao processo: escalando IA sem drama" },
      { tag: "Cultura", name: "Aprendizagem contínua: o novo diferencial competitivo" },
    ],
  },

  closing: {
    title: "Quer falar com a gente?",
    body: "A gente está à disposição pra conversar, ouvir suas ideias e te ajudar a descobrir o curso ou experiência perfeita para você, sua empresa ou sua equipe.",
    quote:
      "Acreditamos que um bom café e uma boa conversa iluminam as possibilidades",
  },

  /** Perguntas e respostas da lâmina "IAgentics Academy" do deck
   *  IAgentics_Clientes_V3.pptx. Mesmas regras do FAQ do Nexo: resposta que se
   *  sustenta sozinha, em uma ou duas frases, sem accordion. */
  /**
   * O convite em vídeo (2026-09-09). Gravação de 7min31 em que a escola se
   * apresenta: a pergunta que abre ("quanto custa não ter conhecimento?"), o
   * método co-construído com RH e liderança, os formatos, os clientes e o
   * convite para conversar.
   *
   * Fica LOGO ABAIXO DA CAPA desde 2026-09-09, a pedido do Rodrigo — logo
   * depois da faixa da plataforma online, que é o último bloco do hero. Ele
   * nasceu colado ao contato porque termina literalmente com "contate a gente";
   * esse encaixe foi trocado pela primeira dobra. O custo de subir sete minutos
   * e meio é competir com as seções que dizem o mesmo em texto escaneável, e o
   * que o compensa é `preload="none"`: quem só varre a página não baixa um byte
   * do vídeo.
   *
   * TOCA A 1,25× POR PADRÃO, a pedido do Rodrigo. O arquivo continua com 7min31
   * de mídia; o visitante gasta ~6min01. Nem esse número nem a velocidade
   * aparecem na tela — o Rodrigo pediu as duas linhas fora em 2026-09-09, junto
   * com a nota das legendas. Quem quiser 1× troca no menu do próprio player, e
   * quem quiser o tempo devolvido à página tem só que devolver `duracao` aqui e
   * a linha correspondente em Convite.tsx.
   *
   * O TÍTULO É O QUE SOBROU DIZENDO O TAMANHO: "em seis minutos". Sem a linha
   * de duração, e com `preload="none"` fazendo o controle mostrar "0:00" até
   * alguém apertar play, ele é a única pista de quanto o vídeo dura antes do
   * clique. Quem mexer no título, saiba que está mexendo nisso também.
   */
  convite: {
    eyebrow: "Convite",
    titulo: "A escola, em seis minutos",
    lead: "Como a IAgentics Academy monta um programa com a sua empresa: o diagnóstico com RH e liderança, os formatos que saem disso, e o que acontece depois da aula.",
    /* O player nasce nesta velocidade; o visitante pode trocar no menu dele. */
    velocidade: 1.25,
    src: "/academy/academy-convite.mp4",
    poster: "/academy/academy-convite-poster.jpg",
    legendas: "/academy/academy-convite.vtt",
    label: "Convite em vídeo da IAgentics Academy, 7 minutos e 31 segundos, com legendas em português",
  },

  faq: {
    eyebrow: "Perguntas frequentes",
    titulo: "O que perguntam sobre a Academy",
    itens: [
      {
        pergunta: "Para quem é a IAgentics Academy?",
        resposta:
          "A Academy é uma escola de negócios para quem precisa de resultados imediatos com IA no dia a dia: lideranças e C-level, times de negócio e operação, empresas sem estrutura de dados madura e orçamentos enxutos.",
      },
      {
        pergunta: "Precisamos ter uma estrutura de dados madura para começar?",
        resposta:
          "Não. Empresas sem estrutura de dados madura estão entre o público da Academy — os programas conectam estratégia, cultura e ferramenta prática, sem exigir uma base pronta.",
      },
      {
        pergunta: "O que a Academy ensina, na prática?",
        resposta:
          "Fundamentos de IA aplicados ao negócio, análise de dados com IA, automações com assistentes e agentes de IA, uso seguro e governança, e cultura e gestão da mudança.",
      },
      {
        pergunta: "Em quais formatos a capacitação acontece?",
        resposta:
          "Da imersão executiva à capacitação de times inteiros: trilhas In Company, workshops práticos, plataforma online e mentoria executiva.",
      },
      {
        pergunta: "A formação termina em teoria ou em algo aplicado?",
        resposta:
          "Toda trilha termina em projeto aplicado — a Academy existe para quem precisa de resultado no dia a dia, não de conteúdo para assistir.",
      },
      {
        pergunta: "Dá para estudar sem contratar uma trilha para a empresa?",
        resposta:
          "Sim. A plataforma online é um dos formatos da Academy: assinatura mensal com acesso a todo o acervo de formações, no seu ritmo e com certificado ao concluir.",
      },
    ],
  },
} as const;

/* ---------------------------------------------------------------------------
   IA SPEND LAB

   Transcrito do DOM de www.iagentics.com.br/academy/ai-spend-lab. As palavras
   são as de vocês.

   Uma correção de semântica: no site atual o <h1> é "IA Spend Lab" e a frase
   "Implemente IA com Mente, Método e Cultura" não é cabeçalho nenhum. Aqui o
   nome do produto virou kicker e a frase virou o h1 - é ela que diz o que a
   página oferece, e é ela que um buscador precisa ler.

   O hero NÃO gira: observado por 45s, um título só.
--------------------------------------------------------------------------- */

export const spendLab = {
  hero: {
    kicker: "IA Spend Lab",
    headline: "Implemente IA com Mente, Método e Cultura",
    subtext:
      "Uma solução da IAgentics Academy que combina aprendizagem, consultoria, diagnóstico de maturidade e formação aplicada para usar IA com propriedade, governança e resultados.",
    ctaPrimary: "Diagnose de maturidade de IA",
    ctaSecondary: "Fale conosco",
    /** O lockup da Academy fica acima do H1 no site de vocês: o Spend Lab é um
     *  produto da Academy, e a capa diz isso antes de dizer qualquer outra coisa. */
    logo: "/spend-lab/academy-lockup.png",
    /** Decorativo, em loop mudo atrás do véu. Medido no site de vocês: este vídeo
     *  está em y=-25, ACIMA do h1 - é mesmo o cabeçalho, não outra seção. */
    videoSrc: "/spend-lab/ai-spend-lab-header-video.mp4",
    videoPoster: "/spend-lab/ai-spend-lab-header-poster.jpg",
  },

  /** Os quatro pilares. Aqui a numeração diz algo verdadeiro: é uma sequência. */
  pillars: {
    title: "IA é um pilar da Transformação Digital",
    items: [
      { name: "Diagnose & Maturidade", body: "Entrevistas, questionários e visão estratégica do negócio" },
      { name: "Design & Mapeamento", body: "Fluxos, procedimentos, desperdícios e Cultura" },
      { name: "Transformação Digital", body: "Dados, repositórios, modelos estatísticos e novos processos" },
      { name: "AI First", body: "Automação, mentoria, assistências e formação" },
    ],
  },

  syllabus: {
    kicker: "Ementa",
    title: "O que você aprende nas 8 semanas",
    lead: "Cada semana combina aula ao vivo, mentoria individual e entrega concreta aplicada ao seu contexto real.",
    items: [
      {
        name: "Diagnóstico de maturidade e governança de IA",
        body: "Avaliar o estágio atual de IA na sua empresa: usos ativos, riscos operacionais, nível de literacia do time e prontidão cultural.",
        deliverable: "Diagnóstico de maturidade em IA",
      },
      {
        name: "Inventário e critério de ferramentas e riscos",
        body: "Mapear e classificar ferramentas em uso, identificar duplicidades, avaliar custo, risco jurídico e critérios de adoção responsável.",
        deliverable: "Inventário e critérios de ferramentas",
      },
      {
        name: "Casos de uso e priorização de valor",
        body: "Selecionar iniciativas de IA com maior potencial de ROI, alinhadas à estratégia e à capacidade de execução do time.",
        deliverable: "Portfólio priorizado de casos de uso",
      },
      {
        name: "Dados, prompts e engenharia de contexto",
        body: "Estruturar bases de dados, bibliotecas de prompts e padrões de contexto para uso consistente e seguro da IA.",
        deliverable: "Biblioteca de prompts e padrões",
      },
      {
        name: "Automação de fluxos e agentes de IA",
        body: "Desenhar e implementar agentes e automações que resolvem gargalos reais dos processos e áreas de negócio.",
        deliverable: "Piloto de agente ou automação",
      },
      {
        name: "Métricas, ROI e governança contínua",
        body: "Definir indicadores, políticas de uso, comitês e ritos que sustentam a adoção de IA com segurança e resultado.",
        deliverable: "Painel de métricas e política de uso",
      },
      {
        name: "Cultura, capacitação e liderança em IA",
        body: "Formar lideranças e times para atuar com IA no dia a dia, com mentalidade experimental e responsabilidade.",
        deliverable: "Plano de capacitação e comunicação",
      },
      {
        name: "Roadmap 12 meses e plano de escala",
        body: "Consolidar aprendizados em um roadmap acionável de IA para os próximos 12 meses, com metas e responsáveis.",
        deliverable: "Roadmap de IA 12 meses",
      },
    ],
  },

  /**
   * "Veja o IA Spend Lab na prática" - a seção que faltava.
   *
   * Eu tinha apontado esta seção para o vídeo do cabeçalho, o que era errado: no
   * site de vocês ela carrega OUTRO vídeo, um embed do Google Drive com 2min37 de
   * apresentação falada, legendas queimadas e áudio. Baixei o arquivo (452 MB de
   * master em 4K) e recomprimi para 720p, 16 MB.
   *
   * Este NÃO toca sozinho. Os outros vídeos do site são decoração muda em loop;
   * este é conteúdo com narração, e vídeo com voz que começa sem ser pedido é
   * hostil. Vai com controles, poster e preload="none": zero byte até alguém
   * apertar o play.
   */
  practice: {
    title: "Veja o IA Spend Lab na prática",
    lead: "Método, governança e cultura: entenda como transformamos o uso de IA na sua empresa em resultado mensurável.",
    src: "/spend-lab/spend-lab-na-pratica.mp4",
    poster: "/spend-lab/spend-lab-na-pratica-poster.jpg",
    label: "Apresentação do IA Spend Lab em vídeo, 2 minutos e 37 segundos",
  },

  partners: {
    title: "Parceiros que fomentam e agregam",
    logos: [
      { name: "Desk Manager", src: "/spend-lab/deskmanager.png", w: 600, h: 253 },
      { name: "Claude Partner Network", src: "/spend-lab/claude-partner-network.png", w: 600, h: 232 },
      { name: "Microsoft AI Cloud Partner", src: "/spend-lab/microsoft.png", w: 600, h: 600 },
      { name: "Oracle", src: "/spend-lab/oracle.png", w: 600, h: 78 },
    ],
  },

  method: {
    title: "Como funciona IA Spend Lab?",
    cta: "Quero o diagnóstico",
    items: [
      { name: "Diagnóstico de maturidade de IA", body: "Avaliar a situação atual da aplicabilidade de IA em sua empresa, entendendo os recursos utilizados, riscos existentes, nível de conhecimento do Capital Humano e custeios gerais." },
      { name: "Políticas e Procedimentos", body: "Desenvolver uma política com boas práticas descrevendo o que deve ser usado, o que não deve ser usado, responsáveis e procedimentos de aplicação." },
      { name: "Formação e Cultura AI First", body: "Desenhar trilhas de aprendizagem por áreas de negócio que realmente promova a adoção com senso de pertencimento e governança." },
      { name: "Ferramentas e Riscos", body: "Mapear e classificar ferramentas em uso, identificar duplicidades, avaliar custos, riscos jurídicos e critérios de adoção responsável." },
      { name: "Comitê de Priorização", body: "Criar critérios para definir as iniciativas a serem priorizadas com o nível de viabilidade, nível de esforço, nível de risco e nível de alinhamento estratégico." },
      { name: "Mentoria de implantação de cases", body: "Promover mentoria para as iniciativas reais de IA oriundas do comitê de priorização e da formação nas trilhas de aprendizagem." },
      { name: "Roadmap 100 dias com IA", body: "Transformar aprendizados em plano de execução das iniciativas de IA com cronograma, responsáveis e indicadores de performance." },
      { name: "Summit IA – Pitch de Projetos & Resultados", body: "Consolidar os projetos priorizados numa apresentação executiva aos stakeholders." },
    ],
  },

  /** A tabela comparativa - o argumento de venda mais direto da página. */
  comparison: {
    title: "Começamos pelo contexto, processos e pessoas.",
    subtitle: "Ferramenta é importante, mas método é essencial.",
    columnA: "Formatos existentes",
    columnB: "IA Spend Lab",
    rows: [
      ["Treinamento genérico de ferramentas", "Formação personalizada aplicada a área de negócio"],
      ["Pilotos iniciados sem continuidade", "Continuidade de iniciativas válidas"],
      ["Uso individual e sem governança", "Governança e política para prática coletiva"],
      ["Foco em prompt e cases de outras empresas", "Foco nos desafios e dificuldades"],
      ["Engajamento inicial", "Motivação não se perde, assistimos até o fim"],
    ],
  },

  audience: {
    title: "Nasceu pra quem o IA Spend Lab",
    lead: "Áreas que precisam obter consciência e que precisam implementar método de aplicação da IA sem improviso",
    items: [
      "Gente & T&D",
      "TI & TD",
      "Finanças, Gestão de Gastos & Suprimentos",
      "Áreas de Negócios",
      "Liderança & Executivos",
    ],
  },

  closing: {
    title: "Quer falar com a gente?",
    body: "A gente está a disposição pra conversar, ouvir suas ideias e te ajudar a descobrir a forma ou a experiência perfeita para você, sua empresa ou sua equipe.",
    quote: "Acreditamos que um bom café e uma boa conversa ilumina as possibilidades",
  },

  /** Perguntas e respostas da lâmina "IA Spend Lab" do deck
   *  IAgentics_Clientes_V3.pptx (as três frentes: diagnóstico, consultoria
   *  aplicada e formação aplicada). Mesmas regras dos outros FAQs. */
  faq: {
    eyebrow: "Perguntas frequentes",
    titulo: "O que perguntam sobre o IA Spend Lab",
    itens: [
      {
        pergunta: "Por onde começa um projeto do IA Spend Lab?",
        resposta:
          "Pelo diagnóstico de maturidade: mapeamento de processos, avaliação da qualidade e disponibilidade dos dados e da prontidão de time e tecnologia, com entrega de um relatório de quick wins priorizados.",
      },
      {
        pergunta: "Como o IA Spend Lab escolhe onde aplicar IA primeiro?",
        resposta:
          "Os casos de uso são desenhados por ROI e organizados num roadmap de implantação por ondas — começa pelo que paga a conta mais rápido, não pelo que é mais bonito de demonstrar.",
      },
      {
        pergunta: "Quem cuida das regras de uso e da governança da IA?",
        resposta:
          "O IA Spend Lab entrega um modelo de governança e políticas de uso junto com a implantação, porque uso seguro é parte do método, não um anexo no fim do projeto.",
      },
      {
        pergunta: "Como saber se a implantação deu resultado?",
        resposta:
          "O projeto define indicadores de economia e produtividade — o resultado é medido nos números da operação, não na percepção do time.",
      },
      {
        pergunta: "O que acontece depois que a IA entra em operação?",
        resposta:
          "Vem a formação aplicada: capacitação hands-on por perfil, playbooks e prompts de compras, acompanhamento pós-implantação e evolução contínua dos agentes.",
      },
      {
        pergunta: "O IA Spend Lab é consultoria ou treinamento?",
        resposta:
          "Os dois, na mesma frente: diagnóstico e consultoria aplicada desenham o caminho, e a formação coloca o time de suprimentos operando com IA no dia a dia.",
      },
    ],
  },
} as const;

export const contact = {
  headline: "Vamos conversar",
  lead: "Conte onde o time de suprimentos perde mais tempo hoje. Respondemos com um próximo passo concreto.",
  /* WhatsApp PRIMEIRO (2026-08-19): o Search Console mostrou três das oito
     consultas do período procurando telefone ("tem algum telefone", "preciso
     telefone") — chegava gente querendo falar agora e o site só oferecia
     formulário. O texto do link já vai preenchido para sabermos que a conversa
     veio do site. */
  social: [
    { label: "WhatsApp", href: "https://wa.me/5515998714091?text=Ol%C3%A1%21%20Vim%20pelo%20site%20da%20IAgentics." },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/iagentics/" },
    { label: "Instagram", href: "https://www.instagram.com/iagentics/" },
  ],
  /** O número em forma legível, para quem prefere ligar ou salvar o contato. */
  whatsapp: { label: "WhatsApp", numero: "(15) 99871-4091" },
  form: {
    name: { label: "Nome", placeholder: "Como podemos te chamar" },
    email: { label: "E-mail corporativo", placeholder: "voce@suaempresa.com.br" },
    company: { label: "Empresa", placeholder: "Nome da empresa" },
    message: {
      label: "Onde o time perde mais tempo",
      placeholder: "Cotações, contratos, análise de gastos, homologação de fornecedores",
      helper: "Quanto mais específico, mais direto conseguimos responder.",
    },
    submit: "Vamos conversar",
    /** Aviso de LGPD sob o botão (2026-12-16, reunião de revisão do site). */
    lgpd: {
      texto: "Usamos estes dados só para responder ao seu contato, conforme a LGPD. Saiba mais na",
      link: "Política de Privacidade",
    },
    sending: "Enviando",
    success: "Mensagem recebida. Retornamos em até um dia útil.",
    errors: {
      name: "Informe seu nome.",
      email: "Informe um e-mail válido.",
      message: "Conte brevemente onde o time perde tempo hoje.",
      submit: "Não foi possível enviar agora. Tente novamente em instantes.",
    },
  },
} as const;

export const footer = {
  note: "Agentes de IA para Compras e Gestão de Gastos.",
  /** Dados da empresa no rodapé (2026-12-16, reunião de revisão do site), os
   *  mesmos da Política de Privacidade. */
  empresa: {
    razao: "IAgentics LTDA",
    cnpj: "CNPJ 56.920.339/0001-60",
    endereco: "Rua Barão de Teffé, 160, conjunto 505, Jardim Ana Maria, Jundiaí/SP, CEP 13.208-760",
    email: "contato@iagentics.com.br",
  },
} as const;

/* ---------------------------------------------------------------------------
   ARTIGOS

   O corpo de cada artigo NÃO mora aqui — mora em `content/artigos/*.md`, e a
   regra de "toda string visível em content.ts" continua valendo para o que ela
   sempre cobriu: a copy da interface. Texto longo autoral é outra categoria de
   conteúdo, tem ciclo de revisão próprio e ganha diff legível em arquivo
   separado.

   O que está aqui é a moldura: título da listagem, rótulos e estado vazio.
--------------------------------------------------------------------------- */

/** Explicações animadas dentro dos artigos (2026-10-07, pedido do Rodrigo,
 *  estilo "explainer" do prompt-motion.com). Entram no corpo pelo marcador
 *  `<!-- explicador:<id> -->` no markdown. O texto de cada passo é texto de
 *  verdade na página: buscador e leitor de tela leem tudo, a animação só
 *  acende um passo de cada vez. */
export const explicadores = {
  pausar: "Pausar explicação",
  continuar: "Continuar explicação",
  mapaDeCotacao: {
    titulo: "Mapa de cotação em 30 segundos",
    rotuloPasso: (n: number, total: number) => `${n} de ${total}`,
    passos: [
      "Tudo começa numa requisição: três itens, com quantidade.",
      "Cada fornecedor responde a mesma lista. Quem não tem o item deixa em branco.",
      "O mapa põe as propostas lado a lado e destaca o melhor preço de cada linha.",
      "Só o fornecedor C cotou tudo: R$ 500.280. O melhor de cada linha soma R$ 485.280, R$ 15.000 a menos.",
      "Preço não decide sozinho: o prazo entra no mapa, e o motivo da escolha fica registrado.",
    ],
    colunas: { item: "Item", qtd: "Qtd", fornecedores: ["Fornecedor A", "Fornecedor B", "Fornecedor C"] },
    itens: [
      { nome: "Notebook 14\"", qtd: "100", precos: ["4.380", "4.410", "4.520"], melhor: 0 },
      { nome: "Monitor 24\"", qtd: "40", precos: ["899", "—", "872"], melhor: 2 },
      { nome: "Dock USB-C", qtd: "40", precos: ["—", "310", "335"], melhor: 1 },
    ],
    totais: { rotulo: "Total cotado", valores: ["R$ 473.960", "R$ 453.400", "R$ 500.280"], completo: 2, nota: "cotou todos os itens" },
    combinacao: { rotulo: "Melhor de cada linha", valor: "R$ 485.280", economia: "R$ 15.000 a menos que o único fornecedor completo" },
    prazo: { rotulo: "Prazo", valores: ["15 dias", "7 dias", "25 dias"] },
    motivo: "Motivo registrado: o monitor do fornecedor C chega em 25 dias e cabe no prazo da RC, de 30.",
    notaUnidade: "Preços unitários em R$.",
  },
} as const;

export const artigos = {
  /** Bloco no fim de cada artigo (2026-10-29): os artigos trazem gente da
   *  busca e não levavam para lugar nenhum. */
  ctaCursos: {
    eyebrow: "IAgentics Academy",
    titulo: "Leve isso para o seu dia a dia",
    texto: `As trilhas de IA aplicada e de Compras, Vendas & Supply 4.0 estão na assinatura da IAgentics Academy, na Solution, a plataforma online do Pecege. ${PRECO_MENSAL} por mês, com 7 dias de garantia.`,
    cta: "Conhecer as trilhas",
  },
  /** Divulgação do pacote de e-books do Rodrigo, no fim de cada artigo
   *  (2026-12-09, pedido dele). Link externo (Hotmart); sem preço no texto,
   *  porque ele muda lá e aqui ficaria velho. */
  ctaEbooks: {
    eyebrow: "E-books",
    titulo: "Pacote com 3 e-books de IA em Compras",
    texto:
      "IA generativa no dia a dia de Compras, como medir o ROI da IA e as práticas globais de Procurement, em três e-books reunidos num pacote só, do Rodrigo Costa.",
    cta: "Conhecer o pacote",
    href: "https://rgoalves.hotmart.host/pacote-3-ebooks-ia-compras",
  },
  /* `meta` é o que vai para <title> e <meta description>; `hero.titulo` é o
     H1 na tela, e os dois NÃO são a mesma coisa. Na página, "Artigos" basta:
     a pessoa já sabe onde está. No resultado de busca ela não sabe, e foi por
     isso que o Bing marcou os dois como curtos em 2026-09-14. */
  meta: {
    /* Título completo, com a marca, a pedido (Prompt 2 de SEO, 2026-10-09):
       vai como `absolute` na página, sem o sufixo do template. */
    titulo: "Artigos sobre IA em Compras e Gestão de Gastos | IAgentics",
    descricao:
      "Artigos e guias da IAgentics sobre sourcing, spend analysis, tail spend e agentes de IA em Compras, com exemplos práticos para times de Procurement.",
  },
  hero: {
    eyebrow: "IAgentics",
    titulo: "IA aplicada a Compras: artigos e guias",
    /* Dois parágrafos de verdade (2026-10-09): o Google rastreou a /artigos e
       não indexou, porque ela era só uma lista de links. */
    intro: [
      "Os artigos da IAgentics são escritos para quem trabalha em Compras e Procurement: compradores, gestores de categoria, líderes de suprimentos e quem responde pelo orçamento da área. Cada texto parte de um problema do dia a dia, como uma cotação que demora, um gasto que ninguém acompanha ou um projeto de IA que precisa de justificativa.",
      "Os temas estão organizados em quatro frentes: sourcing e cotação, spend e tail spend, IA e agentes em Compras, e ROI e business case. Em todos mostramos o que dá para delegar a uma IA, o que continua com o comprador e como medir o resultado antes de ampliar o uso.",
    ],
  },
  /** As categorias, na ordem em que aparecem na listagem. Todo artigo tem de
   *  usar uma delas (lib/artigos.test.ts confere). */
  categorias: ["Sourcing e cotação", "Reforma Tributária", "Spend e tail spend", "IA e agentes em Compras", "ROI e business case", "IA nos negócios", "Dados e indicadores", "Gestão e estratégia"],
  /** O bloco de artigos no pé da home, da /nexo, da /spend-lab e da /academy
   *  (2026-11-04). Existe pelo Search Console: a /artigos foi rastreada e não
   *  indexada, e artigo sem link das páginas fortes do site fica à margem. */
  relacionados: {
    eyebrow: "Artigos",
    titulos: {
      home: "Para ler antes da conversa",
      nexo: "Para entender o processo de compras com IA",
      "spend-lab": "Para entender os gastos da sua área",
      academy: "Para começar a usar IA em Compras",
      cursos: "Para aplicar IA em Compras no dia a dia",
    },
    todos: "Ver todos os artigos",
  },
  rotulos: {
    /* "3 min de leitura" — o número vem calculado do próprio texto. */
    leitura: "min de leitura",
    por: "por",
    voltar: "Todos os artigos",
    publicadoEm: "Publicado em",
    perguntas: "Perguntas frequentes",
  },
  /* A listagem só é linkada quando existe artigo publicado, então este texto
     é rede de segurança: se alguém chegar por URL direta antes da primeira
     publicação, encontra uma frase honesta em vez de uma página em branco. */
  vazio: "Ainda não há artigos publicados. Em breve.",
} as const;

/**
 * Fotografia: Pexels (licença livre, atribuição não obrigatória).
 * Registrada aqui para rastreabilidade, e deliberadamente NÃO exibida como legenda
 * decorativa sobre as imagens.
 *   /hero-operations.jpg ... Angelyn Sanjorjo
 *   /agent-contratos.jpg ... Biekir Litovchenko
 *   /academy-formacao.jpg .. Yan Krukau
 *   /agent-spend.jpg ....... Yan Krukau
 */
export const photoCredits = [
  { file: "/hero-operations.jpg", photographer: "Angelyn Sanjorjo", source: "Pexels" },
  { file: "/agent-contratos.jpg", photographer: "Biekir Litovchenko", source: "Pexels" },
  { file: "/academy-formacao.jpg", photographer: "Yan Krukau", source: "Pexels" },
  { file: "/agent-spend.jpg", photographer: "Yan Krukau", source: "Pexels" },
] as const;

/* ---------------------------------------------------------------------------
   PÁGINA DE PRODUTO DO NEXO (/nexo)

   Os slots de mídia abaixo estão RESERVADOS. Para publicar um asset real, basta
   preencher `src` - o componente MediaSlot troca sozinho do quadro reservado para
   a imagem ou o vídeo. Nenhum componente precisa ser editado.

   Origem do conteúdo: IAgentics_Clientes_V2.pptx (slide 5) para a entrega embarcada
   e os 5 agentes; IAgentics_Presentation 2026.pptx (slides 6 a 9) para diferenciais,
   os 4 passos e os dois casos. Os números dos casos são da própria apresentação de
   vocês - confirmem antes de publicar.
--------------------------------------------------------------------------- */

export const nexoPage = {
  /** Vídeo comercial logo depois da capa (Nexo_Compras_v11_Comercial_60s,
   *  2026-10-06). Título com as palavras do próprio vídeo. */
  videoComercial: {
    eyebrow: "Nexo Compras em 1 minuto",
    titulo: "Peça. Cote. Autorize.",
    lead: "A compra inteira em um minuto: o pedido feito em conversa com a MIA, a cotação respondida como no Excel e a aprovação pela faixa de valor. Ninguém aprova a própria demanda.",
    src: "/nexo/nexo-comercial.mp4",
    label: "Vídeo comercial do Nexo Compras, com um minuto de duração.",
  },
  /** Faixa da demonstração, depois do fluxo de Compras (2026-12-02, pedido
   *  do Rodrigo: "inclui o CTA para a demo na página"). A capa já tem o botão;
   *  aqui ele volta para quem acabou de ver o fluxo. */
  demo: {
    eyebrow: "Nexo Demo",
    titulo: "Teste o Nexo Compras agora",
    texto: "Leve uma compra do pedido à ordem de compra, com dados fictícios, direto no navegador e sem cadastro.",
    cta: "Testar o Nexo Demo",
  },
  differentiators: {
    title: "Por que o Nexo é diferente",
    items: [
      {
        title: "Roda dentro do seu ambiente",
        body: "Os agentes operam no Desk Manager que sua empresa já usa. Não é mais um sistema para o time aprender.",
      },
      {
        title: "Dados sensíveis não saem",
        body: "As informações permanecem no servidor da sua empresa durante toda a operação dos agentes.",
      },
      {
        title: "Integra ao que já existe",
        body: "Conecta ao ERP e ao e-procurement em uso, sem reescrever a operação de suprimentos.",
      },
      {
        title: "Vertical em Compras",
        body: "Construído para requisição, cotação, gastos, fornecedores e contratos. Não é um assistente genérico.",
      },
    ],
  },

  steps: {
    title: "Como começamos",
    lead: "Da primeira conversa à operação em quatro passos.",
    closing: "Semanas, não anos. Sem reescrever a operação da empresa.",
    items: [
      { name: "Diagnóstico", body: "Mapeamos onde o tempo se perde hoje." },
      { name: "Configuração", body: "Desenhamos os agentes sob medida." },
      { name: "Integração", body: "Conectamos aos sistemas atuais." },
      { name: "Operação", body: "Os agentes assumem e passam a gerar dados." },
    ],
  },

  results: {
    title: "Resultados em produção",
    /** Números da apresentação da IAgentics. Confirmar antes de publicar. */
    items: [
      {
        metric: "−50%",
        unit: "no ciclo de contratos",
        client: "Indústria química brasileira",
        area: "Compras e Jurídico",
        before: "Conferência manual de contratos com centenas de fornecedores.",
        after:
          "O agente revisa e sinaliza cláusulas, analisa riscos pela política interna e sugere melhorias.",
      },
      {
        metric: "−90%",
        unit: "do tempo na análise de gastos",
        client: "Indústria de alimentos brasileira",
        area: "Compras",
        before: "Relatório mensal revisando mais de 10 mil linhas em planilha.",
        after:
          "O agente classifica as linhas por categoria no modelo UNSPSC e aprende com o feedback do time.",
      },
    ],
  },

  /* ------------------------------------------------------------------------
     Fase 1 do alinhamento ao pitch Hacktown (docs/PLANO-ALINHAMENTO-PITCH.md).
     Três blocos novos, verbatim dos slides 5, 6 e 8–11. Nasceram em /preview/nexo
     para aprovação do Rodrigo e viraram a /nexo oficial em 2026-09-04.
     ------------------------------------------------------------------------ */

  /**
   * Capa (oficial desde 2026-09-04; nasceu como prévia a pedido do Rodrigo:
   * "o mapa do orquestrador com layout e animação similar à home, na hero, e o
   * texto refletindo o orquestrador, não só o módulo de Compras").
   *
   * A headline é o título do slide 5, em duas linhas como a da home; o subtexto
   * é composto só com fatos do pitch (nove módulos, governança, ambiente do
   * cliente); a linha de plataforma é a Camada 3 do slide 6.
   */
  hero: {
    headline: ["Nexo orquestra", "toda a gestão de gastos"],
    /* 22 palavras. Teto da hero é 20; aqui a marca entra na frase e vale a
       exceção — sem "Nexo" no subtexto a headline seria a única menção. */
    subtext:
      "Dois módulos de agentes de IA, Compras e Gestão de Ativos, operando dentro do ambiente da sua empresa, com governança, segurança e gestão dos dados.",
    platform: "Entrega embarcada, integrada ao ERP do cliente. Certificação ISO/IEC 27001.",
    ctaSecundario: "Ver na prática",
    /** Botão para o Nexo Demo (/nexo/demo, promovido em 2026-11-30). */
    ctaDemo: "Testar o Nexo Demo",
    /* O que o leitor de tela recebe pelo grafo inteiro. */
    grafoAlt: "Nexo, o orquestrador, conectado a dois módulos: Compras e Gestão de Ativos.",
  },

  /** DOIS MÓDULOS DESDE 2026-12-02 (pedido do Rodrigo: "deixar apenas nexo
   *  Compras e nexo Gestão de Ativos"). Eram nove no slide 5 do pitch e seis
   *  de 2026-11-30 até aqui; saíram Spend via dados da NF, Orçamento,
   *  Contratos e Homologação Fornecedores, e com eles a seção "Na prática".
   *
   *  `compras` aponta para o fluxo que a página já conta (#fluxo-compras).
   *  Gestão de Ativos não tem descrição no pitch e entra só com o nome. */
  orquestrador: {
    eyebrow: "A plataforma",
    titulo: ["Nexo orquestra", "toda a gestão de gastos"],
    centro: { nome: "Nexo", papel: "Orquestrador" },
    modulos: [
      { id: "compras", nome: "Compras", href: "#fluxo-compras" },
      { id: "ativos", nome: "Gestão de Ativos" },
    ],
  },

  /** Slide 6: as três camadas do Nexo Compras. */
  camadas: {
    eyebrow: "Como o Nexo é construído",
    titulo: "Três camadas",
    itens: [
      {
        numero: "Camada 1",
        nome: "Agentes",
        /* Reescrito em 2026-09-04 a pedido do Rodrigo: a versão anterior
           listava os cinco agentes do Nexo Compras (RC, RFP, Contratos,
           Onboarding, Spend) como se fossem a camada inteira. A camada de
           agentes é o conjunto dos módulos (seis desde 2026-11-30) — Compras é um deles, e os
           cinco agentes vivem dentro dele.

           O `papel` de cada módulo vem do pitch (slides 6 e 8–11). Gestão de
           Ativos não tem descrição em slide nenhum e entra
           só com o nome: papel inventado aqui seria copy sem fonte. */
        texto:
          "Dois módulos de agentes de IA: Compras e Gestão de Ativos. Nos dois, a IA suporta o humano durante o processo: a decisão continua com uma pessoa.",
        modulos: [
          { nome: "Compras", papel: "Requisição, cotação, contratos, homologação e análise de gastos" },
          { nome: "Gestão de Ativos" },
        ],
      },
      {
        numero: "Camada 2",
        nome: "Orquestração",
        texto: "Motor de raciocínio Anthropic. O Nexo usa o Claude para ler, classificar e recomendar — a decisão continua com uma pessoa.",
        selo: "Claude · Anthropic",
      },
      {
        numero: "Camada 3",
        nome: "Ambiente do cliente",
        texto: "Entrega embarcada, integrada ao ERP do cliente. Certificação ISO/IEC 27001.",
        placas: [
          { src: "/partner-microsoft-v2.png", alt: "Microsoft AI Cloud Partner", w: 888, h: 182 },
          { src: "/partner-deskmanager.png", alt: "Desk Manager", w: 640, h: 200 },
          { src: "/selo-iso27001-v1.jpg", alt: "Certificação ISO/IEC 27001", w: 400, h: 400 },
        ],
      },
    ],
  },

  /** FORA DA PÁGINA DESDE 2026-12-02: os dois módulos que restavam aqui
   *  (Spend via NF e Orçamento) saíram do Nexo, e a seção "Na prática" saiu
   *  da /nexo com eles. Os textos ficam guardados porque os filmes
   *  (remotion/nexo-nf, remotion/nexo-orcamento) leem daqui.
   *
   *  Slides 8–11: um módulo por seção, no formato do pitch — três passos, um
   *  número de prova, uma frase. As telas são prints reais do produto
   *  (~/Documents/Prints, 2026-09-01), convertidas em public/nexo/. Orçamento
   *  não tem print: a seção sai com número e texto, e a tela entra quando
   *  existir. */
  naPratica: {
    eyebrow: "Na prática",
    itens: [
      {
        id: "nf",
        nome: ["Nexo", "Spend via NF"],
        passos: [
          { nome: "Recebe a nota fiscal", texto: "Lê os dados da NF e cadastra fornecedor, itens e valores no banco de dados" },
          { nome: "Classifica cada gasto", texto: "Define categoria, subcategoria, país e cadência de compra automaticamente" },
          { nome: "Gera insights de economia", texto: "Detecta consolidação e recorrência e recomenda ações de sourcing priorizadas" },
        ],
        prova: {
          rotulo: "Oportunidade mapeada",
          numero: "$216k",
          unidade: "de gasto endereçável em 6 oportunidades de consolidação",
          texto: "O agente transforma NFs em inteligência de compras: consolida fornecedores, formaliza contratos e reduz o custo de processo.",
        },
        /** Filme do módulo (remotion/nexo-nf, 2026-10-07): SUBSTITUI as duas
         *  telas abaixo na página, que ficam como registro e fonte dos dados. */
        video: {
          src: "/nexo/nexo-spend-nf-v2.mp4",
          label: "Vídeo do Spend via NF: a nota fiscal é lida, cada gasto é classificado, surgem as recomendações de sourcing e o total de $216k em oportunidades.",
          legenda: "Spend via NF em 22 segundos",
        },
        telas: [
          { src: "/nexo/nf-visao-geral.jpg", alt: "Visão geral do spend por país, categoria e fornecedor", w: 1800, h: 793, legenda: "Visão geral · spend por país, categoria e fornecedor" },
          { src: "/nexo/nf-recomendacoes.jpg", alt: "Recomendações de sourcing ordenadas por score de oportunidade", w: 1800, h: 800, legenda: "Recomendações de sourcing por score" },
        ],
      },
      {
        id: "orcamento",
        nome: ["Nexo", "Orçamento"],
        passos: [
          { nome: "Organiza o fluxo anual", texto: "Coleta estruturada por área, com prazos, versões e aprovações em um só lugar" },
          { nome: "Elimina planilhas", texto: "Consolidação automática substitui planilhas e o retrabalho manual do time financeiro" },
          { nome: "Dá visibilidade à liderança", texto: "Painéis com insights e analytics por IA: desvios, tendências e recomendações" },
        ],
        prova: {
          rotulo: "Fonte única",
          numero: "100%",
          unidade: "do orçamento consolidado sem planilhas paralelas",
          texto: "A IA lê o orçamento consolidado e entrega insights e analytics para a liderança: desvios, tendências e recomendações em tempo real.",
        },
        /** Filme do módulo (remotion/nexo-orcamento, 2026-10-07, pedido do
         *  Rodrigo): o orçamento saindo do Excel para o sistema. O módulo não
         *  tem telas, então os números do filme são ilustrativos. */
        video: {
          src: "/nexo/nexo-orcamento-v2.mp4",
          label: "Vídeo do Orçamento: as planilhas de cada área dão lugar a um formulário no sistema, o orçamento passa pela aprovação, chega consolidado e Finanças vê o painel por área com o alerta da IA.",
          legenda: "Orçamento em 22 segundos · números ilustrativos",
        },
        telas: [],
      },
    ],
  },

  /**
   * Comparativo (pitch Hacktown, slide 12). Fase 2 do plano; o Rodrigo decidiu
   * em 2026-09-04 que fica só na /nexo, não na home.
   *
   * Duas decisões de copy registradas em docs/PLANO-ALINHAMENTO-PITCH.md:
   *  - a coluna da esquerda é "SaaS de Compras", sem nomear GEP, Coupa, Ariba,
   *    ME e Nimbi — afirmar "ROI não demonstrado" sobre empresa nomeada é
   *    propaganda comparativa contestável;
   *  - ISO 27001 vira "Certificada", não "única no mercado" — exclusividade
   *    pública é difícil de sustentar se um concorrente certificar amanhã.
   * A linha "Tempo até valor" carrega o "90 dias", publicado como está.
   */
  comparativo: {
    eyebrow: "Concorrência e diferenciais",
    titulo: ["Eles vendem software.", "Nós entregamos os agentes operando."],
    colunas: ["SaaS de Compras", "IAgentics Nexo"],
    linhas: [
      { criterio: "Onde ficam os dados", saas: "Na base do fornecedor, fora da empresa", nexo: "No ERP e no servidor do cliente" },
      { criterio: "Custo de entrada", saas: "Licença anual e implantação longa", nexo: "Sem licença de plataforma" },
      { criterio: "Tempo até valor", saas: "12 a 18 meses de implantação", nexo: "Agente operando em 90 dias" },
      { criterio: "ROI comprovado", saas: "Não demonstrado", nexo: "Horas de redução de trabalho manual" },
      { criterio: "ISO/IEC 27001", saas: "Não", nexo: "Certificada" },
    ],
  },

  /**
   * Perguntas e respostas, transcritas do deck IAgentics_DeskManager_Promo.pptx
   * (Documentos/IAgentics/PPTS) — cada resposta usa os fatos da lâmina indicada,
   * nada inventado aqui.
   *
   * O formato não é decoração: é o que faz o conteúdo ser citável. Buscadores e
   * assistentes de IA extraem trechos, então cada resposta tem que se sustentar
   * SOZINHA, fora do contexto da página — por isso repetem "o Nexo" em vez de
   * "ele", e cabem em uma ou duas frases.
   *
   * Renderizadas abertas, nunca em accordion: conteúdo escondido atrás de
   * clique pode não ser lido por quem extrai a resposta.
   */
  faq: {
    eyebrow: "Perguntas frequentes",
    titulo: "O que perguntam sobre o Nexo",
    itens: [
      {
        pergunta: "O Nexo é mais um sistema para o time de Compras aprender?",
        resposta:
          "Não. O Nexo é integrado ao ERP que a empresa já usa: o pedido final sai no próprio ERP, e o time trabalha nas mesmas telas de sempre.",
      },
      {
        pergunta: "Como uma requisição de compra é aberta no Nexo?",
        resposta:
          "O chatbot MIA abre a requisição a partir de uma descrição em linguagem natural, por um formulário simples, e a IA confere se a RC está correta antes de enviá-la para Compras.",
      },
      {
        pergunta: "A IA aprova a compra sozinha?",
        resposta:
          "Não. A IA classifica o pedido por categoria, define a cadeia de aprovação por alçada e audita os dados; a aprovação final é de uma pessoa, e o sistema exige quem aprovou e por quê, com a trilha registrada no histórico.",
      },
      {
        pergunta: "O fornecedor precisa criar conta ou senha para cotar?",
        resposta:
          "Não. Cada fornecedor recebe um link único e rastreável para o Portal do Fornecedor, sem senha e sem conta, e responde preço, prazo e condições ali mesmo, com anexo.",
      },
      {
        pergunta: "Como o Nexo compara as propostas dos fornecedores?",
        resposta:
          "A IA lê os anexos e monta o mapa comparativo sozinha, pontuando cada fornecedor por preço, prazo e condições, e ainda sugere a próxima mensagem de negociação.",
      },
      {
        pergunta: "É preciso redigitar o pedido no ERP no fim do processo?",
        resposta:
          "Não. Um clique em Empacotar OC consolida requisição, cotação e proposta vencedora numa ordem de compra pronta para o ERP do cliente.",
      },
      {
        pergunta: "O Nexo mostra o gasto consolidado da empresa?",
        resposta:
          "Sim. O Spend Analysis consolida gasto total, ticket médio e concentração por fornecedor, por categoria e período, e aponta oportunidades e riscos para a próxima negociação.",
      },
      {
        pergunta: "Qual IA está por trás do Nexo?",
        resposta: "O Nexo usa o Claude, da Anthropic, e é integrado ao ERP da empresa.",
      },
      /* As quatro abaixo entraram em 2026-12-16 (reunião de revisão do site):
         prazo, preço, LGPD e ERPs. O "90 dias" é o do pitch do Hacktown. */
      {
        pergunta: "Quanto tempo leva para implantar o Nexo?",
        resposta:
          "A meta é ter o primeiro agente operando em até 90 dias. O prazo de cada empresa depende do escopo e da integração com o ERP, e fica escrito na proposta.",
      },
      {
        pergunta: "Como o Nexo é cobrado?",
        resposta:
          "Por assinatura recorrente. O valor depende do escopo, como os módulos contratados e o volume da operação, e vem na proposta depois da primeira conversa.",
      },
      {
        pergunta: "Onde ficam os dados e como o Nexo trata a LGPD?",
        resposta:
          "Os dados da operação ficam no servidor da sua empresa, e o tratamento de dados pessoais segue a LGPD (Lei 13.709/2018).",
      },
      {
        pergunta: "Com quais ERPs o Nexo se integra?",
        resposta:
          "SAP, Oracle, TOTVS e Sankhya. A ordem de compra sai pronta para o ERP; outro sistema entra na conversa do projeto.",
      },
    ],
  },
} as const;
/**
 * /cursos - página de "Em breve" da parceria IAgentics + Pecege (2026-08-28).
 *
 * Esta rota ERA a landing da plataforma própria, que foi desligada quando a
 * parceria fechou. A URL foi mantida de propósito: ela tinha acabado de ser
 * indexada pelo Google, e transformar a visita em expectativa preserva a
 * autoridade que 404 jogaria fora.
 *
 * O layout do hero é o mesmo de antes ("prateleira viva"), por pedido do
 * Rodrigo - trocam o texto e os logos, somem os botões. As capas da estante
 * agora são estáticas (CAPAS_ESTANTE): o catálogo saiu do banco junto com a
 * plataforma, e a estante é decorativa de qualquer forma.
 */
export const cursos = {
  /* 2026-10-14: a /cursos deixou de ser "em breve" e passou a vender a
     ASSINATURA da plataforma Solution, R$ 49,90 por mês (pedido do Rodrigo:
     acesso à Solution inteira; cartão, Pix ou boleto; cancelamento pelo
     WhatsApp ou e-mail, sem fidelidade). */
  meta: {
    /* Reescrito em 2026-11-04 pelo Search Console: a página aparecia para
       "plataforma solution pecege" (posição 6) e o título antigo, com 66
       caracteres, era cortado antes do que se buscava. */
    /* Desde 2026-11-25 o preço está no título (pedido do Rodrigo): o "|
       IAgentics" saiu para caber em 60 caracteres. Mudou o preço? Mude aqui
       também (o e2e confere). */
    /* 2026-11-25, segunda rodada no mesmo dia (plano de SEO da /cursos do
       Rodrigo): "cursos de IA para negócios" na frente, sem perder
       "Solution" e "Pecege", que são as buscas que já trazem impressão. */
    titulo: "Cursos de IA para Negócios na Solution Pecege: R$ 49,90/mês",
    descricao:
      "Mais de 300 horas de cursos de IA aplicada aos negócios na plataforma Solution, do Pecege. R$ 49,90 por mês, sem fidelidade. Cartão, Pix ou boleto.",
    /** Nome do produto no JSON-LD (Product + Offer): sem o preço, que já vai na oferta. */
    produto: "Plataforma Solution Pecege: cursos de IA",
  },
  /** A vitrine dos cursos da plataforma Solution, no estilo streaming
   *  (2026-10-14, pedido do Rodrigo, aba "Estrutura Plataforma" do cursos.xlsx
   *  dele): uma linha por trilha, na ordem da planilha. Curso com `capa` está
   *  publicado; sem `capa`, está em breve e vira card cinza só com o nome.
   *  As capas são os prints da plataforma que vieram na planilha, recortados
   *  da moldura da tela (306×466) e servidos de public/vitrine/. O título e
   *  o professor já estão desenhados na capa; `nome` e `professor` aqui são o
   *  que leitor de tela e buscador alcançam. Os nomes das linhas foram
   *  sugeridos pelo Rodrigo. */
  /** O filme da hero da /cursos (2026-10-14, pedido do Rodrigo: "um vídeo
   *  em motion de propaganda, estilo Apple", referência
   *  skillry.dev/ai-videos/opus-5-5). Foram quatro conceitos numa prévia; ele
   *  aprovou o 4 (ConceitoMisto, 21 s). Os textos dos outros três ficam aqui
   *  porque o 4 é montado com as cenas deles. Arquivo refeito ganha versão
   *  nova (-v5…) em `video`/`poster`: o Cloudflare guarda pelo endereço.
   *  Preço, cursos e trilhas vêm de `assinatura` e `vitrine`; aqui só as
   *  frases que existem apenas no filme. */
  /** Os vídeos de lançamento para Instagram e LinkedIn (2026-10-14, pedido
   *  do Rodrigo, opções 1 e 3 de três propostas). Composições em
   *  remotion/social/, cada uma em 9:16 (Reels, Stories) e 4:5 (feed), com
   *  trilha original sintetizada (scripts/trilha-lancamento.py). Não vão para
   *  o site: saem em out/social/. As contagens da opção 3 são calculadas da
   *  vitrine, não escritas aqui. */
  /** Os quatro depoimentos do Vinícius sobre o lançamento (gravados em
   *  2026-10-15, Dia dos Professores), editados no conceito B "moldura da
   *  marca" (escolha do Rodrigo): fundo da marca, o vídeo numa janela, tema
   *  em cima, legenda palavra a palavra embaixo, destaques da marca quando
   *  ele diz a frase-âncora e o fecho dos vídeos de lançamento. Composições
   *  em remotion/social/Depoimento.tsx; saem em out/social/. `ancora` = as
   *  palavras da fala onde o destaque entra (procuradas na transcrição). */
  depoimentos: {
    nome: "Vinícius Ferreira",
    cargo: "IAgentics Academy",
    videos: [
      {
        id: "15.42.25",
        tema: "Dia dos Professores, dia de lançamento",
        destaques: [
          { ancora: "plataforma educacional", texto: "IAgentics Academy · 6 trilhas" },
          { ancora: "resultados reais", texto: "+300 horas de aula" },
          { ancora: "valor especial", texto: "R$ 49,90 por mês" },
        ],
      },
      {
        id: "15.50.25",
        tema: "Teoria que vira prática no seu dia a dia",
        destaques: [
          { ancora: "17 anos", texto: "17 anos de educação corporativa" },
          { ancora: "plataforma educacional", texto: "IAgentics Academy · 6 trilhas" },
          { ancora: "valor especial", texto: "R$ 49,90 por mês" },
        ],
      },
      {
        id: "16.00.47",
        tema: "Você é competente ou está competente?",
        destaques: [
          { ancora: "ser competente", texto: "Ser ou estar?" },
          { ancora: "plataforma educacional", texto: "IAgentics Academy · 6 trilhas" },
        ],
      },
      {
        id: "16.11.29",
        tema: "Por que criamos a IAgentics Academy",
        destaques: [
          { ancora: "passo a passo", texto: "Teoria → passo a passo → resultado" },
          { ancora: "primeiro passo", texto: "Dê o primeiro passo" },
          { ancora: "dentro da plataforma", texto: "IAgentics Academy · 6 trilhas" },
        ],
      },
    ],
  },
  filmesSocial: {
    url: "iagentics.com.br/cursos",
    cancele: "Cancele quando quiser.",
    lancamento: {
      chegou: "Chegou.",
      linha: "Trilhas de IA aplicada aos negócios",
    },
    dentro: {
      trilhas: "trilhas",
      noAr: "cursos no ar",
      chegando: "chegando",
    },
  },
  filmeHero: {
    video: "/cursos-hero/misto-v9.mp4",
    poster: "/cursos-hero/misto-v9.jpg",
    pausar: "Pausar o filme",
    continuar: "Continuar o filme",
  },
  filmesHero: {
    tudo: {
      /* Sem ponto final nos nomes de curso (pedido do Rodrigo, 2026-10-14). */
      destaques: ["Fundamentos de IA", "Inteligência Emocional", "Power BI"],
      contagem: "+70 cursos",
      fecho: "Cancele quando quiser.",
    },
    capaAula: {
      ritmo: "Aprenda no seu ritmo.",
    },
    /** Conceito 4, pedido do Rodrigo depois de ver os três: o início do 1
     *  (com "+300 horas de aula" no lugar de "+70 cursos"), as trilhas do 2
     *  com todos os cursos passando e o fecho do 3. Os demais textos vêm dos outros três. */
    misto: {
      contagem: "+300 horas de aula",
    },
    rotina: {
      momentos: [
        { hora: "7h", onde: "No café.", curso: "Inteligência Emocional", aparelho: "celular" },
        { hora: "12h", onde: "No intervalo.", curso: "Power BI na Prática", aparelho: "notebook" },
        { hora: "22h", onde: "No sofá.", curso: "Fundamentos de IA", aparelho: "tablet" },
      ],
      fecho: "No seu ritmo.",
    },
  },
  vitrine: {
    titulo: "Trilhas de Conhecimento",
    emBreve: "Em breve",
    anteriores: "Ver cursos anteriores",
    proximos: "Ver próximos cursos",
    linhas: [
      {
        titulo: "IA, Dados & Tecnologia",
        cursos: [
          { nome: "Fundamentos de IA para Negócios", professor: "Prof. Vinícius Ferreira", capa: "/vitrine/fundamentos-de-ia-para-negocios.jpg" },
          { nome: "IA no Atendimento: do Zero à Escala", professor: "Prof. Alexandre Garcia", capa: "/vitrine/ia-no-atendimento.jpg" },
          { nome: "Data Visualization", professor: "Prof. Fabiano Castello", capa: "/vitrine/data-visualization.jpg" },
          { nome: "Trabalhando com Dados: Big Data e IA Aplicada", professor: "Prof. Fabiano Castello", capa: "/vitrine/big-data-e-ia-aplicada.jpg" },
          { nome: "Transformação Digital", professor: "Prof. Rafael Terra", capa: "/vitrine/transformacao-digital.jpg" },
          { nome: "LGPD: Lei Geral de Proteção de Dados", professor: "Prof. Gustavo Galegale", capa: "/vitrine/lgpd.jpg" },
          { nome: "Power BI na Prática", professor: "Prof. Lucas Moreira Rocha", capa: "/vitrine/power-bi-na-pratica.jpg" },
          /* A trilha "AI First" foi juntada a esta em 2026-10-19 (pedido do
             Rodrigo: os dois títulos eram redundantes). O Marketing com IA, da
             Carol Cavalcante, saiu em 2026-12-07: a parceria terminou. */
          { nome: "Análise de Dados com IA Aplicada", capa: "/vitrine/analise-de-dados-com-ia-aplicada-v2.jpg", emBreve: true, gerada: true },
          { nome: "Change Management", capa: "/vitrine/change-management-v2.jpg", emBreve: true, gerada: true },
          { nome: "Roadmap AI First", capa: "/vitrine/roadmap-ai-first-v2.jpg", emBreve: true, gerada: true },
          { nome: "Spend Management & Ativos", capa: "/vitrine/spend-management-ativos-v2.jpg", emBreve: true, gerada: true },
          { nome: "Copilot aplicado ao Microsoft 365", capa: "/vitrine/copilot-aplicado-ao-microsoft-365-v2.jpg", emBreve: true, gerada: true },
          { nome: "Skill para Negócios: Vendas, Compras e Supply", capa: "/vitrine/skill-para-negocios-vendas-compras-e-supply-v2.jpg", emBreve: true, gerada: true },
          { nome: "Lean aplicado à IA", capa: "/vitrine/lean-aplicado-a-ia-v2.jpg", emBreve: true, gerada: true },
          { nome: "Liderança AI First", capa: "/vitrine/lideranca-ai-first-v2.jpg", emBreve: true, gerada: true },
          { nome: "Gestão de Compras e Fornecedores com IA", capa: "/vitrine/gestao-de-compras-e-fornecedores-com-ia-v2.jpg", emBreve: true, gerada: true },
        ],
      },
      {
        titulo: "Estratégia, Inovação & Projetos",
        cursos: [
          { nome: "Design Thinking", professor: "Prof. Edson Barbero", capa: "/vitrine/design-thinking.jpg" },
          { nome: "Inteligência de Mercado", professor: "Prof. Edson Barbero", capa: "/vitrine/inteligencia-de-mercado.jpg" },
          { nome: "Pesquisa de Marketing", professor: "Prof. José Hernandez", capa: "/vitrine/pesquisa-de-marketing.jpg" },
          { nome: "Inovação", professor: "Prof. Léo Recondo", capa: "/vitrine/inovacao.jpg" },
          { nome: "OKR: Direcionando seu Negócio para Resultados", professor: "Prof. Gino Terentim", capa: "/vitrine/okr.jpg" },
          { nome: "Métodos Ágeis", professor: "Prof. André Ricardi", capa: "/vitrine/metodos-ageis.jpg" },
          { nome: "Gestão de Projetos & IA", professor: "Prof. André Ricardi", capa: "/vitrine/gestao-de-projetos-e-ia.jpg" },
        ],
      },
      {
        titulo: "Comunicação & Comportamento",
        cursos: [
          { nome: "Comunicação e Oratória", professor: "Parceria com Clube-Fala", capa: "/vitrine/comunicacao-e-oratoria.jpg" },
          { nome: "Comunicação Não-Violenta", professor: "Prof. Tatiana Vial", capa: "/vitrine/comunicacao-nao-violenta.jpg" },
          { nome: "Inteligência Emocional", professor: "Prof. Andrea Ribeiro Gomes", capa: "/vitrine/inteligencia-emocional.jpg" },
          { nome: "Pitch de Vendas", professor: "Parceria com Clube-Fala", capa: "/vitrine/pitch-de-vendas.jpg" },
          { nome: "Técnicas de Apresentação", professor: "Parceria com Clube-Fala", capa: "/vitrine/tecnicas-de-apresentacao.jpg" },
          { nome: "Storytelling e suas Aplicações", professor: "Prof. Max Pompilio", capa: "/vitrine/storytelling.jpg" },
        ],
      },
      {
        titulo: "Negociação & Relacionamento",
        cursos: [
          { nome: "Estratégias de Negociação", professor: "Prof. Marcelo Ramalho", capa: "/vitrine/estrategias-de-negociacao.jpg" },
          { nome: "Feedback & Comunicação", professor: "Prof. Tatiana Vial", capa: "/vitrine/feedback-e-comunicacao.jpg" },
          { nome: "Gestão de Conflitos", professor: "Prof. Tatiana Vial", capa: "/vitrine/gestao-de-conflitos.jpg" },
        ],
      },
      {
        titulo: "Liderança & Gestão",
        cursos: [
          { nome: "Pensamento Estratégico", professor: "Prof. Edson Barbero", capa: "/vitrine/pensamento-estrategico.jpg" },
          { nome: "Balanced Scorecard", professor: "Prof. Haroldo José Torres da Silva", capa: "/vitrine/balanced-scorecard.jpg" },
          { nome: "Comportamento Organizacional", professor: "Prof. Denise Moura", capa: "/vitrine/comportamento-organizacional.jpg" },
          { nome: "Liderança & Líder Coach", professor: "Prof. Denise Moura", capa: "/vitrine/lideranca-e-lider-coach.jpg" },
        ],
      },
      {
        titulo: "Compras, Vendas & Supply 4.0",
        cursos: [
          { nome: "Strategic Sourcing 4.0", capa: "/vitrine/strategic-sourcing-4-0-v2.jpg", emBreve: true, gerada: true },
          { nome: "Vendas Consultivas 4.0", capa: "/vitrine/vendas-consultivas-4-0-v2.jpg", emBreve: true, gerada: true },
          { nome: "Pipeline 4.0", capa: "/vitrine/pipeline-4-0-v2.jpg", emBreve: true, gerada: true },
          { nome: "Fundamentos de Compras", capa: "/vitrine/fundamentos-de-compras-v2.jpg", emBreve: true, gerada: true },
          { nome: "Fundamentos de Vendas", capa: "/vitrine/fundamentos-de-vendas-v2.jpg", emBreve: true, gerada: true },
          { nome: "Fundamentos de Supply Chain", capa: "/vitrine/fundamentos-de-supply-chain-v2.jpg", emBreve: true, gerada: true },
          { nome: "Gestão de Estoque 4.0", capa: "/vitrine/gestao-de-estoque-4-0-v2.jpg", emBreve: true, gerada: true },
          { nome: "Network Design Inteligente", capa: "/vitrine/network-design-inteligente-v2.jpg", emBreve: true, gerada: true },
          { nome: "Agentes S&OP", capa: "/vitrine/agentes-s-op-v2.jpg", emBreve: true, gerada: true },
        ],
      },
    ],
  },
  /** A assinatura: oferta, como funciona, formulário, autorização, perguntas
   *  e a página de retorno. O VALOR mora em lib/assinatura/regras.ts
   *  (VALOR_ASSINATURA_CENTAVOS); o texto abaixo repete "R$ 49,90" e precisa
   *  mudar junto se o preço mudar (o e2e confere os dois). */
  assinatura: {
    cta: "Assinar por R$ 49,90/mês",
    preco: PRECO_MENSAL,
    porMes: "por mês",
    /** Garantia de 7 dias (2026-10-29, item 5 da análise de performance). É o
     *  direito de arrependimento da compra online (CDC, art. 49), escrito para
     *  tirar o medo de assinar. Devolver = estornar no Asaas E cancelar no
     *  /admin (o estorno sozinho não para as próximas cobranças). */
    garantia: "Garantia de 7 dias: se desistir nesse prazo, devolvemos 100% do valor.",
    /** Âncora de preço (2026-11-25). R$ 49,90 × 12 ÷ 365 = R$ 1,64: "em média"
     *  porque num fevereiro de 28 dias passa de R$ 1,70. O teste confere a
     *  conta contra VALOR_ASSINATURA_CENTAVOS. */
    porDia: "Em média, menos de R$ 1,70 por dia.",
    /** Para quem tem dúvida antes de assinar (2026-11-25): o mesmo número do
     *  rodapé, com a mensagem pronta sobre a assinatura. */
    whatsapp: {
      texto: "Ficou com dúvida? Fale com a gente no WhatsApp",
      href: "https://wa.me/5515998714091?text=Ol%C3%A1%21%20Tenho%20uma%20d%C3%BAvida%20sobre%20a%20assinatura%20da%20Solution.",
    },
    resumo: "Acesso à plataforma Solution inteira, com as formações de IA da IAgentics. Cartão, Pix ou boleto. Cancele quando quiser.",
    comoFunciona: {
      titulo: "Como funciona",
      passos: [
        { titulo: "Assine", texto: "Preencha seus dados" },
        { titulo: "Pague como preferir", texto: "Cartão, Pix ou boleto. Todo mês a nova fatura chega no seu e-mail." },
        { titulo: "Receba o acesso", texto: "Com o pagamento confirmado, você recebe um e-mail de boas-vindas, e o acesso à Solution é liberado em até 24 horas úteis." },
        { titulo: "Cancele quando quiser", texto: "Sem fidelidade. Peça pelo WhatsApp ou e-mail; o acesso vale até o fim do mês pago." },
      ],
    },
    formulario: {
      titulo: "Assine a Solution",
      nome: "Nome completo",
      email: "E-mail",
      cpf: "CPF",
      cpfNota: "Pedido pelo Asaas para emitir a cobrança. Vai direto para ele e não fica guardado no nosso site.",
      telefone: "Celular com DDD",
      /* Dois checkboxes desde 2026-10-14 (revisão de LGPD repassada pelo
         Rodrigo): um autoriza a COBRANÇA, o outro registra que a pessoa sabe
         do COMPARTILHAMENTO com o Pecege. O segundo é ciência, não
         consentimento: sem ele o acesso não tem como ser liberado (execução
         do contrato, art. 7º, V, da LGPD), então chamar de "autorizo" seria
         prometer uma escolha que não existe. */
      consentimento: "Autorizo a cobrança mensal de R$ 49,90 até eu pedir o cancelamento.",
      compartilhamento:
        "Estou ciente de que meu nome, e-mail e telefone vão para o Pecege, responsável pela plataforma Solution, para a liberação do meu acesso.",
      privacidade: "Ver política de privacidade",
      botao: "Ir para o pagamento",
      enviando: "Gerando sua fatura…",
      erros: {
        nome: "Escreva seu nome completo.",
        email: "Confira o e-mail digitado.",
        cpf: "Confira o CPF.",
        telefone: "Informe o celular com DDD.",
        consentimento: "Marque a autorização da cobrança para continuar.",
        compartilhamento: "Marque a ciência do compartilhamento com o Pecege para continuar.",
        muitas_tentativas: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
        falha: "Não foi possível gerar a fatura agora. Tente de novo em instantes.",
      } as Record<string, string>,
    },
    faq: {
      eyebrow: "Perguntas frequentes",
      titulo: "Sobre a assinatura",
      itens: [
        { pergunta: "O que a assinatura inclui?", resposta: "Acesso à plataforma Solution, do Pecege, com as formações de IA aplicada da IAgentics, enquanto a assinatura estiver ativa." },
        /* As três seguintes (2026-11-25) respondem ao que se busca antes de
           assinar. Certificado confirmado pelo Rodrigo no mesmo dia; os
           números de cursos são conferidos contra a vitrine pelo teste. */
        { pergunta: "Os cursos têm certificado?", resposta: "Sim. Os cursos da Solution dão certificado digital emitido pelo Pecege, gerado ao fim do curso para quem assiste a pelo menos 75% do conteúdo e faz a prova final." },
        /* Redação a partir do FAQ da própria Solution (pesquisa de
           2026-11-25). Sem citar instituições além do Pecege (pedido do
           Pecege). */
        { pergunta: "Quem emite o certificado?", resposta: "O Pecege. Os cursos são da Solution, a plataforma online do Pecege, e o certificado digital é emitido pelo Pecege ao fim do curso." },
        { pergunta: "Quantas horas de aula tem a assinatura?", resposta: "Mais de 300 horas de aula, em 27 cursos publicados. Outros 18 já estão anunciados e entram na mesma assinatura, sem custo a mais, quando forem lançados." },
        { pergunta: "Como pago a mensalidade?", resposta: "Por cartão, Pix ou boleto. Todo mês o Asaas, que processa os pagamentos, envia a fatura para o seu e-mail, e você escolhe a forma de pagar." },
        { pergunta: "Quando recebo o acesso?", resposta: "Em até 24 horas úteis depois que o pagamento é confirmado. Você recebe um e-mail de boas-vindas assim que o pagamento é confirmado e outro com os dados de entrada quando o acesso à Solution é liberado." },
        { pergunta: "E se eu não gostar?", resposta: "Você tem 7 dias, contados do pagamento, para desistir e receber 100% do valor de volta. É só pedir pelo WhatsApp ou pelo e-mail contato@iagentics.com.br. Depois desse prazo, a assinatura pode ser cancelada quando você quiser, sem multa, e o acesso vale até o fim do mês pago." },
        { pergunta: "Como cancelo?", resposta: "Peça o cancelamento pelo WhatsApp ou pelo e-mail contato@iagentics.com.br. Não há fidelidade nem multa, e o acesso continua até o fim do mês já pago." },
      ],
    },
    pagina: {
      titulo: "Sua assinatura",
      eyebrow: "Assinatura da Solution",
      ola: (nome: string) => `Olá, ${nome}.`,
      pagar: "Pagar a primeira fatura",
      cancelar: "Para cancelar, fale com a gente pelo WhatsApp ou pelo e-mail contato@iagentics.com.br. O acesso continua até o fim do mês pago.",
      voltar: "Voltar para a página da assinatura",
      estados: {
        pendente: { rotulo: "Aguardando o primeiro pagamento", texto: "A fatura foi enviada para o seu e-mail. Assim que o pagamento for confirmado, você recebe um e-mail de boas-vindas, e o acesso à Solution é liberado em até 24 horas úteis." },
        ativa: { rotulo: "Assinatura ativa", texto: "Pagamento confirmado. Seu acesso à Solution é liberado em até 24 horas úteis, e você recebe um e-mail com os dados de entrada." },
        atrasada: { rotulo: "Pagamento em atraso", texto: "A última fatura ainda não foi paga. Confira o e-mail com a fatura para manter o acesso." },
        cancelada: { rotulo: "Assinatura cancelada", texto: "Não haverá novas cobranças. O acesso continua até o fim do mês já pago." },
        contestada: { rotulo: "Pagamento em contestação", texto: "Recebemos uma contestação deste pagamento. Fale com a gente para resolver." },
        estornada: { rotulo: "Pagamento estornado", texto: "O pagamento foi devolvido. Fale com a gente se quiser assinar de novo." },
        falhou: { rotulo: "Não foi possível criar a assinatura", texto: "Nenhuma cobrança foi feita. Tente assinar de novo em instantes." },
      } as Record<string, { rotulo: string; texto: string }>,
    },
  },
  /**
   * As formações, com ementa, carga horária, público-alvo e formato (Prompt 4
   * de SEO, 2026-10-09: a /cursos aparecia na posição 16 sem cliques, e não
   * dizia o que cada formação ensina). A página mostra SÓ o que estiver
   * preenchido, e o JSON-LD de Course só entra para formação com descrição.
   *
   * O que está preenchido já existia no site: o Fundamentos é o mesmo curso
   * "Fundamentos de IA aplicado aos Negócios" da Academy (8 horas, OnDemand,
   * com a mesma descrição). FALTA o Rodrigo preencher: a ementa e o público-
   * alvo dos dois, e a descrição, a carga horária e o formato do Marketing
   * com IA.
   */
  /** Depoimento escrito da Denise, compradora na Santa Helena Alimentos, sobre
   *  o curso que ela concluiu (enviado pelo Rodrigo em 2026-11-04, uso
   *  autorizado por ela). Texto VERBATIM, inclusive o nome do curso como ela
   *  escreveu. Aparece na /cursos
   *  (antes de "Como funciona") e na /bolsas (antes da inscrição), pelo mesmo
   *  componente `DepoimentoAluna`. */
  depoimentoAluna: {
    eyebrow: "Quem já fez",
    /* Os parágrafos e os **destaques** seguem a arte das redes (2026-11-04);
       o texto continua verbatim. O componente lê os ** como negrito. */
    paragrafos: [
      "Concluir o curso **Inteligência Artificial na Prática na IAgentics** foi um excelente passo na minha jornada de atualização profissional.",
      "O que mais me impressionou foi a **objetividade e o foco em resultados reais**: a metodologia foge da teoria abstrata e entrega ferramentas e aplicações que podem ser integradas de imediato à rotina.",
      "Uma experiência de aprendizado dinâmica, eficiente. **Recomendo muito para quem quer dominar IA com foco em produtividade e aplicabilidade!**",
    ],
    nome: "Denise Garcia",
    cargo: "Compradora",
    empresa: "Grupo Santa Helena",
    selo: "Early Adopter",
    /* Foto original enviada pelo Rodrigo (2026-11-04). Trocou a foto? Nome
       novo (-v3), por causa do cache do Cloudflare. */
    foto: "/depoimentos/denise-garcia-v2.jpg",
    fotoAlt: "Denise Garcia",
    /* O curso que ela chama de "Inteligência Artificial na Prática" é o
       Fundamentos (confirmado pelo Rodrigo em 2026-11-04). A citação fica
       como ela escreveu; o nome oficial vai na legenda. */
    curso: "Curso: Fundamentos de IA para Negócios, com Vinícius",
  },
  formacoes: {
    /* Na tela, "IAgentics" é o logo (pedido do Rodrigo, 2026-10-14); este é o
       nome do título para leitor de tela e buscador. */
    titulo: "As formações",
    marca: "IAgentics",
    rotulos: { cargaHoraria: "Carga horária", formato: "Formato", publico: "Para quem", ementa: "Ementa", com: "Com" },
    itens: [
      {
        nome: "Fundamentos de IA para Negócios",
        professor: "Vinícius",
        /** Banner com o professor (2026-10-14): o quadro do vídeo-convite. */
        foto: "/academy/academy-convite-poster.jpg",
        enquadre: "50% 18%",
        /* Descrição, carga horária e formato saíram da página a pedido do
           Rodrigo (2026-10-14); com eles saiu o Course do JSON-LD. */
        descricao: undefined as string | undefined,
        cargaHoraria: undefined as string | undefined,
        formato: undefined as string | undefined,
        publico: undefined as string | undefined,
        ementa: [] as string[],
      },
    ],
  },
  hero: {
    logoIagenticsAlt: "IAgentics",
    logoPecegeAlt: "Pecege",
    logoSolutionAlt: "Solution",
    /* Três marcas na abertura, e a ordem conta uma frase: QUEM produz
       (IAgentics), COM QUEM (Pecege) e ONDE vai estar (Solution). O eyebrow
       nomeia só as duas organizações porque a parceria é entre elas — a
       Solution é o destino, e quem diz isso é o h1.

       "e" em texto, não "+": o símbolo vira ruído em leitor de tela. */
    eyebrow: "IAgentics e Pecege",
    /* Opção 1 escolhida pelo Rodrigo (2026-10-14): o benefício no título, a
       parceria no texto de apoio.
       Corrigido em 2026-11-25: o texto de apoio não cita instituições além do
       Pecege (pedido do Pecege); os cursos e o certificado são do Pecege. */
    headline: "Aprenda IA aplicada aos negócios por R$ 49,90 por mês",
    /* Texto do Rodrigo (2026-08-29), verbatim. Vem em dois parágrafos: o
       primeiro informa, o segundo posiciona. */
    /* Quebrado em três partes para o nome da plataforma virar link sem
       dangerouslySetInnerHTML: a string continua inteira e revisável aqui, e o
       componente monta o <a> no meio. */
    /* Texto do Rodrigo (2026-10-14): "mais de 300 horas de aula" no lugar de
       "mais de 70 cursos de gestão", o mesmo número do filme 4 da hero. */
    subtextAntes: "As formações da IAgentics e mais de 300 horas de aula estão na ",
    subtextLink: "Solution",
    subtextDepois:
      ", a plataforma online do Pecege.",
    urlSolution: "https://plataformasolution.com.br/",
    subtextDois: "Cartão, Pix ou boleto. Garantia de 7 dias e cancelamento quando quiser.",
    /** Os números da assinatura embaixo do botão (2026-11-25). Os cursos são
     *  contados da vitrine pelo teste; certificado confirmado pelo Rodrigo. */
    numeros: [
      { valor: "+300 h", rotulo: "de aula" },
      { valor: "27", rotulo: "cursos publicados" },
      { valor: "18", rotulo: "em breve, no mesmo preço" },
      { valor: "Certificado", rotulo: "do Pecege ao concluir" },
    ],
  },
  /** Uma página por trilha (2026-11-25, plano de SEO da /cursos do Rodrigo:
   *  "hoje todas as buscas disputam uma única URL"). Nasce como PRÉVIA em
   *  /preview/cursos/<slug>; aprovada, vira /cursos/<slug>. Uma entrada por
   *  linha da vitrine, pelo título dela (o teste confere). A lista de cursos,
   *  os professores e o "em breve" vêm da vitrine; aqui só o que é da página.
   *  O texto fala dos TEMAS pelo nome dos cursos, nunca de ementa. */
  paginasTrilha: {
    migalha: "Cursos",
    publicados: (n: number) => (n === 1 ? "1 curso publicado" : `${n} cursos publicados`),
    emBreve: (n: number) => (n === 1 ? "1 em breve" : `${n} em breve`),
    listaTitulo: "Os cursos da trilha",
    outrasTitulo: "Outras trilhas na mesma assinatura",
    faqTitulo: "Antes de assinar",
    /* Descrição de busca montada com o número de cursos da vitrine. */
    descricao: (tema: string, total: number) =>
      `${total} cursos de ${tema} na plataforma Solution, do Pecege, com certificado. R$ 49,90 por mês, sem fidelidade. Cartão, Pix ou boleto.`,
    itens: [
      {
        linha: "IA, Dados & Tecnologia",
        slug: "ia-dados-e-tecnologia",
        titulo: "Cursos de IA, Dados e Tecnologia",
        tema: "IA, dados e tecnologia",
        metaTitulo: "Cursos de IA, Dados e Tecnologia | Solution Pecege",
        intro:
          "Para usar IA e dados no trabalho: dos fundamentos de IA aplicada aos negócios ao Power BI, à visualização de dados, à transformação digital e à LGPD. Inclui as formações da IAgentics, como Fundamentos de IA para Negócios.",
      },
      {
        linha: "Estratégia, Inovação & Projetos",
        slug: "estrategia-inovacao-e-projetos",
        titulo: "Cursos de Estratégia, Inovação e Projetos",
        tema: "estratégia, inovação e projetos",
        metaTitulo: "Cursos de Estratégia, Inovação e Projetos | Solution Pecege",
        intro:
          "Para planejar, inovar e entregar: Design Thinking, OKR, inteligência de mercado, pesquisa de marketing, métodos ágeis e gestão de projetos com IA.",
      },
      {
        linha: "Comunicação & Comportamento",
        slug: "comunicacao-e-comportamento",
        titulo: "Cursos de Comunicação e Comportamento",
        tema: "comunicação e comportamento",
        metaTitulo: "Cursos de Comunicação e Oratória | Solution Pecege",
        intro:
          "Para falar, apresentar e se relacionar melhor no trabalho: comunicação e oratória, comunicação não-violenta, inteligência emocional, pitch de vendas, técnicas de apresentação e storytelling.",
      },
      {
        linha: "Negociação & Relacionamento",
        slug: "negociacao-e-relacionamento",
        titulo: "Cursos de Negociação e Relacionamento",
        tema: "negociação e relacionamento",
        metaTitulo: "Cursos de Negociação e Relacionamento | Solution Pecege",
        intro:
          "Para negociar e conduzir conversas difíceis: estratégias de negociação, feedback e comunicação, e gestão de conflitos.",
      },
      {
        linha: "Liderança & Gestão",
        slug: "lideranca-e-gestao",
        titulo: "Cursos de Liderança e Gestão",
        tema: "liderança e gestão",
        metaTitulo: "Cursos de Liderança e Gestão | Solution Pecege",
        intro:
          "Para quem lidera pessoas e decide os rumos da área: pensamento estratégico, Balanced Scorecard, comportamento organizacional e liderança com o papel de líder coach.",
      },
      {
        linha: "Compras, Vendas & Supply 4.0",
        slug: "compras-vendas-e-supply",
        titulo: "Cursos de Compras, Vendas e Supply Chain",
        tema: "compras, vendas e supply chain",
        metaTitulo: "Cursos de Compras, Vendas e Supply Chain | Solution Pecege",
        intro:
          "A trilha de Compras, Vendas e Supply 4.0 está em produção: os cursos abaixo já estão anunciados e entram na mesma assinatura, sem custo a mais, quando forem lançados. Para começar agora, Estratégias de Negociação e Fundamentos de IA para Negócios já estão publicados.",
      },
    ],
  },
  /** "Para quem é" (2026-11-25, plano de SEO e conversão da /cursos): quatro
   *  áreas, cada uma com os cursos da vitrine que falam com ela, pelo NOME
   *  exato (o teste confere que cada nome existe na vitrine). Nada de ementa:
   *  o que se diz de cada curso é o título.
   *  Ordem (2026-11-27): primeiro as áreas com todos os cursos publicados
   *  (Dados, Marketing); Compras, que ainda tem cursos "em breve", vem depois. */
  paraQuem: {
    eyebrow: "Para quem é",
    titulo: "Escolha pela sua área e comece pelo curso que resolve o seu dia",
    emBreve: "em breve",
    areas: [
      {
        nome: "Dados e Tecnologia",
        texto: "Para quem monta relatórios e painéis, cuida de dados de clientes e quer começar com IA aplicada aos negócios.",
        cursos: ["Fundamentos de IA para Negócios", "Power BI na Prática", "Data Visualization", "LGPD: Lei Geral de Proteção de Dados"],
      },
      {
        nome: "Marketing e Vendas",
        texto: "Para quem cria campanhas, estuda o mercado e vende, e quer usar IA para produzir e decidir mais rápido.",
        cursos: ["Pesquisa de Marketing", "Inteligência de Mercado", "Pitch de Vendas"],
      },
      {
        nome: "Compras e Supply",
        texto: "Para quem negocia com fornecedores, cota e acompanha contratos e quer trazer IA para a rotina de Compras.",
        cursos: ["Estratégias de Negociação", "Gestão de Compras e Fornecedores com IA", "Strategic Sourcing 4.0", "Fundamentos de Compras"],
      },
      {
        nome: "Liderança e Gestão",
        texto: "Para quem lidera time, define metas e conduz projetos e mudanças na empresa.",
        cursos: ["OKR: Direcionando seu Negócio para Resultados", "Pensamento Estratégico", "Gestão de Projetos & IA", "Liderança & Líder Coach"],
      },
    ],
  },
  /* Lista de espera (2026-08-29). O desconto de 10% no lançamento foi acertado
     com o Pecege — decisão do Rodrigo na mesma data.

     O texto do consentimento nomeia o Pecege EXPLICITAMENTE porque a lista vai
     ser compartilhada com ele. Consentimento para compartilhar dado pessoal
     com terceiro precisa dizer com quem, antes — "parceiros" no genérico não
     serve, e avisar depois não conserta. Se este texto mudar, a coluna
     consentimento_em é quem diz quem aceitou sob qual versão. */
  listaEspera: {
    titulo: "Entre na lista de espera",
    lead: "Quem entrar na lista recebe 10% de desconto no lançamento e é avisado em primeiro lugar.",
    nome: "Nome",
    email: "E-mail",
    consentimento:
      "Aceito receber novidades sobre o lançamento e que meus dados sejam compartilhados com o Pecege, responsável pela plataforma Solution.",
    botao: "Quero 10% de desconto",
    enviando: "Enviando…",
    sucessoTitulo: "Pronto, você está na lista.",
    sucessoTexto: "Avisamos você assim que as formações entrarem no ar, com o desconto garantido.",
    erroNome: "Escreva seu nome.",
    erroEmail: "Confira o e-mail digitado.",
    erroConsentimento: "Marque a autorização para entrar na lista.",
    erroGeral: "Não foi possível concluir agora. Tente de novo em instantes.",
    privacidade: "Ver política de privacidade",
  },
} as const;

/**
 * Catálogo de cursos com checkout (2026-09-22) — hoje só na prévia
 * /preview/catalogo, escondida (sem senha desde 2026-09-22).
 *
 * A lista é a do Pecege desde 2026-09-26 (antes, dois cursos OnDemand da
 * Academy como provisórios). O `slug` é o que viaja no carrinho e fica gravado
 * na venda — não renomeie um slug de curso que já foi vendido.
 */
export type Tema = "rotina" | "dados" | "custos" | "estrategia" | "pessoas" | "ia";


/**
 * Diagnose de Compras, /diagnose-compras (2026-10-31, pedido do Rodrigo: "use
 * esta diagnose para criar uma página nova dentro do site"). Autoavaliação de
 * maturidade da área de Compras em 7 pilares e 38 processos, trazida do
 * `diagnose-compras.html` da IAgentics Academy (contato: Vinícius). Os textos
 * dos pilares, das réguas e da escala são os do arquivo original.
 *
 * A ORDEM dos pilares e dos processos é a identidade de cada resposta (a chave
 * "pilar-processo" que o navegador guarda e o servidor valida). Incluir,
 * tirar ou reordenar processo muda o significado das respostas salvas: troque
 * também `chaveProgresso`, para quem estava no meio começar do zero.
 */
export const diagnose = {
  meta: {
    titulo: "Diagnose de Compras: maturidade da sua área",
    descricao: "Autoavaliação de maturidade da área de Compras em 7 pilares e 38 processos, de cotação a IA. Gratuita, com o radar da sua área no final.",
  },
  chaveProgresso: "iagentics-diagnose-compras-v1",
  contato: "vinicius.ferreira@iagentics.com.br",
  capa: {
    kicker: "IAgentics Academy · Diagnose de Compras",
    titulo: "Qual é a maturidade da sua área de Compras?",
    lead: "Avalie 38 processos em 7 pilares, de cotação a IA. Cada processo tem uma régua com exemplos concretos, então você não precisa adivinhar a nota. No final você vê o radar da sua área, e a IAgentics Academy prepara as prioridades para uma conversa com você.",
    fatos: [
      { valor: "38", rotulo: "processos" },
      { valor: "7", rotulo: "pilares" },
      { valor: "12 min", rotulo: "em média" },
    ],
    cta: "Começar o diagnóstico",
  },
  abertura: {
    titulo: "Como funciona",
    texto: "Gestores avaliam como a área está hoje, onde dá para chegar em 12 meses e o impacto de cada processo no negócio. Pessoas do time avaliam só como está hoje. Quando gestor e time da mesma empresa respondem, o diagnóstico mostra onde a percepção de vocês é diferente.",
    nota: "O progresso fica salvo neste navegador. Dá para parar e voltar depois.",
    comecar: "Começar o diagnóstico",
    continuar: "Continuar de onde parei",
    zerar: "Começar do zero",
  },
  identificacao: {
    eyebrow: "Antes de começar",
    titulo: "Quem está respondendo?",
    nome: "Nome",
    email: "E-mail de trabalho",
    empresa: "Empresa",
    empresaNota: "Use o mesmo nome que seus colegas",
    cargo: "Cargo",
    whatsapp: "WhatsApp",
    opcional: "opcional",
    papel: "Seu papel na área",
    papeis: {
      gestor: { titulo: "Gestor(a) de Compras", nota: "Responde hoje, potencial e impacto" },
      time: { titulo: "Faço parte do time", nota: "Responde só como está hoje" },
    },
    consentimento: "Autorizo a IAgentics Academy a usar estas respostas e meus dados de contato para preparar o diagnóstico e falar comigo sobre ele.",
    privacidade: "Ver a política de privacidade",
    falta: "Falta preencher:",
    faltas: {
      nome: "nome",
      email: "e-mail válido",
      empresa: "empresa",
      cargo: "cargo",
      papel: "seu papel",
      consentimento: "a autorização",
    },
    voltar: "Voltar",
    seguir: "Ir para o 1º pilar",
  },
  pilar: {
    contagem: (n: number, total: number) => `Pilar ${n} de ${total}`,
    processos: (n: number) => `${n} processos`,
    instrucao: "Leia a régua de cada processo. Se a realidade fica entre duas frases, use 2 ou 4. Na dúvida, fique com a nota menor.",
    hoje: "Como está hoje",
    potencial: "Onde chegar em 12 meses",
    potencialNota: "realista, com o time atual",
    impacto: "Impacto no negócio",
    impactoNota: "1 pesa pouco · 5 crítico",
    faltaUm: "Falta responder 1 processo, marcado em destaque.",
    faltam: (n: number) => `Faltam ${n} processos, marcados em destaque.`,
    voltar: "Voltar",
    proximo: "Próximo pilar",
    enviar: "Enviar e ver a prévia",
    enviando: "Enviando...",
    tentarDeNovo: "Tentar enviar de novo",
    erroEnvio: "Não conseguimos enviar. Confira a internet e tente de novo. Se continuar, escreva para",
  },
  previa: {
    eyebrow: "Prévia do diagnóstico",
    media: "Maturidade média hoje",
    radar: "Radar de maturidade por pilar",
    hoje: "Hoje",
    em12: "Em 12 meses",
    escala: "Escala de 1 a 5",
    gestorTitulo: "As prioridades ficam para a nossa conversa",
    gestorTexto: "Suas respostas chegaram à equipe da IAgentics Academy. Vamos cruzar gap e impacto dos 38 processos e entrar em contato em até 2 dias úteis para apresentar as 5 prioridades da sua área e o plano de 12 meses.",
    maiorSalto: "Pelo que você respondeu, o maior salto possível está em",
    timeTitulo: "Obrigado por responder",
    timeTexto: (empresa: string) => `Suas respostas chegaram à equipe da IAgentics Academy e entram no diagnóstico da ${empresa}, junto com as do seu gestor.`,
    convidarTitulo: "Peça para 2 ou 3 pessoas do time responderem",
    convidarTexto: "Com o mesmo nome de empresa, o diagnóstico mostra onde você e o time enxergam a área de forma diferente. Costuma ser o achado mais útil da reunião.",
    copiar: "Copiar o link para o time",
    copiado: "Link copiado",
    mensagemTime: (link: string, empresa: string) =>
      `Oi! Estou fazendo um diagnóstico da nossa área de Compras com a IAgentics Academy. Leva uns 10 minutos: ${link} (empresa: ${empresa}, papel: "Faço parte do time").`,
    duvidas: "Dúvidas:",
    refazer: "Fazer um novo diagnóstico",
  },
  rodape: "Suas respostas vão somente para a equipe da IAgentics Academy e servem para preparar o seu diagnóstico.",
  pilares: [
    {
      nome: "Gestão de Fornecedores",
      curto: "Fornecedores",
      processos: [
        {
          nome: "Requisições e cotações (RFI, RFP, RFQ)",
          oque: "Como a área pede informação, proposta e preço ao mercado",
          regua: ["Cada comprador pede cotação do seu jeito, por e-mail", "Modelos padrão de RFI, RFP e RFQ usados por todos", "Processo digital com prazos, comparativo automático e histórico consultável"],
        },
        {
          nome: "Should cost e custo total (TCO)",
          oque: "Se a área sabe quanto um item deveria custar e o custo total de posse",
          regua: ["Compra pelo menor preço da cotação", "Abertura de custo e TCO feitas para itens críticos", "Modelos de custo atualizados guiam toda negociação relevante"],
        },
        {
          nome: "Seleção e homologação",
          oque: "Critérios para aprovar um fornecedor novo",
          regua: ["Fornecedor entra por indicação, sem critério", "Checklist de homologação documentado e aplicado", "Homologação com critérios de risco, ESG e saúde financeira, revista periodicamente"],
        },
        {
          nome: "Contratos e SLA",
          oque: "Formalização de preço, prazo, nível de serviço e multa",
          regua: ["Muitas compras sem contrato; prazos e SLA combinados de boca", "Contratos padrão nas categorias principais, com SLA", "Base de contratos com alerta de vencimento e reajuste; SLA medido"],
        },
        {
          nome: "Avaliação de desempenho do fornecedor",
          oque: "Medição de prazo, qualidade e preço entregues",
          regua: ["Só se fala do fornecedor quando há problema", "Avaliação periódica dos principais fornecedores", "Nota contínua de todos os relevantes, com plano de ação e consequência"],
        },
        {
          nome: "Percepção do fornecedor",
          oque: "Como os fornecedores enxergam a empresa como cliente",
          regua: ["Nunca perguntamos", "Pesquisa pontual com fornecedores estratégicos", "Pesquisa regular vira plano de melhoria e vantagem na negociação"],
        },
        {
          nome: "Relacionamento e desenvolvimento",
          oque: "Parceria com fornecedores estratégicos",
          regua: ["Relação apenas transacional", "Reuniões periódicas com os estratégicos", "Programa de desenvolvimento com metas conjuntas e inovação compartilhada"],
        },
      ],
    },
    {
      nome: "Categorias e Strategic Sourcing",
      curto: "Categorias",
      processos: [
        {
          nome: "Categorização do gasto",
          oque: "Agrupamento das compras em famílias, cada uma com um dono",
          regua: ["Gasto não é categorizado", "Árvore de categorias definida, com responsável", "Gasto 100% classificado automaticamente e revisado"],
        },
        {
          nome: "Matriz de risco e impacto (Kraljic)",
          oque: "Estratégia por categoria conforme risco de suprimento e impacto no negócio",
          regua: ["Todas as categorias tratadas do mesmo jeito", "Matriz feita para as categorias principais", "Estratégia por quadrante revista todo ano e ligada às metas"],
        },
        {
          nome: "Análise de mercado",
          oque: "Conhecimento de oferta, preços e tendências de cada categoria",
          regua: ["Mercado conhecido só pelos fornecedores atuais", "Estudos de mercado nas categorias críticas", "Monitoramento contínuo de preços, índices e novos fornecedores"],
        },
        {
          nome: "Política de compras e alçadas",
          oque: "Regras de quem compra, como e com qual aprovação",
          regua: ["Não existe política escrita", "Política documentada e divulgada", "Política cumprida e medida; exceções rastreadas no sistema"],
        },
        {
          nome: "Especificação técnica (SPEC)",
          oque: "Clareza do que se compra, definida com a área requisitante",
          regua: ["Pedido chega vago e muda no meio da cotação", "Modelos de especificação para itens recorrentes", "Especificação revista com engenharia e mercado para reduzir custo"],
        },
        {
          nome: "Gestão de riscos de fornecimento",
          oque: "Continuidade, dependência de fornecedor único e contingência",
          regua: ["Risco só aparece quando falta material", "Riscos mapeados nas categorias críticas", "Riscos monitorados, com fornecedor alternativo e plano testado"],
        },
      ],
    },
    {
      nome: "Planejamento e Gestão da Área",
      curto: "Planejamento",
      processos: [
        {
          nome: "Planejamento estratégico",
          oque: "Plano de Compras ligado à estratégia da empresa",
          regua: ["A área só reage a pedidos", "Plano anual de Compras escrito", "Plano ligado à estratégia, revisto por trimestre com a diretoria"],
        },
        {
          nome: "Planejamento de budget",
          oque: "Participação de Compras na construção do orçamento",
          regua: ["Orçamento feito pelo histórico, sem Compras", "Compras participa do orçamento", "Orçamento por categoria, com metas de economia acompanhadas"],
        },
        {
          nome: "Objetivos e metas",
          oque: "Metas da área e das pessoas",
          regua: ["Sem metas formais", "Metas anuais definidas para a área", "Metas desdobradas por pessoa e ligadas a resultado"],
        },
        {
          nome: "Indicadores de gestão",
          oque: "Medição do desempenho da área",
          regua: ["Não há indicadores", "Indicadores básicos medidos à mão", "Painel atualizado, discutido em rotina de gestão"],
        },
        {
          nome: "Gestão de projetos",
          oque: "Condução de projetos de melhoria e economia",
          regua: ["Projetos sem dono nem prazo", "Projetos com cronograma e responsável", "Carteira de projetos priorizada e medida pelo retorno"],
        },
        {
          nome: "Gestão de processos",
          oque: "Mapeamento e melhoria dos processos da área",
          regua: ["Processos não mapeados", "Processos principais mapeados e documentados", "Processos medidos e melhorados continuamente (Lean, PDCA)"],
        },
        {
          nome: "Planejamento de demanda e S&OP",
          oque: "Antecipação das necessidades de compra",
          regua: ["Compras só sabe da demanda quando o pedido chega", "Previsão de demanda compartilhada com Compras", "Compras participa do S&OP e se antecipa ao mercado"],
        },
        {
          nome: "Papéis e responsabilidades",
          oque: "Estrutura, funções e carga de trabalho",
          regua: ["Funções sobrepostas e sem descrição", "Papéis definidos e comunicados", "Estrutura revista por carga, competência e categoria"],
        },
      ],
    },
    {
      nome: "Negociação",
      curto: "Negociação",
      processos: [
        {
          nome: "Preparação e processo de negociação",
          oque: "Rito de preparo, condução e registro das negociações",
          regua: ["Negocia no improviso", "Roteiro de preparação com preço-alvo", "Preparação com dados, cenários e lições registradas"],
        },
        {
          nome: "Táticas aplicadas",
          oque: "Repertório de táticas usado pelo time",
          regua: ["Só pede desconto", "Time conhece e usa algumas táticas", "Táticas escolhidas por categoria e treinadas"],
        },
        {
          nome: "Análise de poder",
          oque: "Leitura de dependência mútua e alternativas (BATNA)",
          regua: ["Não analisa", "Alternativas mapeadas nas negociações grandes", "Análise de poder em toda negociação relevante"],
        },
        {
          nome: "Mensuração de saving",
          oque: "Método para medir a economia gerada",
          regua: ["Saving não é medido", "Saving medido à mão, sem método único", "Método aprovado pela controladoria e reportado todo mês"],
        },
      ],
    },
    {
      nome: "Inteligência em Compras",
      curto: "Inteligência",
      processos: [
        {
          nome: "Definição do escopo do estudo",
          oque: "Perguntas de negócio que guiam cada análise",
          regua: ["Estudos feitos sem pergunta clara", "Escopo definido antes de cada estudo", "Agenda de estudos ligada às prioridades de categoria"],
        },
        {
          nome: "Coleta de informações",
          oque: "Origem e frequência dos dados internos e de mercado",
          regua: ["Dados buscados na hora, em vários lugares", "Fontes definidas e coleta periódica", "Coleta automática de dados internos e de mercado"],
        },
        {
          nome: "Análise",
          oque: "Profundidade das análises feitas",
          regua: ["Planilhas pontuais", "Análises padrão (curva ABC, gasto por categoria)", "Análises preditivas e de cenário"],
        },
        {
          nome: "Mensuração",
          oque: "Acompanhamento do efeito das decisões tomadas",
          regua: ["Não se mede o efeito", "Resultados medidos nos projetos principais", "Todo ganho rastreado da análise até o resultado"],
        },
        {
          nome: "Disseminação",
          oque: "Como a informação chega a quem decide",
          regua: ["Informação fica com quem fez a análise", "Relatórios enviados com frequência definida", "Painéis acessíveis às áreas e à diretoria"],
        },
      ],
    },
    {
      nome: "Tecnologia e Sistemas",
      curto: "Tecnologia",
      processos: [
        {
          nome: "Sistemas ERP",
          oque: "Uso do ERP no ciclo de compra",
          regua: ["ERP usado só para registrar pedido", "Requisição, pedido e recebimento no ERP", "ERP integrado, com dados confiáveis para análise"],
        },
        {
          nome: "Ferramentas de gestão e automação",
          oque: "E-sourcing, gestão de contratos, procure-to-pay",
          regua: ["Tudo em e-mail e planilha", "Ferramentas em algumas etapas", "Jornada de compra automatizada de ponta a ponta"],
        },
        {
          nome: "Integração de dados",
          oque: "Se os sistemas conversam entre si",
          regua: ["Dados redigitados entre sistemas", "Integração nos fluxos principais", "Dados únicos e integrados, sem retrabalho"],
        },
      ],
    },
    {
      nome: "IA e Dados",
      curto: "IA e Dados",
      processos: [
        {
          nome: "Uso de IA no dia a dia",
          oque: "Quanto a IA já faz parte do trabalho do time",
          regua: ["Time não usa IA", "Uso frequente, mas individual", "IA presente nas rotinas da área, com ganho medido"],
        },
        {
          nome: "Rotinas e prompts padronizados",
          oque: "Padronização do uso de IA nas tarefas da área",
          regua: ["Cada um pergunta do seu jeito", "Biblioteca de prompts para tarefas comuns", "Agentes e rotinas automatizadas, revisados pelo time"],
        },
        {
          nome: "Governança de dados para IA",
          oque: "Regras sobre que dado pode ir para qual ferramenta",
          regua: ["Não há regra", "Regra escrita e divulgada", "Ferramentas aprovadas, regra treinada e auditada"],
        },
        {
          nome: "Qualidade e acesso aos dados de compras",
          oque: "Se os dados estão prontos para análise com IA",
          regua: ["Dados incompletos e espalhados", "Base principal organizada", "Dados limpos, atualizados e prontos para análise"],
        },
        {
          nome: "Capacitação do time em IA",
          oque: "Formação do time para usar IA em Compras",
          regua: ["Nenhuma formação", "Treinamento pontual", "Trilha contínua com casos reais da área"],
        },
      ],
    },
  ],
  /** Os cinco níveis, na ordem 1 a 5. */
  escala: [
    {
      nome: "Inicial",
      texto: "Há evidências de que a organização reconhece que a área de Compras existe e deve ser considerada junto às medidas do negócio. Entretanto, não há processos padronizados, apenas abordagens eventuais que tendem a ser aplicadas de forma isolada ou caso a caso. A abordagem da administração em geral não é organizada.",
    },
    {
      nome: "Repetitivo",
      texto: "Os processos foram desenvolvidos até o estágio em que procedimentos similares são adotados por pessoas distintas que realizam a mesma tarefa. Não há treinamento ou divulgação formais de procedimentos padronizados e as responsabilidades são deixadas a cargo das pessoas. Há um alto grau de confiança no conhecimento pessoal e consequente tendência a erros.",
    },
    {
      nome: "Definido",
      texto: "Os procedimentos foram padronizados e documentados, bem como divulgados através de treinamento. Contudo, cabe às pessoas seguir tais processos, sendo pouco provável que desvios sejam detectados. Os procedimentos em si não são sofisticados, consistindo na formalização de práticas existentes.",
    },
    {
      nome: "Gerenciado",
      texto: "É possível monitorar e mensurar o cumprimento dos procedimentos, bem como adotar medidas quando os processos aparentarem não funcionar efetivamente. Os processos estão sob constante melhoria e propiciam boas práticas. Automação e ferramentas são utilizadas de forma limitada ou fragmentada.",
    },
    {
      nome: "Otimizado",
      texto: "Os processos foram refinados ao nível das melhores práticas, com base nos resultados de melhorias contínuas e comparação de maturidade com outras organizações. Adoção de ferramentas e sistemas de gestão com intuito de automação, produtividade e resultados.",
    },
  ],
};

/**
 * DESAFIO PROVA REAL (/bolsas, 2026-11-18; plano em docs/PLANO-BOLSAS.md).
 * Nasceu como "Desafio das 50 Bolsas" (2026-11-03) e foi REFEITO em 2026-11-18
 * a pedido do Rodrigo, a partir do mapa da campanha ("Desafio PROVA REAL"):
 * inscrições de 23/11 a 05/12, resultado em 24/12, bolsa de 02/01 a
 * 02/02/2027 (30 dias), 50 bolsas, preço de fundador de R$ 29,90 por 12 meses.
 * Saíram o vídeo de entrada, os cinco critérios com pesos, as cotas e os
 * quatro posts semanais; entraram seguir a @iagenticsacademy e publicar o post
 * do desafio. A URL continua /bolsas (já foi divulgada e indexada).
 *
 * As datas que a página MOSTRA estão aqui; as que o servidor CONFERE estão em
 * lib/bolsas/regras.ts. Mudou uma, mude a outra (o teste confere as duas).
 *
 * Regulamento confirmado pelo Rodrigo em 2026-11-23, como está no ar.
 */
export const PRECO_FUNDADOR = "R$ 29,90";

export const bolsas = {
  meta: {
    titulo: "Desafio Prova Real | IAgentics Academy",
    descricao:
      "50 bolsas de 30 dias na IAgentics Academy, com chancela do Pecege, para as 50 primeiras inscrições. Inscrição gratuita em 30 segundos, de 23/11 a 05/12/2026.",
  },
  capa: {
    kicker: "Desafio Prova Real · IAgentics Academy · Pecege",
    titulo: "50 bolsas para provar com IA um problema real do seu trabalho",
    lead: "30 dias de acesso completo à IAgentics Academy, com chancela do Pecege. Inscreva-se com o seu e-mail: as 50 primeiras inscrições ganham a bolsa.",
    fatos: [
      { valor: "50", rotulo: "bolsas" },
      { valor: "30", rotulo: "dias de acesso" },
      { valor: "05/12", rotulo: "fim das inscrições" },
    ],
    cta: "Quero minha bolsa",
    gratis: "Inscrição gratuita e sem compra.",
  },
  /** A contagem regressiva da capa e do formulário. */
  contagem: {
    abre: "As inscrições abrem em",
    fecha: "As inscrições terminam em",
    dias: "dias",
    horas: "horas",
    minutos: "min",
  },
  /**
   * A oferta da capa (2026-11-03, pedido do Rodrigo: "mais destaque aos
   * benefícios, 30 dias grátis, depois 29,90, mostrar desconto vs o preço
   * atual, mostrar exclusividade"). O percentual de desconto é CALCULADO na
   * página a partir dos valores do servidor, nunca escrito aqui.
   */
  oferta: {
    gratis: "30 dias grátis.",
    depois: "Depois,",
    de: "de",
    por: "por",
    porMes: "por mês",
    desconto: (pct: number) => `-${pct}%`,
    descontoLongo: (pct: number) => `${pct}% de desconto`,
    nota: "Preço de fundador por 12 meses, só para quem participa do desafio. Chega como voucher por e-mail, e a assinatura só começa se você usar.",
    vagasNumero: "50",
    vagasRotulo: "vagas. Nenhuma a mais.",
    exclusivos: ["Só 50 vagas", "As 50 primeiras inscrições levam", "Preço de fundador só para inscritos", "Inscrições até 05/12"],
    foto: {
      /* Pexels, foto 8297058 de Mikhail Nilov (licença Pexels: uso comercial
         livre, sem atribuição obrigatória). Trocou a foto? Nome novo (-v2),
         pelo cache do Cloudflare. */
      src: "/bolsas/capa-planilha-v1.jpg",
      alt: "Profissional diante de uma planilha no notebook, com pastas e calculadora na mesa",
    },
  },
  /**
   * "O que a bolsa abre" (2026-11-03, pedido do Rodrigo: "use prints e vídeos
   * do site cursos"): o filme da hero da /cursos e as capas da vitrine. Os
   * números são CALCULADOS da vitrine na página, nunca escritos aqui.
   */
  plataforma: {
    eyebrow: "A plataforma",
    titulo: "30 dias com a plataforma inteira liberada",
    texto: "As formações de IA aplicada da IAgentics Academy e as trilhas de cursos da Solution, a plataforma online do Pecege. No seu ritmo, no computador ou no celular.",
    cursosNoAr: "cursos no ar",
    trilhas: "trilhas de conhecimento",
    chegando: "chegando na mesma plataforma",
    faixa: { pausar: "Pausar as capas", continuar: "Continuar as capas", rotulo: "Alguns dos cursos da plataforma" },
    filme: { pausar: "Pausar o filme", continuar: "Continuar o filme" },
  },
  /** O que a página diz fora da janela de inscrição. */
  fases: {
    antes: "As inscrições abrem em 23 de novembro de 2026.",
    encerradas:
      "As inscrições terminaram em 5 de dezembro. O resultado sai em 24 de dezembro, por e-mail e em post nas redes da IAgentics Academy.",
  },
  trocas: {
    eyebrow: "A troca",
    titulo: "O que você ganha e o que entrega",
    ganha: {
      titulo: "O bolsista ganha",
      itens: [
        "30 dias de acesso completo à plataforma da IAgentics Academy",
        "Grupo exclusivo do desafio no WhatsApp",
        `Preço de fundador, ${PRECO_FUNDADOR} por mês durante 12 meses, se quiser continuar depois da bolsa`,
      ],
    },
    /** O que se entrega, em números grandes. */
    numeros: [
      { valor: "2", rotulo: "respostas na inscrição: o seu e-mail e o E-Proc da sua empresa" },
      { valor: "30", rotulo: "dias usando a plataforma para resolvê-lo" },
      { valor: "1", rotulo: "depoimento de como foi, com a sua autorização" },
    ],
    entrega: {
      titulo: "O bolsista entrega",
    },
    naoSelecionado: `Quem se inscreve depois das 50 primeiras também recebe um voucher exclusivo: ${PRECO_FUNDADOR} por mês durante 12 meses, por e-mail até 10 de janeiro de 2027, válido por 15 dias.`,
  },
  quem: {
    eyebrow: "Quem pode",
    titulo: "Quem pode se inscrever",
    texto: "Maiores de 18 anos que queiram resolver um problema do próprio trabalho com IA. Uma inscrição por pessoa.",
  },
  etapas: {
    eyebrow: "Como funciona",
    titulo: "Quatro etapas, da inscrição à bolsa",
    itens: [
      {
        nome: "Inscrição",
        quando: "23 de novembro a 5 de dezembro",
        texto: "30 segundos nesta página: o seu e-mail e o E-Proc da sua empresa.",
      },
      {
        nome: "Conferência",
        quando: "depois de 5 de dezembro",
        texto: "Conferimos as inscrições pela ordem de chegada: as 50 primeiras válidas ficam com as bolsas.",
      },
      {
        nome: "Resultado",
        quando: "24 de dezembro",
        texto: "Por e-mail para todos os inscritos e em post nas redes da IAgentics Academy.",
      },
      {
        nome: "Bolsa",
        quando: "2 de janeiro a 2 de fevereiro de 2027",
        texto: "30 dias com a plataforma liberada, num problema real do seu trabalho.",
      },
    ],
  },
  /**
   * A ordem de chegada (2026-11-30, pedido do Rodrigo: "vamos reduzir a
   * fricção", e em seguida "dar as bolsas a 50 primeiras inscrições", no
   * lugar do sorteio, que pediria autorização da SPA). Substituiu os quatro
   * critérios de seleção (clareza do problema, solução em 30 dias, seguir a
   * Academy e publicar o post). Seguir a Academy ficou como convite.
   */
  ordem: {
    eyebrow: "A seleção",
    titulo: "As 50 primeiras inscrições levam a bolsa",
    itens: [
      { nome: "Uma inscrição por pessoa", texto: "Com um e-mail. Mais de um e-mail da mesma pessoa tira todas as inscrições dela da lista." },
      { nome: "Ordem de chegada", texto: "Vale a hora em que a inscrição chega ao nosso servidor. Você vê na tela, na hora, se ficou entre as 50 primeiras." },
      { nome: "Resultado em 24 de dezembro", texto: "Por e-mail para todos os inscritos e em post nas redes da IAgentics Academy." },
    ],
    instagram: { rotulo: "Seguir @iagenticsacademy", handle: "@iagenticsacademy", url: "https://www.instagram.com/iagenticsacademy" },
    nota: "Siga a IAgentics Academy para acompanhar o resultado e os conteúdos da plataforma. Seguir não muda a ordem das inscrições.",
  },
  bolsa: {
    eyebrow: "A bolsa",
    titulo: "Os 30 dias: do cadastro ao depoimento",
    periodo: "De 2 de janeiro a 2 de fevereiro de 2027.",
    passos: [
      { quando: "2 de janeiro", titulo: "Cadastro", texto: "Os bolsistas recebem a política e o período de uso e se cadastram na plataforma." },
      { quando: "Durante o mês", titulo: "Uso", texto: "30 dias para usar a plataforma num problema real do seu trabalho. Mandamos e-mails de incentivo pelo caminho." },
      { quando: "Ao final", titulo: "Depoimento", texto: "Conte como foi. Depoimentos reais vão para as redes da IAgentics Academy e da IAgentics, com a sua autorização." },
      { quando: "2 de fevereiro", titulo: "Voucher", texto: `Terminada a bolsa, você recebe o voucher de assinatura: ${PRECO_FUNDADOR} por mês durante 12 meses.` },
    ],
  },
  /* Desde 2026-11-30 o formulário pede só o e-mail e o E-Proc (pedido do
     Rodrigo). As chaves de `erros` são os motivos do servidor; as antigas
     (nome, perfis, problema...) ficam para o painel ler o histórico da
     medição (lib/eventos.ts). */
  formulario: {
    eyebrow: "Inscrição",
    titulo: "Faça sua inscrição",
    lead: "Leva 30 segundos. As 50 primeiras inscrições ganham a bolsa, e você vê na hora se ficou entre elas.",
    email: "Seu e-mail",
    eproc: {
      pergunta: "Qual E-Proc a sua empresa usa?",
      /* A ordem dos botões é a de EPROCS (lib/bolsas/regras.ts). */
      opcoes: {
        nimbi: "Nimbi",
        mercado_eletronico: "Mercado Eletrônico",
        ariba: "SAP Ariba",
        coupa: "Coupa",
        outro: "Outro",
        excel_email: "Gerencia no Excel ou por e-mail",
      } as Record<string, string>,
      outro: "Qual?",
      outroExemplo: "Nome do sistema",
      nota: "A resposta não muda a sua vaga.",
    },
    regulamento: "Tenho 18 anos ou mais, li e aceito o",
    regulamentoLink: "regulamento",
    cienciaDados: "Ao se inscrever, você fica ciente de que a IAgentics Academy usa o seu e-mail e a sua resposta para a seleção das bolsas e para falar com você sobre ela, conforme a",
    privacidade: "política de privacidade",
    contatoComercial: "Aceito receber conteúdos e novidades da IAgentics Academy por e-mail. (Opcional)",
    botao: "Quero minha bolsa",
    enviando: "Enviando…",
    /* O que a tela diz depois do envio. `dentro`/`fora`: pela ordem de
       chegada, a inscrição ficou ou não entre as 50 primeiras. `ok` é o
       e-mail repetido: a rota responde igual e não diz nada sobre a vaga, para
       não revelar a quem digitou um endereço alheio que ele já está inscrito. */
    ok: {
      titulo: "Inscrição recebida",
      texto: "Mandamos a confirmação por e-mail. Não chegou em alguns minutos? Olhe a caixa de spam.",
    },
    dentro: {
      titulo: "A bolsa é sua",
      texto: "Pela ordem de chegada, a sua inscrição está entre as 50 primeiras. Conferimos as inscrições e confirmamos por e-mail em 24 de dezembro; a bolsa vai de 2 de janeiro a 2 de fevereiro de 2027. A confirmação da inscrição já está a caminho do seu e-mail.",
    },
    fora: {
      titulo: "Inscrição recebida",
      texto: `As 50 primeiras vagas já foram preenchidas, mas a sua inscrição garante o voucher de fundador: ${PRECO_FUNDADOR} por mês durante 12 meses, por e-mail até 10 de janeiro de 2027. Se uma vaga abrir, ela vai para a próxima inscrição da fila, e avisamos por e-mail.`,
    },
    erros: {
      email: "Confira o e-mail.",
      eproc: "Escolha o E-Proc da sua empresa.",
      eprocOutro: "Escreva qual é o E-Proc da sua empresa.",
      regulamento: "Para se inscrever, aceite o regulamento.",
      fechadas: "As inscrições não estão abertas agora.",
      limite: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
      falha: "Não conseguimos registrar agora. Tente de novo em instantes.",
      /* Motivos do formulário de antes de 2026-11-30, só para o painel. */
      nome: "Escreva seu nome completo.",
      whatsapp: "Confira o WhatsApp, com DDD.",
      perfis: "Informe o Instagram ou o LinkedIn (um endereço válido).",
      problema: "Descreva o problema em pelo menos 20 caracteres e no máximo 600.",
      cienciaDados: "Para se inscrever, marque a ciência sobre o uso dos dados.",
    } as Record<string, string>,
  },
  faq: {
    eyebrow: "Dúvidas",
    titulo: "Perguntas frequentes",
    itens: [
      { pergunta: "A inscrição é paga?", resposta: "Não. A inscrição é gratuita e não exige compra." },
      {
        pergunta: "Como as bolsas são distribuídas?",
        resposta: "Pela ordem de chegada: as 50 primeiras inscrições válidas ficam com as bolsas. Vale a hora em que a inscrição chega ao nosso servidor, e você vê na tela, ao se inscrever, se ficou entre elas. Cada pessoa tem uma inscrição.",
      },
      {
        pergunta: "Por que vocês perguntam o E-Proc da empresa?",
        resposta: "Para entender como as empresas de quem participa compram hoje e preparar os conteúdos da IAgentics Academy. A resposta não muda a sua vaga.",
      },
      {
        pergunta: "Vou pagar alguma coisa se ficar com a bolsa?",
        resposta: `Não. A bolsa são 30 dias gratuitos. Depois, você recebe um voucher para assinar a plataforma por ${PRECO_FUNDADOR} por mês durante 12 meses, se quiser continuar. A assinatura só começa se você usar o voucher.`,
      },
      {
        pergunta: "E se eu me inscrever depois das 50 primeiras?",
        resposta: `Você recebe por e-mail, até 10 de janeiro de 2027, um voucher exclusivo para se cadastrar na plataforma por ${PRECO_FUNDADOR} por mês durante 12 meses. Ele vale por 15 dias.`,
      },
      {
        pergunta: "Quando sai o resultado?",
        resposta: "Em 24 de dezembro de 2026, por e-mail para todos os inscritos e em post nas redes da IAgentics Academy. O prazo de inscrição, 5 de dezembro às 23h59, não é prorrogado.",
      },
      {
        pergunta: "Quando começa e termina a bolsa?",
        resposta: "A bolsa dura 30 dias, de 2 de janeiro a 2 de fevereiro de 2027. No começo, você recebe a política e o período de uso e se cadastra na plataforma.",
      },
      { pergunta: "Errei o e-mail na inscrição. E agora?", resposta: "Escreva para contato@iagentics.com.br com o e-mail errado e o certo: trocamos na sua inscrição. Não faça outra, porque duas inscrições da mesma pessoa saem da lista." },
    ],
  },
  regulamentoPagina: {
    meta: {
      titulo: "Regulamento do Desafio Prova Real | IAgentics Academy",
      descricao: "As regras do Desafio Prova Real da IAgentics Academy: quem pode participar, inscrição, ordem de inscrição, resultado, a bolsa e o uso dos dados.",
    },
    titulo: "Regulamento do Desafio Prova Real",
    versao: "Versão de 30 de novembro de 2026",
    voltar: "Voltar para o desafio",
  },
  /* Página do voucher (/cursos/voucher/[codigo], 2026-11-18): o link chega por
     e-mail, a página é noindex e só existe para quem tem o código. */
  voucher: {
    meta: { titulo: "Seu voucher | IAgentics Academy" },
    eyebrow: "Desafio Prova Real · Preço de fundador",
    ola: (nome: string) => `${nome}, este é o seu voucher.`,
    preco: PRECO_FUNDADOR,
    porMes: "por mês, durante 12 meses",
    deixaDeSer: `no lugar de ${PRECO_MENSAL}`,
    texto: `Acesso à plataforma Solution, do Pecege, com as formações de IA aplicada da IAgentics. Depois dos 12 meses, vale o preço público da assinatura (hoje ${PRECO_MENSAL} por mês), com aviso por e-mail antes. Sem fidelidade: você cancela quando quiser, pelo WhatsApp ou pelo e-mail contato@iagentics.com.br.`,
    validoAte: (data: string) => `Válido até ${data}, para uma assinatura.`,
    formularioTitulo: "Seus dados para a assinatura",
    consentimento: `Autorizo a cobrança mensal de ${PRECO_FUNDADOR} durante 12 meses e, depois, do preço público da assinatura, até eu pedir o cancelamento.`,
    botao: "Usar o voucher e ir para o pagamento",
    erroVoucher: "Este voucher não vale mais: ele já foi usado ou venceu. Recarregue a página para ver.",
    estados: {
      usado: {
        titulo: "Este voucher já foi usado.",
        texto: "Se foi você, a fatura e o acesso chegam pelo e-mail informado na assinatura. Dúvidas? Escreva para contato@iagentics.com.br.",
      },
      expirado: {
        titulo: "Este voucher venceu.",
        texto: "O voucher valia por 15 dias depois do envio. Se acha que houve engano, escreva para contato@iagentics.com.br.",
      },
    },
    conhecer: "Conhecer a assinatura",
  },
  /* Regulamento refeito em 2026-11-30, quando a seleção por critérios deu
     lugar à ordem de inscrição. A versão de 18/11 (quatro critérios) está no
     git. Sem sorte nenhuma: sorteio de prêmio pediria autorização da SPA
     (Lei 5.768/71). */
  regulamento: [
    {
      titulo: "1. O desafio",
      paragrafos: [
        "O Desafio Prova Real é uma ação da IAgentics LTDA (CNPJ 56.920.339/0001-60), responsável pela IAgentics Academy, que concede bolsas de estudo às primeiras inscrições, pela ordem de chegada. Não há sorteio, compra nem pagamento para participar.",
        "São oferecidas 50 bolsas de 30 dias de acesso à plataforma da IAgentics Academy, de 2 de janeiro a 2 de fevereiro de 2027.",
      ],
    },
    {
      titulo: "2. Quem pode participar",
      paragrafos: [
        "Pessoas com 18 anos ou mais. Cada pessoa pode se inscrever uma vez, com um e-mail. Se a mesma pessoa se inscrever com mais de um e-mail, todas as inscrições dela saem da lista.",
      ],
    },
    {
      titulo: "3. Inscrição",
      paragrafos: [
        "De 23 de novembro a 5 de dezembro de 2026, até 23h59 (horário de Brasília), pelo formulário em iagentics.com.br/bolsas. A inscrição pede o e-mail e a resposta à pergunta: qual E-Proc a sua empresa usa. A resposta não muda a ordem das inscrições.",
        "Quem se inscreveu antes de 30 de novembro de 2026, quando a seleção por critérios deu lugar à ordem de inscrição, mantém o lugar da sua inscrição na ordem de chegada, sem precisar fazer nada.",
        "O prazo de inscrição não é prorrogado.",
      ],
    },
    {
      titulo: "4. Ordem de inscrição",
      paragrafos: [
        "As 50 bolsas vão para as 50 primeiras inscrições válidas, pela data e hora em que chegam ao servidor da IAgentics (horário de Brasília). Não são válidas a inscrição repetida da mesma pessoa e a inscrição com e-mail que não seja do próprio inscrito.",
        "Se uma vaga abrir, porque uma inscrição não é válida ou porque o bolsista não confirma a bolsa até o início dela, ela vai para a próxima inscrição válida da ordem.",
      ],
    },
    {
      titulo: "5. Resultado",
      paragrafos: [
        "O resultado sai em 24 de dezembro de 2026, por e-mail para todos os inscritos e em post nas redes da IAgentics Academy. O post não traz nome nem e-mail dos bolsistas sem a autorização deles.",
      ],
    },
    {
      titulo: "6. A bolsa",
      paragrafos: [
        "A bolsa vai de 2 de janeiro a 2 de fevereiro de 2027. Os bolsistas recebem por e-mail a política e o período de uso, informam os dados necessários e se cadastram na plataforma. A IAgentics Academy acompanha o uso da plataforma e envia mensagens de incentivo durante o período.",
      ],
    },
    {
      titulo: "7. Preço de fundador",
      paragrafos: [
        `Terminada a bolsa, o bolsista recebe um voucher de assinatura da plataforma por ${PRECO_FUNDADOR} por mês durante 12 meses; depois, vale o preço público da assinatura, com aviso por e-mail antes. A assinatura só começa se o bolsista usar o voucher.`,
        `Os inscritos que não ficarem com a bolsa recebem, por e-mail enviado até 10 de janeiro de 2027, um voucher exclusivo com o mesmo preço, ${PRECO_FUNDADOR} por mês durante 12 meses, para se cadastrar na plataforma. O voucher vale por 15 dias.`,
      ],
    },
    {
      titulo: "8. Depoimentos e uso de imagem",
      paragrafos: [
        "Depoimentos reais dos bolsistas podem ser publicados nas redes da IAgentics Academy e da IAgentics. Nome, foto e depoimento só são usados com autorização do bolsista, pedida à parte.",
      ],
    },
    {
      titulo: "9. Dados pessoais",
      paragrafos: [
        "O e-mail, a resposta e a hora da inscrição são usados para a seleção das bolsas, para falar com o inscrito sobre ela e para conhecer as ferramentas de compras do público da IAgentics Academy. Conteúdos e novidades da IAgentics Academy depois do desafio dependem de uma autorização separada, opcional. O tratamento segue a política de privacidade em iagentics.com.br/privacidade.",
      ],
    },
    {
      titulo: "10. Disposições gerais",
      paragrafos: [
        "Dúvidas e casos não previstos são resolvidos pela IAgentics Academy pelo e-mail contato@iagentics.com.br.",
      ],
    },
  ],
};

/**
 * Calculadora de custo real do fornecedor na Reforma Tributária (2026-11-18,
 * proposta A aprovada pelo Rodrigo). Em /reforma-tributaria-compras desde
 * 2026-11-19 (foi prévia por um dia). As regras e os números moram
 * em lib/reforma.ts; os textos que citam número usam as constantes de lá.
 * Texto meu, nas regras de texto do Rodrigo (sem travessão, sem os termos
 * proibidos): o teste em lib/reforma.test.ts confere.
 */
export const reforma = {
  meta: {
    titulo: "Calculadora da Reforma Tributária para Compras | IAgentics",
    descricao:
      "Compare cotações de fornecedores do Simples e do regime regular pelo custo líquido de IBS e CBS, de 2027 a 2033. Grátis, com fontes oficiais.",
  },
  capa: {
    kicker: "Reforma Tributária · Compras · IBS e CBS",
    titulo: "O fornecedor mais barato na nota continua o mais barato depois do crédito?",
    lead: "A partir de 2027, o crédito de IBS e CBS entra na conta de toda cotação. Compare até quatro fornecedores pelo custo líquido, ano a ano da transição, e veja quanto o fornecedor do Simples precisa cobrar para empatar.",
    fatos: [
      { valor: "2027", rotulo: "CBS cheia" },
      { valor: "4", rotulo: "cotações lado a lado" },
      { valor: "0", rotulo: "cadastro para calcular" },
    ],
    cta: "Comparar cotações",
  },
  /**
   * O filme para Instagram e LinkedIn (2026-11-19, pedido do Rodrigo: "vídeo
   * em motion explicando as duas soluções e discurso para o comprador"),
   * remotion/social/Reforma.tsx. Mudo, ~30 s, 9:16 e 4:5. Os números do
   * exemplo são calculados por lib/reforma.ts e lib/consulta-ncm.ts na hora do
   * render: os textos aqui só levam o que não é conta.
   */
  filme: {
    kicker: "Reforma Tributária · Compras",
    gancho: ["Duas cotações.", "Qual sai mais barata?"],
    passo1: { numero: "01", titulo: "Calculadora de custo líquido" },
    fornecedorA: "Fornecedor A",
    fornecedorB: "Fornecedor B",
    regimeA: "Regime regular",
    regimeB: "Simples, tudo no DAS",
    naNota: "Na nota, o B é mais barato.",
    depois: "Depois do crédito de IBS e CBS, o A custa menos.",
    nota: "Total da nota",
    liquido: "Custo líquido",
    melhor: "Melhor custo líquido",
    noAno: "Comprando todo mês, a diferença no ano é de",
    exemplo: "Exemplo ilustrativo, compra em 2033, Simples com 4% de IBS e CBS no DAS.",
    ponte: ["E se o item tiver redução?", "O NCM responde."],
    passo2: { numero: "02", titulo: "Consulta de NCM" },
    busca: "sabões de toucador",
    reducao: "de redução no IBS e na CBS",
    levar: "Levar a redução para a calculadora",
    discurso: [
      "Antes de fechar a próxima compra,",
      "compare pelo custo líquido.",
    ],
    provas: ["Grátis e sem cadastro", "Conferida com a calculadora oficial da Receita Federal", "De 2027 a 2033, ano a ano"],
    endereco: "iagentics.com.br/reforma-tributaria-compras",
  },
  calculadora: {
    titulo: "Compare as cotações",
    instrucao:
      "Use o valor total da nota de cada fornecedor, o que sai do caixa. A conta considera só IBS e CBS; ICMS, ISS, IPI e Imposto Seletivo ficam de fora.",
    ano: "Ano da compra",
    reducao: "Redução de alíquota do item",
    reducoes: { 0: "Sem redução", 30: "Redução de 30%", 60: "Redução de 60%", 100: "Alíquota zero" },
    reducaoNota: "Cesta básica, saúde, educação e outros itens têm redução prevista na LC 214. Na dúvida, deixe sem redução.",
    reducaoConsulta: "Consultar a redução pelo NCM do item.",
    comprador: "Minha empresa apura IBS e CBS no regime regular e a compra é para a atividade da empresa",
    compradorNota: "Desmarque se a sua empresa é do Simples ou se a compra é de uso pessoal: nesses casos não há crédito.",
    comCredito: "Comprador no regime regular, com crédito de IBS e CBS",
    semCredito: "Comprador sem crédito de IBS e CBS (empresa do Simples ou uso pessoal)",
    cotacao: "Cotação",
    nome: "Fornecedor",
    regime: "Regime do fornecedor",
    regimes: {
      regular: "Regime regular (Real ou Presumido)",
      simples_fora: "Simples, com IBS e CBS por fora do DAS",
      simples_das: "Simples, com tudo no DAS",
    },
    valor: "Total da nota (R$)",
    percentual: "IBS + CBS do Simples na nota (%)",
    percentualNota: "Peça ao fornecedor ou veja na nota. Em branco, a conta usa zero.",
    adicionar: "Adicionar cotação",
    remover: "Remover",
    vezes: "Quantas vezes por ano você faz essa compra (opcional)",
    avancado: "Alíquotas usadas na conta",
    cbsRef: "CBS de referência (%)",
    ibsRef: "IBS de referência (%)",
    avancadoNota:
      "Os valores vêm preenchidos com o número oficial mais recente. A CBS de 2027 já foi fixada pelo Senado; a dos anos seguintes e o IBS ainda são estimativas. Quando saírem, mude aqui.",
    resultadoTitulo: "Resultado",
    taxa: "IBS + CBS no ano escolhido",
    colunas: { fornecedor: "Fornecedor", nota: "Total da nota", credito: "Crédito", liquido: "Custo líquido", diferenca: "Acima da melhor" },
    melhor: "Melhor custo líquido",
    empate: "Para empatar com a melhor do regime regular, a nota deste fornecedor teria de ser de até",
    semPercentual: "Sem o percentual do Simples, o crédito ficou em zero.",
    pedirCta: "Receber este comparativo por e-mail",
    pedirNota: "Com o checklist de sete perguntas para fazer ao fornecedor do Simples antes de fechar.",
    /** Convite sob o resultado (2026-12-23): leva a calculadora ao fluxo de compras do Nexo. */
    demoTexto: "Quer ver uma compra andando do pedido à ordem de compra, com cotação e aprovação?",
    demoCta: "Testar o Nexo Demo",
    anual: "Diferença entre a melhor e a pior no ano",
    preencha: "Preencha o total da nota de pelo menos uma cotação para ver o resultado.",
    avisoTransicao:
      "Até 2032, ICMS e ISS ainda existem e ficam fora desta conta. Em compra de mercadoria, o fornecedor do regime regular também passa crédito de ICMS, e o do Simples passa pouco: nesses anos, a vantagem do regime regular tende a ser maior do que a conta mostra.",
  },
  /** Aviso de mudança de regra, só com o e-mail (2026-12-23). Quem envia os
   *  avisos é o Rodrigo, a partir do CSV do /admin. */
  aviso: {
    titulo: "Avise-me quando a regra mudar",
    texto: "Deixe o seu e-mail e a IAgentics avisa quando mudar uma alíquota ou uma regra da Reforma Tributária que afeta a compra.",
    email: "Seu e-mail",
    botao: "Quero ser avisado",
    enviando: "Enviando",
    ok: "Anotado. O aviso vai para o seu e-mail quando houver mudança.",
    consentimento: "Ao enviar, você autoriza a IAgentics a mandar esses avisos. Para sair, é só responder o e-mail. Veja a",
    privacidade: "política de privacidade",
    erros: {
      email: "Confira o e-mail.",
      limite: "Muitos envios deste endereço. Tente de novo em uma hora.",
      falha: "Não conseguimos anotar agora. Tente de novo em instantes.",
    },
  },
  lead: {
    titulo: "Receba o comparativo e o checklist por e-mail",
    texto:
      "Mandamos este cenário por e-mail, com o checklist de sete perguntas para fazer ao fornecedor do Simples antes de fechar a próxima compra.",
    nome: "Nome",
    email: "E-mail de trabalho",
    empresa: "Empresa",
    cargo: "Cargo",
    opcional: "opcional",
    consentimento:
      "Quero receber o comparativo por e-mail e autorizo a IAgentics a falar comigo sobre Compras e Reforma Tributária. Li a",
    privacidade: "política de privacidade",
    avisar: "Também quero um aviso quando a alíquota de referência da CBS ou do IBS mudar",
    enviar: "Enviar para o meu e-mail",
    enviando: "Enviando",
    ok: "Pronto. O comparativo está a caminho do seu e-mail.",
    okSemEmail: "Recebemos o seu pedido. O e-mail não saiu agora, e a nossa equipe manda em seguida.",
    erros: {
      nome: "Escreva o seu nome.",
      email: "Confira o e-mail.",
      empresa: "Escreva o nome da empresa.",
      consentimento: "Marque a autorização para receber o comparativo.",
      cenario: "Preencha o total da nota de ao menos uma cotação.",
      limite: "Muitos envios deste endereço. Tente de novo em uma hora.",
      falha: "Não conseguimos enviar agora. Tente de novo em instantes.",
    },
  },
  checklist: {
    titulo: "Sete perguntas para o fornecedor do Simples",
    itens: [
      "Você vai recolher IBS e CBS dentro do DAS ou por fora, no regime regular? Por fora, o crédito é integral (LC 214, art. 41, § 3º).",
      "Quanto de IBS e CBS a sua nota vai informar, em percentual? É esse valor que vira crédito para nós (art. 47, § 9º, II).",
      "O preço que você cotou já considera a CBS, ou vai mudar em março de 2027?",
      "Se o seu regime mudar no meio do contrato, como fica o preço?",
      "A nota vai sair com a classificação tributária (cClassTrib) do item preenchida? Sem ela, o crédito pode travar.",
      "O pagamento vai passar pelo split payment? O crédito depende do tributo pago (art. 47).",
      "Algum item tem redução de alíquota? Se tiver, qual o fundamento na LC 214?",
    ],
  },
  guia: [
    {
      id: "o-que-muda",
      titulo: "O que muda na cotação",
      paragrafos: [
        "Com o IBS e a CBS, a empresa no regime regular recupera como crédito quase todo o imposto que paga nas compras para a atividade dela (LC 214, art. 47). O preço que importa passa a ser o custo líquido: o total da nota menos o crédito.",
        "Duas cotações com o mesmo preço de nota podem ter custos líquidos diferentes, porque o crédito depende do regime do fornecedor. É aí que o fornecedor do Simples Nacional entra na conta.",
      ],
    },
    {
      id: "simples",
      titulo: "Fornecedor do Simples: três situações",
      paragrafos: [
        "Fornecedor do Simples que recolhe tudo no DAS passa crédito só do IBS e da CBS que ele mesmo paga no Simples (art. 47, § 9º, II). Esse valor costuma ser bem menor que o do regime regular, então o preço de nota dele precisa ser mais baixo para empatar.",
        "Fornecedor do Simples que escolhe recolher IBS e CBS pelo regime regular (art. 41, § 3º) passa crédito integral, como uma empresa do Lucro Real ou do Presumido. Para a calculadora, ele entra como regime regular.",
        "Se a sua empresa também é do Simples, ou se a compra é de uso pessoal (art. 57), não há crédito: compare pelo total da nota.",
      ],
    },
    {
      id: "calendario",
      titulo: "Calendário de 2027 a 2033",
      paragrafos: [
        "Em 2026 o IBS e a CBS são cobrados em fase de teste (0,1% e 0,9%, arts. 343 e 346), compensados com PIS e Cofins. A conta muda de verdade em 1º de março de 2027 (data do acordo homologado no STF em 21/12/2026, na ADI 8053, sujeito à confirmação do Plenário), quando a CBS entra cheia, menos 0,1 ponto percentual (art. 347), e o IBS fica em 0,1% (art. 344). De 2029 a 2032 o IBS sobe enquanto o ICMS e o ISS saem; em 2033 os dois tributos novos estão inteiros.",
      ],
    },
    {
      id: "quando-nao",
      titulo: "Quando o crédito não vem",
      paragrafos: [
        "O crédito depende do tributo pago pelo fornecedor (art. 47), por isso o split payment importa: o imposto é separado no pagamento. Compras de uso ou consumo pessoal não dão crédito (art. 57). E nota sem a classificação tributária certa pode travar o crédito até ser corrigida.",
      ],
    },
  ],
  tabela: {
    titulo: "Alíquotas usadas na calculadora",
    colunas: { ano: "Ano", cbs: "CBS", ibs: "IBS", soma: "Soma" },
    nota: "Em 2027, a CBS é a de referência fixada pelo Senado (10,5%) menos 0,1 ponto percentual. De 2028 em diante, os números são estimativas: o Senado fixa a referência ano a ano. De 2029 a 2032, o IBS é proporcional à saída do ICMS e do ISS.",
  },
  leituras: {
    titulo: "Para ler antes de cotar",
    slugs: ["fornecedor-do-simples-na-reforma-tributaria", "o-que-e-cclasstrib", "base-de-calculo-ibs-cbs-nota-fiscal", "split-payment-para-compras"],
  },
  faqTitulo: "Perguntas frequentes",
  faq: [
    {
      pergunta: "Fornecedor do Simples vai ficar mais caro com a Reforma Tributária?",
      resposta:
        "O preço de nota não muda por causa da Reforma, mas o crédito que ele passa é menor quando recolhe tudo no DAS. Para quem compra no regime regular, isso aumenta o custo líquido. A calculadora mostra quanto a nota dele precisa baixar para empatar.",
    },
    {
      pergunta: "Qual a alíquota de IBS e CBS?",
      resposta:
        "A CBS de referência para 2027 é de 10,5%, fixada pelo Senado na Resolução nº 61/2026. Com a redução de 0,1 ponto percentual do art. 347 da LC 214, a CBS cobrada em 2027 é de 10,4%, mais 0,1% de IBS. A referência dos anos seguintes ainda será fixada. O IBS cheio só vale em 2033; o Comitê Gestor usa 18,7% como estimativa. A calculadora deixa você trocar os dois números.",
    },
    {
      pergunta: "Compra de fornecedor do Simples dá crédito de IBS e CBS?",
      resposta:
        "Dá, no valor do IBS e da CBS devidos no Simples (LC 214, art. 47, § 9º, II). Se o fornecedor optar por recolher os dois pelo regime regular, o crédito é integral.",
    },
    {
      pergunta: "A conta é a mesma da Receita Federal?",
      resposta:
        "A mecânica, sim: conferimos o crédito de IBS e CBS com a calculadora oficial que a Receita publicou no GitHub, em todos os anos de 2027 a 2033 e em todas as reduções de alíquota, e os valores batem ao centavo. A CBS de 2027 é a fixada pelo Senado; as alíquotas dos anos seguintes ainda são estimativas.",
    },
    {
      pergunta: "A calculadora considera ICMS e ISS?",
      resposta:
        "Não. Ela compara só IBS e CBS. Até 2032, ICMS e ISS continuam existindo e têm regras próprias de crédito; para a decisão completa, some esses efeitos ou fale com o seu contador.",
    },
    {
      pergunta: "Os dados que eu digito ficam gravados?",
      resposta:
        "A conta roda no seu navegador e nada é enviado enquanto você calcula. Só quando você pede o comparativo por e-mail é que o cenário e o seu contato chegam até nós.",
    },
  ],
  fontes: {
    titulo: "Fontes",
    aviso:
      "Estimativa para apoiar a decisão de compra, sem valor de parecer fiscal. Confira o seu caso com a contabilidade da empresa.",
    conferencia:
      "A mecânica da conta (base, redução de alíquota e arredondamento ao centavo) foi conferida com a calculadora oficial da Receita Federal em todos os anos e reduções desta página. A CBS de 2027 vem da Resolução do Senado nº 61/2026; as alíquotas de 2028 em diante são estimativas.",
    itens: [
      { rotulo: "Lei Complementar nº 214/2025 (Planalto)", url: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm" },
      {
        rotulo: "Resolução do Senado nº 61/2026: CBS de referência de 10,5% para 2027",
        url: "https://www2.camara.leg.br/legin/fed/ressen/2026/resolucao-61-10-dezembro-2026-800467-publicacaooriginal-182479-pl.html",
      },
      {
        rotulo: "Resolução CGIBS nº 14/2026 (alíquota de referência estimada do IBS)",
        url: "https://www.cgibs.gov.br/upload/arquivos/202607/31144942-resoluc-ao-cgibs-n-14-de-29-de-julho-de-2026-proposta-percentual-ibs-cgibs-2027.pdf",
      },
      { rotulo: "Cronograma da Reforma Tributária (TCU)", url: "https://sites.tcu.gov.br/recursos/reforma-tributaria/Painel%20da%20Reforma%20Tribut%C3%A1ria_Cronograma_v5.pdf" },
      { rotulo: "Calculadora oficial da Receita Federal para o regime regular (GitHub), usada para conferir a conta", url: "https://github.com/ReceitaFederal/calculadora-rtc-regime-regular" },
    ],
  },
  consulta: {
    titulo: "Não sabe se o item tem redução de IBS e CBS?",
    texto: "Consulte pelo NCM: a tabela da Receita mostra o cClassTrib, a redução e a condição do anexo da LC 214, e volta para cá com a redução marcada.",
    cta: "Consultar o NCM",
  },
  nexo: {
    titulo: "Quer o custo líquido em todo mapa de cotação?",
    texto: "O Nexo compara as propostas dos fornecedores no mapa de cotação. Fale com a gente para ver o crédito de IBS e CBS entrar nessa conta.",
    cta: "Conhecer o Nexo",    demo: "Testar o Nexo Demo",
  },
  email: {
    assunto: "Seu comparativo de cotações na Reforma Tributária",
    ola: "Olá",
    intro: "Este é o comparativo que você montou na calculadora da IAgentics.",
    cenario: "Cenário",
    voltar: "Refazer a conta",
    rodape: "Estimativa sem valor de parecer fiscal, com as alíquotas informadas no cenário.",
  },
};

/**
 * Consulta de NCM na Reforma Tributária (2026-11-19, pedido do Rodrigo: "siga
 * com a consulta de NCM"). Dados da base da calculadora oficial da Receita
 * (lib/receita/tabela-ncm.json, conferida em lib/consulta-ncm.test.ts). Texto
 * meu, nas regras de texto do Rodrigo.
 */
export const consultaNcm = {
  rota: "/consulta-ncm-cclasstrib",
  meta: {
    titulo: "Consulta de NCM: cClassTrib e redução de IBS e CBS | IAgentics",
    descricao:
      "Digite o NCM ou o nome do produto e veja se ele tem redução de IBS e CBS, o cClassTrib, a condição do anexo da LC 214 e se paga Imposto Seletivo.",
  },
  capa: {
    kicker: "Reforma Tributária · NCM · cClassTrib",
    titulo: "Consulta de NCM na Reforma Tributária",
    lead: "Veja se o item tem redução de IBS e CBS, qual cClassTrib a nota pode usar, a condição do anexo da LC 214 e se ele paga Imposto Seletivo. Os dados são da tabela da calculadora oficial da Receita Federal.",
    rotulo: "NCM ou nome do produto",
    placeholder: "ex.: 3401.11.90 ou sabão",
    buscar: "Consultar",
  },
  resultados: {
    titulo: (q: string, total: number) => (total === 1 ? `1 NCM para "${q}"` : `${total.toLocaleString("pt-BR")} NCMs para "${q}"`),
    mostrando: (n: number) => `Mostrando os ${n} primeiros. Refine a busca com mais uma palavra ou com mais dígitos do código.`,
    nenhum: "Nenhum NCM vigente encontrado. Tente o código com menos dígitos ou outra palavra.",
    curta: "Digite pelo menos dois dígitos do código ou uma palavra.",
  },
  ncm: {
    voltar: "Nova consulta",
    caminho: "Onde fica na NCM",
    tratamentosTitulo: "Tratamentos especiais previstos para este NCM",
    tratamentosNota:
      "Cada tratamento vale quando a condição do anexo é cumprida e a operação se enquadra na classificação. Um NCM pode ter mais de um: confira a condição de cada um.",
    semTratamento:
      "A tabela da Receita não liga este NCM a nenhuma redução de IBS e CBS. Em regra, ele tem tributação integral:",
    reducao: "Redução de IBS e CBS",
    condicao: "Condição (anexo da LC 214)",
    anexo: "Anexo",
    fundamento: "Fundamento",
    calcular: (r: number) => `Comparar cotações com ${r}% de redução`,
    seletivoTitulo: "Imposto Seletivo",
    seletivoSim: "Este NCM está na lista do Imposto Seletivo, que incide além do IBS e da CBS, a partir de 1º de março de 2027. A base do IBS e da CBS inclui o Imposto Seletivo.",
    seletivoNao: "Este NCM não está na lista do Imposto Seletivo.",
    naoEncontrado: "Esse NCM não existe na tabela vigente. Confira os oito dígitos ou busque pelo nome do produto.",
  },
  comoLer: {
    titulo: "Como ler o resultado",
    itens: [
      "O cClassTrib é o código de seis dígitos que vai em cada item da nota fiscal; os três primeiros repetem o CST.",
      "A redução vale sobre a alíquota do IBS e da CBS: com 60%, o item paga 40% da alíquota cheia; com 100%, não paga.",
      "A condição vem do anexo da LC 214. Se o produto não cumpre a condição, vale a tributação integral.",
      "A consulta não substitui a análise do caso: operações específicas (governo, exportação, regimes diferenciados) têm regras próprias.",
    ],
  },
  faqTitulo: "Perguntas frequentes",
  faq: [
    {
      pergunta: "Como saber se um produto tem redução de IBS e CBS?",
      resposta:
        "Pelo NCM. A LC 214/2025 lista nos anexos os produtos com alíquota reduzida em 30%, 60% ou 100%, pelos códigos da NCM. Esta consulta cruza o NCM com a tabela da calculadora oficial da Receita e mostra cada tratamento possível com a condição do anexo.",
    },
    {
      pergunta: "O que fazer quando o NCM tem mais de um tratamento?",
      resposta:
        "Confira a condição de cada um. O mesmo arroz pode estar na cesta básica (redução de 100%) ou em outra lista, conforme o produto e a operação. A classificação certa é a que descreve a venda; na dúvida, valide com a contabilidade.",
    },
    {
      pergunta: "Se o NCM não aparece com redução, ele paga a alíquota cheia?",
      resposta:
        "Em regra, sim: a classificação é a 000001, de tributação integral. Alguns tratamentos dependem da operação e do comprador, e não do NCM, como vendas ao governo ou exportação, e por isso não aparecem aqui.",
    },
    {
      pergunta: "Os dados são oficiais?",
      resposta:
        "Vêm da base da calculadora que a Receita Federal publicou no GitHub, com código aberto. A regra que decide se um NCM pode usar uma classificação foi conferida com a calculadora da Receita em todos os pares da tabela.",
    },
  ],
  fonte: {
    titulo: "Fonte dos dados",
    texto: (versao: string, data: string) =>
      `Tabela da calculadora oficial da Receita Federal (calculadora-rtc-regime-regular, licença MIT, Copyright (c) 2026 Receita Federal do Brasil), versão ${versao} da base, atualizada no site em ${data}. Estimativa para apoiar a decisão de compra, sem valor de parecer fiscal.`,
    link: "Repositório da Receita Federal no GitHub",
    url: "https://github.com/ReceitaFederal/calculadora-rtc-regime-regular",
  },
  calculadora: {
    titulo: "Agora compare as cotações pelo custo líquido",
    texto: "Com a redução do item em mãos, a calculadora mostra quanto cada fornecedor custa depois do crédito de IBS e CBS.",
    cta: "Abrir a calculadora",
  },
  atalho: "Já sabe a redução? Compare as cotações na calculadora",
  /** Convite à demo no corpo da página (2026-12-23): a consulta é a página mais
   *  visitada do site e só tinha a demo no menu e no rodapé. */
  demo: {
    titulo: "Teste uma compra inteira com dados fictícios",
    texto:
      "Classificar o item é uma parte da compra. Na demonstração do Nexo você abre a requisição, cota com fornecedores, compara as propostas e gera a ordem de compra. Leva cerca de 5 minutos, sem cadastro.",
    cta: "Testar o Nexo Demo",
  },
  leituras: {
    titulo: "Para aprofundar",
    itens: [
      { rota: "/artigos/base-de-calculo-ibs-cbs-nota-fiscal", titulo: "Base de cálculo do IBS e da CBS na nota fiscal" },
      { rota: "/artigos/split-payment-para-compras", titulo: "Split payment: como funciona e quando começa" },
    ],
  },
};

/**
 * Pacote "Reforma Tributária para Compras" (2026-11-19, pedido do Rodrigo:
 * "link as páginas da calculadora e essa, como um pacote de soluções"). A faixa
 * aparece no topo das duas ferramentas; o guia leva aos artigos do tema.
 */
/**
 * As ferramentas gratuitas na home (2026-11-24, auditoria de SEO: "a home tem
 * 18 links internos; linkar as ferramentas, que são ativo de tráfego
 * orgânico"). Só em português: as três páginas não têm versão em inglês.
 * Títulos e textos são os das próprias ferramentas (pacoteReforma e diagnose).
 */
export const ferramentasHome = {
  eyebrow: "Ferramentas gratuitas",
  titulo: "Para usar hoje na sua área de Compras",
  itens: [
    { rota: "/reforma-tributaria-compras", etiqueta: "Reforma Tributária", titulo: "Calculadora de custo líquido", texto: "Compare cotações depois do crédito de IBS e CBS, de 2027 a 2033." },
    { rota: "/consulta-ncm-cclasstrib", etiqueta: "Reforma Tributária", titulo: "Consulta de NCM", texto: "cClassTrib, redução e Imposto Seletivo por item, com a base da Receita." },
    { rota: "/diagnose-compras", etiqueta: "IAgentics Academy", titulo: "Diagnose de Compras", texto: "A maturidade da sua área em 7 pilares e 38 processos, com o radar no final." },
  ],
  abrir: "Abrir",
  /** Link para o índice (2026-12-03): são seis ferramentas e a home mostra três. */
  todas: "Ver todas as ferramentas",
} as const;

export const pacoteReforma = {
  nome: "Reforma Tributária para Compras",
  rotulo: "Ferramentas da IAgentics para Compras na Reforma Tributária",
  itens: [
    { id: "calculadora", rota: "/reforma-tributaria-compras", titulo: "Calculadora de custo líquido", texto: "Compare cotações depois do crédito de IBS e CBS." },
    { id: "consulta", rota: "/consulta-ncm-cclasstrib", titulo: "Consulta de NCM", texto: "cClassTrib, redução e Imposto Seletivo por item." },
    { id: "icms", rota: "/ferramentas/icms-ibs-cbs", titulo: "ICMS com IBS e CBS", texto: "Quanto muda o ICMS quando os dois entram na base." },
    { id: "guias", rota: "/artigos/fornecedor-do-simples-na-reforma-tributaria", titulo: "Guias", texto: "Fornecedor do Simples, cClassTrib, base de cálculo e split payment." },
  ],
  atual: "Você está aqui",
} as const;

/**
 * Sorteio no Case 2026 (/sorteio, 2026-11-23, pedido do Rodrigo: "página de
 * sorteio ... através de um QR code fazer a pessoa se cadastrar para termos
 * leads, após o cadastro ela ganha um número da sorte e acessa o site da nossa
 * plataforma de treinamentos, link para LinkedIn e Instagram visíveis").
 * Decisões dele: 1 porta-lata moletom IAgentics, sorteio no fim do evento (26/11),
 * feito por fora com o CSV do /admin/sorteio, ganhador avisado por e-mail e
 * WhatsApp, número na tela e por e-mail, botão para a /cursos.
 * As datas que o servidor confere moram em lib/sorteio/regras.ts; o teste
 * confere que o texto daqui bate com elas.
 */
export const sorteio = {
  meta: {
    titulo: "Sorteio IAgentics no Case 2026",
    descricao: "Cadastre-se, receba seu número da sorte e concorra a um porta-lata moletom IAgentics no Case 2026.",
  },
  eyebrow: "Case 2026 · Sorteio IAgentics",
  titulo: "Concorra a um porta-lata moletom IAgentics.",
  lead: "Cadastre-se em 30 segundos e receba seu número da sorte na hora. O sorteio é no encerramento do Case 2026, em 26 de novembro.",
  premio: {
    alt: "Porta-lata azul em forma de moletom com capuz, zíper e o logo da IAgentics em relevo",
    legenda: "1 porta-lata moletom IAgentics.",
  },
  passos: [
    { titulo: "Cadastre-se", texto: "Siga a IAgentics e preencha nome, e-mail, WhatsApp e área." },
    { titulo: "Receba seu número", texto: "Na tela e no seu e-mail." },
    { titulo: "Sorteio em 26/11", texto: "Avisamos quem ganhar por e-mail e WhatsApp." },
  ],
  formulario: {
    titulo: "Seu cadastro",
    nome: "Nome completo",
    email: "E-mail",
    whatsapp: "WhatsApp, com DDD",
    empresa: "Empresa (opcional)",
    cargo: "Cargo (opcional)",
    area: "Área de atuação",
    escolha: "Escolha",
    areas: [
      "Compras e Suprimentos",
      "Financeiro e Controladoria",
      "Operações e Logística",
      "Tecnologia e Dados",
      "Comercial e Marketing",
      "Pessoas e RH",
      "Gestão e Diretoria",
      "Estudante",
      "Outra",
    ],
    seguindo: "Estou seguindo a IAgentics no",
    seguindoInstagram: "Instagram",
    seguindoE: "e/ou no",
    seguindoLinkedin: "LinkedIn",
    regulamento: "Tenho 18 anos ou mais, li e aceito o",
    regulamentoLink: "regulamento do sorteio",
    dados: "e estou ciente de que os meus dados serão usados para o sorteio e para o aviso ao ganhador, conforme a",
    privacidade: "política de privacidade",
    comunicacoes: "Quero receber conteúdos e novidades da IAgentics por e-mail e WhatsApp. (Opcional)",
    botao: "Quero meu número da sorte",
    enviando: "Gerando seu número…",
    erros: {
      nome: "Escreva seu nome e sobrenome.",
      email: "Confira o e-mail.",
      whatsapp: "Confira o WhatsApp, com DDD.",
      area: "Escolha a sua área de atuação.",
      seguindo: "Para participar, siga a IAgentics no Instagram ou no LinkedIn e marque a caixa.",
      regulamento: "Para participar, aceite o regulamento.",
      fechado: "Os cadastros para este sorteio estão encerrados.",
      limite: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.",
      falha: "Não conseguimos registrar agora. Tente de novo em instantes.",
    } as Record<string, string>,
  },
  ok: {
    eyebrow: "Você está participando",
    titulo: "Seu número da sorte",
    texto: "Guarde este número: ele também foi para o seu e-mail. O sorteio é no encerramento do Case 2026, em 26 de novembro, e avisamos quem ganhar por e-mail e WhatsApp.",
    repetido: "Este e-mail já está participando do sorteio. O seu número da sorte está no e-mail que enviamos no cadastro.",
    plataformaTitulo: "Enquanto isso, conheça a nossa plataforma de cursos",
    plataformaTexto: "Formações de IA aplicada aos negócios na plataforma Solution, do Pecege.",
    plataformaBotao: "Conhecer a plataforma",
    plataformaHref: "/cursos",
  },
  redes: {
    titulo: "Siga a IAgentics",
    itens: [
      { rede: "LinkedIn", rotulo: "IAgentics no LinkedIn", href: "https://www.linkedin.com/company/iagentics/" },
      { rede: "Instagram", rotulo: "@iagentics no Instagram", href: "https://www.instagram.com/iagentics/" },
    ],
  },
  encerrado: {
    titulo: "Cadastros encerrados",
    texto: "O sorteio do porta-lata moletom IAgentics no Case 2026 já aconteceu. Obrigado a todos que participaram.",
  },
  regulamentoPagina: {
    meta: { titulo: "Regulamento do sorteio no Case 2026 | IAgentics" },
    titulo: "Regulamento do sorteio no Case 2026",
    versao: "Versão de 23 de novembro de 2026",
    voltar: "Voltar para o sorteio",
  },
  regulamento: [
    {
      titulo: "1. Quem promove",
      paragrafos: [
        "O sorteio é promovido pela IAgentics LTDA, CNPJ 56.920.339/0001-60, durante o Case 2026.",
      ],
    },
    {
      titulo: "2. Quem pode participar",
      paragrafos: [
        "Pessoas com 18 anos ou mais. A participação é gratuita e não depende de compra de nenhum produto ou serviço.",
        "Sócios, funcionários e prestadores de serviço da IAgentics não participam.",
      ],
    },
    {
      titulo: "3. Como participar",
      paragrafos: [
        "Cadastre-se pela página iagentics.com.br/sorteio (o QR code no estande leva até ela), com nome, e-mail, WhatsApp e área de atuação, até as 18h de 26 de novembro de 2026, horário de Brasília.",
        "Para participar, é preciso seguir a IAgentics no Instagram (@iagentics) e/ou no LinkedIn (linkedin.com/company/iagentics) e declarar isso no cadastro. Antes de entregar o prêmio, a IAgentics pode pedir ao ganhador que mostre que segue a página.",
        "Cada cadastro recebe um número da sorte, mostrado na tela e enviado por e-mail. Vale um cadastro por e-mail: cadastrar o mesmo e-mail de novo não gera outro número.",
      ],
    },
    {
      titulo: "4. O prêmio",
      paragrafos: [
        "Um (1) porta-lata moletom IAgentics. A imagem da página é ilustrativa. O prêmio não pode ser trocado por dinheiro nem por outro produto.",
      ],
    },
    {
      titulo: "5. O sorteio",
      paragrafos: [
        "O sorteio acontece no encerramento do Case 2026, em 26 de novembro de 2026, entre os números da sorte cadastrados até as 18h. É feito em sorteador on-line, à vista de quem estiver no estande da IAgentics.",
        "Não é preciso estar presente para ganhar.",
      ],
    },
    {
      titulo: "6. Aviso ao ganhador e entrega",
      paragrafos: [
        "A IAgentics avisa o ganhador pelo e-mail e pelo WhatsApp do cadastro em até 2 dias úteis depois do sorteio. O ganhador tem 5 dias corridos, a partir do aviso, para responder e combinar a retirada ou o envio, sem custo para ele.",
        "Sem resposta nesse prazo, ou com dados do cadastro que não sejam da pessoa, um novo número é sorteado.",
      ],
    },
    {
      titulo: "7. Uso dos dados",
      paragrafos: [
        "Os dados do cadastro servem para o sorteio e para avisar o ganhador, e ficam gravados no banco de dados da IAgentics, como descreve a política de privacidade em iagentics.com.br/privacidade.",
        "Conteúdos e novidades da IAgentics por e-mail e WhatsApp só são enviados a quem marcou essa opção no cadastro. Você pode pedir a remoção dos seus dados a qualquer momento pelo e-mail contato@iagentics.com.br.",
      ],
    },
    {
      titulo: "8. Dúvidas",
      paragrafos: ["Escreva para contato@iagentics.com.br."],
    },
  ],
} as const;

/** Nexo Demo (2026-11-27): textos e dados fictícios em arquivo à parte, pelo tamanho. */
export { nexoDemo } from "./nexo-demo/textos";
export { comprarTemNexo } from "./comprar-tem-nexo/textos";
export { ferramentas } from "./ferramentas/textos";

/**
 * Hero da home no molde da exa.ai (prévia em 2026-12-15, versão de fundo branco
 * promovida em 2026-12-16): sala em perspectiva com documentos de Compras
 * flutuando e o painel da MIA, com a pergunta digitada e a resposta com
 * gráfico. Inglês em lib/content-en/geral.ts (mudou aqui, mude lá).
 * Os casos usam os fornecedores e itens inventados do Nexo Demo.
 */
export const heroPalco = {
  ctaDemo: "Testar o Nexo Demo",
  /** O painel no desenho da MIA dentro do Nexo (2026-12-15, pedido do Rodrigo:
      "o design do chat deve ser similar ao da MIA ... para gerar familiaridade"),
      com um gráfico em cada resposta. Fornecedores e itens são os do Nexo Demo. */
  painel: {
    rotulo: "Pergunte à MIA",
    nome: "MIA",
    subrotulo: "A IA do Nexo, integrada ao ERP da sua empresa",
    voce: "Você",
    campo: "Pergunte à MIA ou digite / para ver os comandos",
    saudacao: "Oi! Sou a MIA, a IA do Nexo. Abro e preencho requisições, comparo propostas, monto gráficos de gasto e acompanho os ativos da empresa.",
    lendo: "A MIA está lendo o pedido",
    enviar: "Enviar",
    pausar: "Pausar a demonstração",
    continuar: "Continuar a demonstração",
    abas: [
      {
        id: "requisicao",
        nome: "Requisição",
        pergunta: "Preciso de 20 notebooks para o time comercial até o dia 20",
        resposta: "Achei o item no catálogo e montei a RC-0142. O preço pago por ele caiu nos últimos seis meses:",
        grafico: {
          tipo: "colunas",
          titulo: "Notebook 14 polegadas, preço médio pago",
          dados: [
            { rotulo: "jun", valor: 68, texto: "R$ 6,8 mil" },
            { rotulo: "jul", valor: 66, texto: "R$ 6,6 mil" },
            { rotulo: "ago", valor: 67, texto: "R$ 6,7 mil" },
            { rotulo: "set", valor: 64, texto: "R$ 6,4 mil" },
            { rotulo: "out", valor: 62, texto: "R$ 6,2 mil" },
            { rotulo: "nov", valor: 61, texto: "R$ 6,1 mil", destaque: true },
          ],
        },
        itens: [
          "Centro de custo Comercial, entrega na unidade São Paulo",
          "Aprovação do gestor da área, pela alçada de compra",
          "Quatro fornecedores homologados para a categoria",
        ],
      },
      {
        id: "cotacao",
        nome: "Cotação",
        pergunta: "Compare as propostas da RC-0142 e indique a vencedora",
        resposta: "A Alfa Suprimentos tem o melhor custo total entre as três propostas recebidas:",
        grafico: {
          tipo: "barras",
          titulo: "Custo total por proposta",
          dados: [
            { rotulo: "Alfa Suprimentos", valor: 1214, texto: "R$ 121,4 mil", destaque: true },
            { rotulo: "Prisma Comércio", valor: 1279, texto: "R$ 127,9 mil" },
            { rotulo: "Distribuidora Horizonte", valor: 1312, texto: "R$ 131,2 mil" },
          ],
        },
        itens: [
          "Prisma entrega no menor prazo, em 5 dias",
          "Norte Sul Atacado ainda não respondeu, lembrete enviado",
          "Mapa comparativo pronto para a aprovação",
        ],
      },
      {
        id: "gastos",
        nome: "Gastos",
        pergunta: "Onde estamos comprando sem cotação neste trimestre?",
        resposta: "18% do gasto do trimestre saiu sem cotação. Manutenção predial concentra a maior parte:",
        grafico: {
          tipo: "rosca",
          titulo: "Gasto do trimestre",
          dados: [
            { rotulo: "Com cotação", valor: 82, texto: "82%" },
            { rotulo: "Sem cotação", valor: 18, texto: "18%", destaque: true },
          ],
        },
        itens: [
          "O mesmo monitor comprado de três fornecedores, a preços diferentes",
          "Material de escritório pedido toda semana, em pedidos pequenos",
          "Compras pequenas, abaixo de R$ 2 mil, são a maior parte delas",
        ],
      },
      {
        id: "relatorio",
        nome: "Relatório",
        pergunta: "Monte o relatório de gastos do semestre para a diretoria",
        resposta: "Montei o painel Visão executiva. O gasto do semestre fechou em R$ 2,67 milhões:",
        grafico: {
          tipo: "linha",
          titulo: "Gasto por mês",
          dados: [
            { rotulo: "jun", valor: 425, texto: "R$ 425 mil" },
            { rotulo: "jul", valor: 459, texto: "R$ 459 mil" },
            { rotulo: "ago", valor: 493, texto: "R$ 493 mil", destaque: true },
            { rotulo: "set", valor: 437, texto: "R$ 437 mil" },
            { rotulo: "out", valor: 442, texto: "R$ 442 mil" },
            { rotulo: "nov", valor: 415, texto: "R$ 415 mil" },
          ],
        },
        itens: [
          "Gasto por categoria e os cinco maiores fornecedores",
          "Saving realizado contra a meta, por comprador",
          "Painel pronto para salvar e enviar toda segunda à diretoria",
        ],
      },
      {
        id: "fornecedores",
        nome: "Fornecedores",
        pergunta: "Mostre o gasto por fornecedor e onde está o 80/20",
        resposta: "62 fornecedores, 20% da base, concentram 80% do gasto do ano:",
        grafico: {
          tipo: "pareto",
          titulo: "Gasto acumulado por fornecedor",
          linha: "80% do gasto",
          dados: [
            { rotulo: "Primeiros 10% dos fornecedores", curto: "10%", valor: 66, texto: "66% do gasto", destaque: true },
            { rotulo: "De 10% a 20%", curto: "20%", valor: 14, texto: "14% do gasto", destaque: true },
            { rotulo: "De 20% a 30%", curto: "30%", valor: 7, texto: "7% do gasto" },
            { rotulo: "De 30% a 40%", curto: "40%", valor: 4.5, texto: "4,5% do gasto" },
            { rotulo: "De 40% a 50%", curto: "50%", valor: 3, texto: "3% do gasto" },
            { rotulo: "De 50% a 60%", curto: "60%", valor: 2, texto: "2% do gasto" },
            { rotulo: "De 60% a 70%", curto: "70%", valor: 1.5, texto: "1,5% do gasto" },
            { rotulo: "De 70% a 80%", curto: "80%", valor: 1, texto: "1% do gasto" },
            { rotulo: "De 80% a 90%", curto: "90%", valor: 0.6, texto: "0,6% do gasto" },
            { rotulo: "Últimos 10%", curto: "100%", valor: 0.4, texto: "0,4% do gasto" },
          ],
        },
        itens: [
          "Alfa, Prisma, Horizonte e Norte Sul somam 59% do gasto",
          "Os outros 250 dividem 20%: a cauda para consolidar",
          "Itens da cauda que os principais já vendem",
        ],
      },
      {
        id: "ativos",
        nome: "Ativos",
        pergunta: "Quais equipamentos ainda estão com colaboradores desligados?",
        resposta: "Dois notebooks e um celular seguem com colaboradores desligados. A situação do parque:",
        grafico: {
          tipo: "barras",
          titulo: "Equipamentos por situação",
          dados: [
            { rotulo: "Em uso", valor: 412, texto: "412" },
            { rotulo: "Em estoque", valor: 63, texto: "63" },
            { rotulo: "Em manutenção", valor: 18, texto: "18" },
            { rotulo: "A recolher", valor: 3, texto: "3", destaque: true },
          ],
        },
        itens: [
          "Recolhimento atrasado há 8 dias",
          "24 termos de responsabilidade pendentes de assinatura",
          "Leasing de notebooks termina em 56 dias",
        ],
      },
    ],
  },
  /** Os documentos que flutuam na sala (decorativos, aria-hidden). */
  documentos: ["RC", "NF-e", "OC", "Cotação", "Proposta", "Contrato", "Termo", "Mapa"],
};
