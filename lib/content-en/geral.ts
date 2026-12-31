import type * as pt from "@/lib/content";
import type { Traducao } from "@/lib/i18n";
import { PRECO_MENSAL } from "@/lib/content";

/* Versão em inglês dos textos gerais de lib/content.ts (ver lib/i18n.ts).
   Mesmo formato, mesmas chaves, mesma ordem: mudou o português, mude aqui. */

export const site: Traducao<typeof pt.site> = {
  name: "IAgentics",
  domain: "iagentics.com.br",
  url: "https://iagentics.com.br",
  tagline: "AI Agents for Procurement and Spend Management",
  titulo: "AI Agents for Procurement in Brazil | IAgentics",
  description:
    "IAgentics runs AI agents across Procurement and Spend Management, integrated with the ERP your company already uses. Operational data stays on your company's servers.",
};

export const cta: Traducao<typeof pt.cta> = {
  demo: "Try the demo",
  demoNome: "Try the demo of Nexo",
  contact: "Let's talk",
  solutions: "See the solutions",
};

export const naoEncontrada: Traducao<typeof pt.naoEncontrada> = {
  eyebrow: "Error 404",
  titulo: "This page does not exist.",
  texto: "The address may have changed or the code you entered does not match. Check the link and try again.",
  voltar: "Go to the home page",
};

export const privacidade: Traducao<typeof pt.privacidade> = {
  meta: {
    titulo: "Privacy Policy",
    descricao:
      "Privacy Policy: how IAgentics handles personal data on its website and in the Solution platform subscription, with Pecege, under Brazil's LGPD.",
  },
  hero: {
    eyebrow: "Privacy",
    titulo: "Privacy Policy",
    atualizado: "Last updated December 30, 2026",
    lead: "This is a translation; the Portuguese version prevails. This page explains which data IAgentics collects, why, who we share it with, and how you can ask us to delete it. It is written in plain language, without unnecessary legalese.",
  },
  secoes: [
    {
      titulo: "Who is responsible for your data",
      paragrafos: [
        "The controller of the personal data processed on this website is IAgentics LTDA, registered under CNPJ no. 56.920.339/0001-60, with its registered office at Rua Barão de Teffé, 160, conjunto 505, anexo V140, Jardim Ana Maria, Jundiaí/SP, CEP 13.208-760, Brazil.",
        "Any question or request about your data can be sent through the channels at the end of this page.",
      ],
      itens: [],
    },
    {
      titulo: "What we collect, and nothing more",
      paragrafos: [
        "We collect the minimum needed for each purpose. Nothing is sold, and nothing is used for third-party advertising.",
      ],
      itens: [
        {
          termo: "Contact form",
          texto:
            "Your name, business email and the message you write. We use them to reply to you, and they reach us by email. If you do not start a conversation, nothing is collected.",
        },
        {
          termo: "Solution platform subscription",
          texto:
            "Name, email, mobile number, the status of each monthly payment, the date until which access is paid, and the date on which you authorized the billing and the sharing with Pecege. We use them to charge the monthly fee, to send the welcome email once payment is confirmed, and so that Pecege can grant and end your access to Solution. Your CPF (Brazilian taxpayer ID) is requested because Asaas, which issues the charges, requires it: it goes straight to Asaas and is not stored on our website.",
        },
        {
          termo: "Procurement Diagnostic (Diagnose de Compras)",
          texto:
            "Name, work email, company, job title, WhatsApp number (if you provide it), your role in the department and the score you give each process. The IAgentics Academy team uses them to prepare your diagnostic and talk to you about it, and they are only sent if you check the authorization box. They reach us by email and are not stored on the website. While you answer, your progress is kept only in your browser, so you can stop and come back later; starting over deletes those answers.",
        },
        {
          termo: "Prova Real Challenge (Desafio Prova Real)",
          texto:
            "Your email, the e-procurement system your company uses, the date and time of your application and the date of each acceptance. We use them to award the scholarships in order of arrival, to talk to you about it and to learn which procurement tools participants use, and they are stored in our database. Content and news after the challenge only reach you if you check the optional authorization. Applications made up to November 30, 2026 also keep what the form asked for at the time: name, WhatsApp number, company, Instagram and LinkedIn profiles, the problem described and the authorizations checked.",
        },
        {
          termo: "Case 2026 prize draw (Sorteio no Case 2026)",
          texto:
            "Name, email, WhatsApp, field of work, company and job title (if you provide them), your lucky number, your statement that you follow IAgentics on Instagram or LinkedIn and the date you accepted the rules. We use them to run the draw, to email you your number and to notify the winner, and they are stored in our database. IAgentics content and news only go to people who checked that option when signing up.",
        },
        {
          termo: "Nexo Demo",
          texto:
            "The Nexo demonstration opens without signing up. If you fill in the optional form at the end of it, we receive your name, email, company, mobile number and, if you provide it, your LinkedIn profile, the date of your acknowledgment and the furthest step you reached in it (for example, whether you opened the requisition or got to the purchase order). We use them to email you the link back and for IAgentics sales contact, and they are stored in our database. What you type and click inside the demonstration stays in your browser only: its data is fictitious.",
        },
        {
          termo: "Supplier finder (Buscador de fornecedores)",
          texto:
            "In the search, the text you type about the item (for example, \"M8 hex bolt\"), the state, the city and the reference purchase value, without your name or email. To unlock more results, the CSV list and the RFQ, we ask for your name, corporate email, company and, if you provide them, job title and phone number, what you were searching for and the date of your authorization. They serve to run the search, unlock the tool and let IAgentics talk to you about Procurement, and the sign-ups are stored in our database. The companies shown come from the open CNPJ database published by the Federal Revenue Service, and the sanctions from the Transparency Portal and the Employers Registry: these are public data about legal entities, and the phone and email of sole proprietors and MEI are never shown.",
        },
        {
          termo: "Tax Reform calculator (Calculadora da Reforma Tributária)",
          texto:
            "While you calculate, nothing leaves your browser. If you ask for the comparison by email, we receive your name, work email, company, job title (if you provide it), the scenario you calculated and the date of your authorization, and, if you check it, your request for a notice about the tax rates. We use them to send the comparison and so that IAgentics can talk to you about Procurement and the Tax Reform, and they are stored in our database. If you ask to be told when the rules change, we store only your email, the date and where the request came from, to send those notices; to stop them, reply to the email.",
        },
        {
          termo: "Skills page (in Portuguese)",
          texto:
            "To open the skills library, you enter your email and receive a six-digit code that is valid for 10 minutes. We store your email, the date of your first and latest access and, if you check it, your permission to receive IAgentics news by email. We use them to confirm that the email is yours and works, to open the page and, only with your permission, to send news, and they are stored in our database. The code itself is not kept: only a scrambled version of it, deleted as soon as it is used or expires. After you enter, a necessary cookie keeps the page open in that browser for 90 days.",
        },
        {
          termo: "Waiting list and past individual purchases",
          texto:
            "People who joined the launch waiting list (until October 2026) or bought an individual course have the data provided at that time kept for record purposes, with the same care. The waiting list and individual course sales are no longer available.",
        },
        {
          termo: "Website visit measurement",
          texto:
            "We count how many visits each public page receives per day. This counter records only the date and the page address, with no cookie, no IP address and no identifier of any person.",
        },
        {
          termo: "Where you came from",
          texto:
            "On the first page of each visit, we record the TYPE of site that brought you here: search, social network, AI assistant, a link from another site, or none. Your browser sends us only the referring domain (for example, google.com), never the full address or the term you searched for, and that domain is turned into a category before it is stored. The category is kept; the domain is not.",
        },
        {
          termo: "What happens on the courses, Challenge and Nexo Demo pages",
          texto:
            "On the courses, Prova Real Challenge and Tax Reform calculator and Nexo Demo pages, we count a few actions to learn where the page needs improvement: how many times someone scrolls halfway or to the end, clicks subscribe, join or compare quotes, builds a comparison (without keeping the values), starts or submits the form, is taken to the invoice, completes the sign-up or registration, starts or finishes the demo or returns to it. On the NCM lookup page, we count how many times someone clicks the invitation to the demo. We also count clicks on the demo buttons in the menu, on the home page and on the Nexo pages. On the Challenge and Nexo Demo forms, we also count which required field stopped the submission and why a submission was refused (for example, an invalid e-mail). Each action only adds one to the day's total: we do not keep who did it, what was typed, or anything that identifies you or your browser.",
        },
        {
          termo: "Google Analytics",
          texto:
            "If you accept in the cookie notice, we use Google Analytics on public pages to understand how the website is used. It sets cookies in your browser and processes data under Google's policy. If you had already accepted when you subscribed to Solution, we also tell Google Analytics about the purchase, once, when the first payment is confirmed: we send the code of the Google Analytics cookie in your browser, the internal number of the subscription and its price. The code travels with the charge at Asaas until that confirmation. Your name, email, CPF and payment details are not sent to Google Analytics.",
        },
        {
          termo: "Metricool",
          texto:
            "If you accept in the cookie notice, public pages load an invisible image from Metricool, which we use to measure where visits come from and match them with our social media. When the image loads, your browser sends Metricool technical data about the visit, such as IP address, browser and the page you came from, processed under Metricool's policy.",
        },
      ],
    },
    {
      titulo: "Who we share data with",
      paragrafos: [
        "We share data only with the services the website needs to work, and only what each of them needs to do its job:",
      ],
      itens: [
        {
          termo: "Pecege and the Solution platform",
          texto:
            "If you subscribed to Solution, your name, email, mobile number and subscription status are shared with Pecege, which runs the platform, so it can grant and end your access. Data from people who joined the waiting list or bought an individual course was shared with Pecege under the same conditions. Because of this sharing, the form asks for an explicit authorization: if it is not checked, we neither store nor share anything. The authorization can be withdrawn at any time through the channels at the end of this page; withdrawing it ends the subscription.",
        },
        {
          termo: "Asaas",
          texto: "Issues and processes the monthly subscription charges: it receives your name, email, mobile number and CPF to generate the charges, sends each month's invoice to your email, and receives the payment details you enter there.",
        },
        { termo: "Anthropic", texto: "Claude model, used by MIA in the supplier finder: it receives only the text of the item you typed, to identify the activity of those who supply it, and the text of the quotation request you ask it to write. It does not receive your name or email." },
        { termo: "Resend", texto: "Sends the website's emails: contact form messages, Procurement Diagnostic answers, the Prova Real Challenge emails, the Case 2026 lucky numbers, the Nexo Demo access link, the Tax Reform calculator comparison and the skills page access code." },
        { termo: "Google Analytics", texto: "Measures usage of the public pages and, for those who accepted cookies, Solution purchases." },
        { termo: "Metricool", texto: "Measures visits to the public pages and their origin on social media." },
        { termo: "Railway and Cloudflare", texto: "Application hosting and website delivery, with all traffic over HTTPS." },
        { termo: "Data outside Brazil", texto: "Google, Metricool, Resend, Anthropic, Railway and Cloudflare are companies from other countries, and the data that passes through them may be processed outside Brazil. Each one receives only what is described in this list." },
      ],
    },
    {
      titulo: "How long we keep data",
      paragrafos: [
        "Subscription data is kept while the subscription exists and, after cancellation, for the period the law requires for billing records. Contact form messages and Procurement Diagnostic answers stay in our mailbox for as long as the support, the diagnostic and the business relationship last. Tax Reform calculator requests are kept while the business relationship lasts, or until you ask to be removed. Emails left for rule-change notices are kept until you ask to be removed. Nexo Demo and supplier finder sign-ups are kept for the same period: while the business relationship lasts, or until you ask to be removed. Prova Real Challenge applications are kept until the end of the scholarship and the voucher offer, in February 2027; after that, we keep only those of people who became subscribers or authorized sales contact. Case 2026 prize draw sign-ups are kept until the prize is delivered and, after that, only those of people who accepted IAgentics content and news. Billing records follow the legal deadlines and the payment processor's rules.",
      ],
      itens: [],
    },
    {
      titulo: "How we protect data",
      paragrafos: [
        "All website traffic is encrypted with HTTPS. Subscription data is kept in a restricted-access database, and the website stores no passwords at all: there is no login area. Email addresses and CPF numbers do not appear in technical logs.",
      ],
      itens: [],
    },
    {
      titulo: "Your rights",
      paragrafos: [
        "Brazil's General Data Protection Law (LGPD) gives you the right, at any time and at no cost, to confirm whether we process your data, access it, correct it, request anonymization or deletion of unnecessary data, request portability, know who we share it with, and withdraw consent.",
        "To exercise any of these rights, contact us through the channels below. We reply as quickly as possible.",
      ],
      itens: [],
    },
    {
      titulo: "Cookies",
      paragrafos: [
        "On your first visit, a notice asks whether you accept measurement cookies. Only after you accept do public pages load Google Analytics, which sets cookies, and Metricool, whose measurement image comes from its own domain and may set its own. If you decline or do not answer, neither is loaded, and the website works just the same.",
        "Your choice is stored only in your browser. To change it, use \"Cookie preferences\" in the footer: when you decline, we delete the Google Analytics cookies left by this website. There is no login area and therefore no session cookie.",
      ],
      itens: [],
    },
    {
      titulo: "Changes to this policy",
      paragrafos: [
        "If what we do with data changes, this page changes with it, and the update date at the top reflects the most recent revision.",
      ],
      itens: [],
    },
  ],
  contato: {
    titulo: "Questions about your data",
    texto: "For any request related to personal data, use one of these channels:",
    email: "contato@iagentics.com.br",
  },
};

export const nav: Traducao<typeof pt.nav> = {
  links: [
    { label: "Tools", href: "/ferramentas" },
    {
      label: "Nexo",
      href: "/nexo/compras",
      /* As duas páginas do Nexo só existem em português. */
      filhos: [
        { label: "Nexo Procurement (in Portuguese)", href: "/nexo/compras" },
        { label: "Nexo Asset Management (in Portuguese)", href: "/nexo/gestao-de-ativos" },
      ],
    },
    { label: "Academy", href: "/en/academy" },
    { label: "Courses", href: "/cursos" },
    /* A página de skills só existe em português. */
    { label: "Skills", href: "/skills" },
    { label: "Articles", href: "/artigos" },
  ],
};

export const hero: Traducao<typeof pt.hero> = {
  titulo: "AI agents for Procurement, built for Brazil",
  texto:
    "Nexo takes purchasing and spend management out of spreadsheets and email: it carries the request through to the purchase order in the ERP you already use, and the final decision stays with your team.",
  demo: "Try the demo, no sign-up",
  erps: "Integrates with SAP, Oracle, TOTVS and Sankhya",
  premio: {
    logo: { src: "/premio-desafio-ia-v1.png", w: 640, h: 204, alt: "Desafio Brasileiro de IA, Indústrias" },
    titulo: "IAgentics project with Grupo Petrópolis, awarded in the 2026 Desafio Brasileiro de IA (Brazilian AI Challenge)",
    apoio: "Supported by Agência Inova and ABDI",
  },
  descricao:
    "Nexo takes a purchase from request to purchase order in the ERP your company already uses: SAP, Oracle, TOTVS or Sankhya. Try the demo, no sign-up.",
};

export const problema: Traducao<typeof pt.problema> = {
  eyebrow: "The problem",
  rotuloFonte: "Source:",
  paineis: [
    {
      numero: "57%",
      valor: 57,
      legenda: "of work hours can already be automated with current technology",
      fonte: "McKinsey Global Institute, “Agents, robots, and us” (2025)",
    },
    {
      numero: "70%",
      valor: 70,
      legenda: "of a company's total cost can sit in external spend with suppliers",
      fonte: "McKinsey & Company, Procurement insights (2017, 2019)",
    },
  ],
};

export const partners: Traducao<typeof pt.partners> = {
  label: "Partnerships",
  logos: [
    { name: "Microsoft AI Cloud Partner", src: "/partner-microsoft-v2.png", w: 888, h: 182 },
    { name: "Oracle Partner", src: "/partner-oracle.png", w: 721, h: 233 },
    { name: "SAP Partner", src: "/partner-sap-v2.png", w: 600, h: 595 },
    { name: "Desk Manager Partners", src: "/partner-deskmanager.png", w: 1057, h: 347 },
  ],
  anthropic: { name: "Anthropic" },
};

export const clientes: Traducao<typeof pt.clientes> = {
  label: "Companies that use IAgentics solutions",
  logos: [
    { name: "QuintoAndar", src: "/clientes/quintoandar-v1.png", w: 787, h: 104 },
    { name: "CTC", src: "/academy/ctc.png", w: 600, h: 334 },
    { name: "Envu", src: "/clientes/envu-v1.png", w: 900, h: 203 },
    { name: "Grupo Petrópolis", src: "/clientes/grupo-petropolis-v1.png", w: 901, h: 266 },
    { name: "Uchem (Universal Chemical)", src: "/clientes/uchem-v1.png", w: 377, h: 256 },
    { name: "Veiling Holambra", src: "/clientes/veiling-holambra-v1.png", w: 767, h: 300 },
  ],
};

export const credenciais: Traducao<typeof pt.credenciais> = {
  titulo: "Credentials",
  claudePartner: {
    src: "/selo-claude-partner-v1.png",
    w: 600,
    h: 600,
    alt: "Claude Partner (Claude Code) badge, issued by Anthropic to Jessé Guimarães, of IAgentics",
    legenda: "Team certified by Anthropic · Claude Partner (Claude Code)",
    verificar: "Verify on Credly",
    href: "https://www.credly.com/badges/a34b4c93-a461-4c7e-8484-ce1b2403a2f1/public_url",
  },
};

export const solutions: Traducao<typeof pt.solutions> = {
  assinaturaAcademy: {
    cta: "Online courses (in Portuguese)",
  },
  demoNexo: {
    cta: "Try the demo",
  },
  nexo: {
    titulo: "Nexo",
    promessa: "AI agents for Procurement and Asset Management, integrated with your ERP.",
    texto: "One platform with two fronts. The agents work inside the process your company already has, and the final decision stays with your team.",
    ctaDemo: "Try the Nexo Demo",
    ctaContato: "Let's talk",
    academy: {
      texto: "Also from IAgentics: the Academy, an AI business school, In Company and online.",
      cta: "Discover the Academy",
      href: "/en/academy",
    },
    frentes: [
      {
        id: "compras",
        nome: "Nexo Procurement",
        promessa: "From request to purchase order, with AI agents",
        cta: "See Nexo Procurement (in Portuguese)",
        href: "/nexo/compras",
        telas: [
          { tela: "mia", rotulo: "MIA, the assistant" },
          { tela: "abrir", rotulo: "Purchase requisition" },
          { tela: "cotacoes", rotulo: "Procurement hub" },
          { tela: "spend", rotulo: "Spend analysis" },
        ],
      },
      {
        id: "ativos",
        nome: "Nexo Asset Management",
        promessa: "The lifecycle of company assets, from registration to disposal",
        cta: "See Nexo Asset Management (in Portuguese)",
        href: "/nexo/gestao-de-ativos",
        telas: [
          { tela: "ativosCusto", rotulo: "Cost by department" },
          { tela: "ativosDesligamento", rotulo: "Offboarding and collection" },
          { tela: "ativosLeasing", rotulo: "Leasing and warranties" },
          { tela: "ativosInsights", rotulo: "AI insights" },
        ],
      },
    ],
  },
  headline: "IAgentics solutions",
  faq: {
    eyebrow: "Frequently asked questions",
    titulo: "What people ask before the first conversation",
  },
  items: [
    {
      id: "nexo",
      filme: "/solucoes/solucao-nexo-v3.mp4",
      capa: "/solucoes/solucao-nexo-v3-poster.jpg",
      name: "Nexo",
      promise: "Spend management orchestrator",
      platform: "Microsoft · Desk Manager",
      scope: ["Procurement", "Asset Management"],
      cta: "Explore Nexo",
      href: "/nexo/compras",
      image: "/agent-contratos.jpg",
      imageAlt: "Hands reviewing and annotating a printed document",
    },
    {
      id: "academy",
      filme: "/solucoes/solucao-academy-v4.mp4",
      capa: "/solucoes/solucao-academy-v4-poster.jpg",
      name: "Academy",
      promise: "AI business school, In Company and online",
      platform: "AI business school",
      scope: ["In Company", "Mentoring", "Online"],
      cta: "Explore Academy",
      href: "/en/academy",
      image: "/academy-formacao.jpg",
      imageAlt: "Four professionals gathered around a laptop screen, analyzing it",
    },
  ],
};

export const contact: Traducao<typeof pt.contact> = {
  headline: "Let's talk",
  lead: "Tell us where your procurement team loses the most time today. We will reply with a concrete next step.",
  social: [
    { label: "WhatsApp", href: "https://wa.me/5515998714091?text=Hi%21%20I%20found%20IAgentics%20through%20the%20website." },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/iagentics/" },
    { label: "Instagram", href: "https://www.instagram.com/iagentics/" },
  ],
  whatsapp: { label: "WhatsApp", numero: "(15) 99871-4091" },
  form: {
    name: { label: "Name", placeholder: "What should we call you" },
    email: { label: "Business email", placeholder: "you@yourcompany.com" },
    company: { label: "Company", placeholder: "Company name" },
    message: {
      label: "Where your team loses the most time",
      placeholder: "Quotations, contracts, spend analysis, supplier onboarding",
      helper: "The more specific you are, the more directly we can respond.",
    },
    submit: "Let's talk",
    lgpd: {
      texto: "We use this data only to reply to your message, in line with Brazil's data protection law (LGPD). Learn more in our",
      link: "Privacy Policy",
    },
    sending: "Sending",
    sent: "Sent",
    success: "Message received. We will get back to you within one business day.",
    errors: {
      name: "Please enter your name.",
      email: "Please enter a valid email.",
      message: "Briefly tell us where your team loses time today.",
      submit: "We could not send your message right now. Please try again in a moment.",
    },
  },
};

export const footer: Traducao<typeof pt.footer> = {
  note: "AI agents for Procurement and Spend Management.",
  empresa: {
    razao: "IAgentics LTDA",
    cnpj: "CNPJ (Brazilian company ID) 56.920.339/0001-60",
    endereco: "Rua Barão de Teffé, 160, suite 505, Jardim Ana Maria, Jundiaí/SP, Brazil, ZIP 13208-760",
    email: "contato@iagentics.com.br",
  },
};

export const solucoesArquivadas: Traducao<typeof pt.solucoesArquivadas> = [
    {
      id: "spend-lab",
      filme: "/solucoes/solucao-spend-lab-v2.mp4",
      capa: "/solucoes/solucao-spend-lab-v2-poster.jpg",
      name: "IA Spend Lab",
      promise: "AI Implementation Consulting for Procurement",
      platform: "From maturity to results",
      scope: ["Assessment", "Consulting", "Training"],
      cta: "Explore AI Spend Lab",
      href: "/en",
      image: "/agent-spend.jpg",
      imageAlt: "Hands examining printed spend reports with a magnifying glass",
    },
];

/* The home hero (2026-12-16): the MIA panel inside Nexo. Suppliers and items
   are the fictional ones from the Nexo Demo. */
export const heroPalco: Traducao<typeof pt.heroPalco> = {
  painel: {
    rotulo: "Ask MIA",
    nome: "MIA",
    subrotulo: "Nexo's AI, integrated with your company's ERP",
    voce: "You",
    campo: "Ask MIA or type / to see the commands",
    saudacao: "Hi! I'm MIA, Nexo's AI. I open and fill in requisitions, compare proposals, build spend charts and keep track of the company's assets.",
    lendo: "MIA is reading the request",
    enviar: "Send",
    pausar: "Pause the demo",
    continuar: "Resume the demo",
    abas: [
      {
        id: "requisicao",
        nome: "Requisition",
        pergunta: "I need 20 laptops for the sales team by the 20th",
        resposta: "I found the item in the catalog and created RC-0142. The price paid for it has dropped over the last six months:",
        grafico: {
          tipo: "colunas",
          titulo: "14-inch laptop, average price paid",
          dados: [
            { rotulo: "Jun", valor: 68, texto: "R$ 6.8k" },
            { rotulo: "Jul", valor: 66, texto: "R$ 6.6k" },
            { rotulo: "Aug", valor: 67, texto: "R$ 6.7k" },
            { rotulo: "Sep", valor: 64, texto: "R$ 6.4k" },
            { rotulo: "Oct", valor: 62, texto: "R$ 6.2k" },
            { rotulo: "Nov", valor: 61, texto: "R$ 6.1k", destaque: true },
          ],
        },
        itens: [
          "Sales cost center, delivery to the São Paulo site",
          "Approval by the area manager, per the purchasing authority",
          "Four approved suppliers for the category",
        ],
      },
      {
        id: "cotacao",
        nome: "Quote",
        pergunta: "Compare the proposals for RC-0142 and pick the winner",
        resposta: "Alfa Suprimentos has the lowest total cost of the three proposals received:",
        grafico: {
          tipo: "barras",
          titulo: "Total cost per proposal",
          dados: [
            { rotulo: "Alfa Suprimentos", valor: 1214, texto: "R$ 121.4k", destaque: true },
            { rotulo: "Prisma Comércio", valor: 1279, texto: "R$ 127.9k" },
            { rotulo: "Distribuidora Horizonte", valor: 1312, texto: "R$ 131.2k" },
          ],
        },
        itens: [
          "Prisma delivers fastest, in 5 days",
          "Norte Sul Atacado hasn't replied yet, reminder sent",
          "Comparison map ready for approval",
        ],
      },
      {
        id: "gastos",
        nome: "Spend",
        pergunta: "Where are we buying without a quote this quarter?",
        resposta: "18% of this quarter's spend went out without a quote. Building maintenance accounts for most of it:",
        grafico: {
          tipo: "rosca",
          titulo: "Spend this quarter",
          dados: [
            { rotulo: "With a quote", valor: 82, texto: "82%" },
            { rotulo: "Without a quote", valor: 18, texto: "18%", destaque: true },
          ],
        },
        itens: [
          "The same monitor bought from three suppliers, at different prices",
          "Office supplies ordered every week, in small orders",
          "Small purchases, under R$ 2k, make up most of it",
        ],
      },
      {
        id: "relatorio",
        nome: "Report",
        pergunta: "Build the half-year spend report for the board",
        resposta: "I built the Executive view dashboard. Spend for the half closed at R$ 2.67 million:",
        grafico: {
          tipo: "linha",
          titulo: "Spend per month",
          dados: [
            { rotulo: "Jun", valor: 425, texto: "R$ 425k" },
            { rotulo: "Jul", valor: 459, texto: "R$ 459k" },
            { rotulo: "Aug", valor: 493, texto: "R$ 493k", destaque: true },
            { rotulo: "Sep", valor: 437, texto: "R$ 437k" },
            { rotulo: "Oct", valor: 442, texto: "R$ 442k" },
            { rotulo: "Nov", valor: 415, texto: "R$ 415k" },
          ],
        },
        itens: [
          "Spend by category and the five largest suppliers",
          "Realized savings against target, by buyer",
          "Dashboard ready to save and send to the board every Monday",
        ],
      },
      {
        id: "fornecedores",
        nome: "Suppliers",
        pergunta: "Show spend by supplier and where the 80/20 is",
        resposta: "62 suppliers, 20% of the base, account for 80% of the year's spend:",
        grafico: {
          tipo: "pareto",
          titulo: "Cumulative spend by supplier",
          linha: "80% of spend",
          dados: [
            { rotulo: "Top 10% of suppliers", curto: "10%", valor: 66, texto: "66% of spend", destaque: true },
            { rotulo: "10% to 20%", curto: "20%", valor: 14, texto: "14% of spend", destaque: true },
            { rotulo: "20% to 30%", curto: "30%", valor: 7, texto: "7% of spend" },
            { rotulo: "30% to 40%", curto: "40%", valor: 4.5, texto: "4.5% of spend" },
            { rotulo: "40% to 50%", curto: "50%", valor: 3, texto: "3% of spend" },
            { rotulo: "50% to 60%", curto: "60%", valor: 2, texto: "2% of spend" },
            { rotulo: "60% to 70%", curto: "70%", valor: 1.5, texto: "1.5% of spend" },
            { rotulo: "70% to 80%", curto: "80%", valor: 1, texto: "1% of spend" },
            { rotulo: "80% to 90%", curto: "90%", valor: 0.6, texto: "0.6% of spend" },
            { rotulo: "Bottom 10%", curto: "100%", valor: 0.4, texto: "0.4% of spend" },
          ],
        },
        itens: [
          "Alfa, Prisma, Horizonte and Norte Sul make up 59% of spend",
          "The other 250 share 20%: the tail to consolidate",
          "Tail items the main suppliers already sell",
        ],
      },
      {
        id: "ativos",
        nome: "Assets",
        pergunta: "Which devices are still with employees who have left?",
        resposta: "Two laptops and a phone are still with employees who have left. The state of the fleet:",
        grafico: {
          tipo: "barras",
          titulo: "Devices by status",
          dados: [
            { rotulo: "In use", valor: 412, texto: "412" },
            { rotulo: "In stock", valor: 63, texto: "63" },
            { rotulo: "In maintenance", valor: 18, texto: "18" },
            { rotulo: "To collect", valor: 3, texto: "3", destaque: true },
          ],
        },
        itens: [
          "Collection overdue by 8 days",
          "24 responsibility agreements awaiting signature",
          "Laptop lease ends in 56 days",
        ],
      },
    ],
  },
  documentos: ["PR", "Invoice", "PO", "Quote", "Proposal", "Contract", "Agreement", "Map"],
};
