// @ts-check
/* Em .mjs de propósito: não volte para .ts. O `next start` precisa do pacote
   `typescript` para ler um next.config.ts, e a imagem de produção instala sem
   as devDependencies (Dockerfile). Em .ts, o servidor baixava 308 pacotes do
   npm a cada partida, falhava na primeira e só ligava na segunda; com o npm
   fora do ar, não ligava (corrigido em 2026-12-27). */

/* O que cada página pode carregar (2026-12-30). Tudo vem do próprio site; de
   fora, só o Google Analytics e a Metricool, e só depois do aceite no aviso de
   cookies. Serviço novo no navegador? O endereço dele entra aqui, senão a
   página o recusa em silêncio (o e2e/seguranca.spec.ts acusa).

   `'unsafe-inline'` em script fica porque as páginas são estáticas: o Next põe
   os dados delas em scripts no HTML, e um código por visita (nonce) obrigaria a
   montar cada página na hora. */
const dev = process.env.NODE_ENV === "development";
const GOOGLE = "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com";
const politicaDeConteudo = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://tracker.metricool.com ${GOOGLE}`,
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self' ${GOOGLE}${dev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const protecoes = [
  { key: "Content-Security-Policy", value: politicaDeConteudo },
  /* Só este endereço: sem `includeSubDomains`, porque os outros subdomínios não
     são deste projeto. */
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  /* O mesmo que `frame-ancestors`, para navegador antigo. */
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /* Dois layouts raiz desde 2026-11-24 (app/(pt) e app/en, cada um com o seu
     <html lang>). Com mais de um raiz, o app/not-found.tsx não alcança URL
     que não casa com rota nenhuma: quem responde é app/global-not-found.tsx. */
  experimental: { globalNotFound: true },
  /* Página de skills com acesso por código no e-mail (2026-12-31). O conteúdo
     mora em conteudo-skills/, FORA do public/ (o que está lá abre sem código),
     e é servido por app/skills/[[...path]]/route.ts. Isto garante que os
     arquivos entrem no artefato publicado. */
  outputFileTracingIncludes: { "/skills/**": ["./conteudo-skills/**/*"] },
  images: {
    // Every image is a local asset in /public, so no remote patterns are needed.
    formats: ["image/avif", "image/webp"],
  },
  /* Vídeos do painel sob /plataforma/ (ex.: banner-boasvindas-v1.mp4, o
     fundo em loop do banner de boas-vindas) são versionados à mão no nome
     do arquivo — ver comentário em app/app/page.tsx. Isso é o que torna
     seguro marcar a resposta como `immutable`: o navegador/CDN nunca
     precisa revalidar porque o conteúdo daquele nome literalmente nunca
     muda; um re-render publica um nome novo (-v2, -v3...), não sobrescreve
     este. Sem essa disciplina de nome, `immutable` seria uma armadilha —
     um re-render silencioso ficaria preso em cache por até um ano. */
  /* /planos virou a landing /cursos (2026-08-14). Redirect permanente para
     não quebrar link antigo em e-mail, WhatsApp ou índice de busca. */
  async redirects() {
    return [
      { source: "/planos", destination: "/cursos", permanent: true },
      /* Ferramentas gratuitas promovidas em 2026-12-03 (a prévia ficou no ar
         por horas): temporário, sem gravar nada no Google. */
      { source: "/preview/ferramentas/:caminho*", destination: "/ferramentas/:caminho*", permanent: false },
      /* A primeira tela nova virou a home em 2026-12-30, horas depois da prévia. */
      { source: "/preview/primeira-tela", destination: "/", permanent: false },
      { source: "/en/preview/primeira-tela", destination: "/en", permanent: false },
      /* Nexo Demo promovido em 2026-11-30: os e-mails de acesso enviados na
         prévia levam este endereço (a query `?acesso=` segue junto). */
      { source: "/preview/nexo-demo", destination: "/nexo/demo", permanent: true },
      /* O Nexo virou duas páginas em 2026-12-03 (decisão do Rodrigo: "uma para
         Compras e outra para Gestão de Ativos", "sem inglês"). A /nexo, já
         indexada e com conteúdo de Compras, leva a autoridade para lá. */
      { source: "/nexo", destination: "/nexo/compras", permanent: true },
      { source: "/en/nexo", destination: "/en", permanent: true },
      /* Spend Lab arquivado em 2026-11-30 (pedido do Rodrigo). TEMPORÁRIO
         (307) de propósito: ele pediu a página guardada "caso eu queira
         voltar", e um 301 ficaria gravado no navegador e no Google. */
      { source: "/spend-lab", destination: "/", permanent: false },
      { source: "/en/spend-lab", destination: "/en", permanent: false },
      /* Desafio Prova Real encerrado (2026-12-15, pedido do Rodrigo:
         "desativar a pagina /bolsas") e página excluída em 2026-12-23, junto com
         a do sorteio no Case. O redirect fica para e-mails e QR codes já
         distribuídos. Os regulamentos, os painéis do /admin e os vouchers
         seguem no ar. 307: um próximo desafio pode reusar o endereço. */
      { source: "/bolsas", destination: "/cursos", permanent: false },
      { source: "/sorteio", destination: "/", permanent: false },
      /* www → apex (2026-10-09, Prompt 1 de SEO). O Cloudflare entrega o www
         na mesma origem, então o redirect pode morar aqui, sem regra no
         painel. 301 explícito, a pedido; o `permanent` do Next daria 308,
         que o Google trata igual. */
      {
        source: "/:caminho*",
        has: [{ type: "host", value: "www.iagentics.com.br" }],
        destination: "https://iagentics.com.br/:caminho*",
        statusCode: 301,
      },
      /* Endereço truncado que o Google guardou para o artigo de "como
         começar" (2026-10-09). */
      { source: "/artigos/como-comecar-como-primeiro-", destination: "/artigos/como-comecar-com-ia-em-compras", statusCode: 301 },
      /* Endereços antigos que o Google ainda tenta abrir (2026-12-28). */
      { source: "/academy/ai-spend-lab", destination: "/academy", statusCode: 301 },
      { source: "/acodemy", destination: "/academy", statusCode: 301 },
    ];
  },
  async headers() {
    /* Link headers para descoberta por agentes (RFC 8288), pedido de
       2026-09-06 a partir de um verificador de "agent readiness".

       DOIS rels, e só dois, porque só dois têm alvo REAL:
         - describedby → /llms.txt, a descrição do site para agentes;
         - privacy-policy → /privacidade.
       Ambos são relation types registrados na IANA e ambos respondem 200.

       O que ficou DE FORA de propósito: `api-catalog`, `service-desc` e
       `service-doc`, que o verificador também aceita. A IAgentics não expõe
       API pública — anunciar um catálogo que não existe passa no teste
       automático e mente para o agente que seguir o link. É a mesma regra que
       tirou o `cursosJsonLd` do site em 2026-08-28: não anunciar o que não
       está lá. Se um dia houver API, o rel entra junto com ela.

       Aplicado a páginas HTML, não a assets: a primeira entrada é a home, a
       segunda são os caminhos sem ponto (logo, sem extensão) fora de /_next e
       /api. Um Link header em cima de um JPEG não serve a ninguém. */
    /* UM header com os dois valores separados por vírgula, não dois headers
       com a mesma chave: o Next deduplica por `key` e só o último sobreviveria
       (medido — a resposta vinha só com privacy-policy). A RFC 8288 aceita as
       duas formas; esta é a que atravessa o framework. */
    const descoberta = [
      {
        key: "Link",
        value: '</llms.txt>; rel="describedby"; type="text/plain", </privacidade>; rel="privacy-policy"',
      },
      /* A MESMA URL responde HTML ou markdown conforme o Accept (ver
         middleware.ts). Sem `Vary: Accept` aqui, um cache intermediário
         guardaria a resposta HTML e a devolveria a um agente que pediu
         markdown — e vice-versa. O header vai nos dois lados da negociação:
         a resposta markdown também o declara. */
      { key: "Vary", value: "Accept" },
    ];

    return [
      { source: "/:caminho*", headers: protecoes },
      { source: "/", headers: descoberta },
      { source: "/:caminho((?!_next/|api/)[^.]*)", headers: descoberta },
      {
        source: "/plataforma/:path*.mp4",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
