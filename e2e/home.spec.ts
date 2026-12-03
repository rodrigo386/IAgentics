import { test, expect } from "@playwright/test";

/* Home alinhada ao pitch Hacktown (2026-09-04). Nasceu como /preview/home e
   virou oficial depois de aprovada. */

test("a hero usa o grafo do orquestrador e mantém a manchete do pitch", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Compras e Gestão de Gastos");
  /* Dois módulos desde 2026-12-02 (Compras e Gestão de Ativos; eram seis
     desde 2026-11-30), com o nome "Nexo" escrito sob o ícone. Na /nexo também. */
  await expect(page.locator("#topo .orq-pulse")).toHaveCount(2);
  const grafo = page.locator("#topo .hero-graph");
  await expect(grafo.getByRole("img", { name: /conectado a dois módulos/ })).toBeAttached();
  await expect(grafo.locator("svg text")).toHaveText("Nexo");
  for (const fora of ["Logístico", "Contas a Pagar", "Varejo", "Orçamento", "Contratos"]) {
    await expect(grafo).not.toContainText(fora);
  }
  await expect(grafo.getByText("Gestão de Ativos")).toBeVisible();
  // O subtexto não fala mais só de "suprimentos".
  await expect(page.locator("#topo")).not.toContainText("suprimentos");
  /* Subtexto reescrito em 2026-09-22: saiu "Nove módulos" e entrou a posição
     de mercado, com os dois ambientes e a certificação. */
  await expect(page.locator("#topo")).toContainText("Primeira empresa brasileira");
  await expect(page.locator("#topo")).toContainText("ISO/IEC 27001");
  /* O "NEXO APP" sob o grafo saiu no mesmo dia, e com ele o ÚNICO link da hero
     para /nexo. Se voltar a existir um, foi decisão — não acidente. */
  await expect(page.locator('#topo a[href="/nexo"]')).toHaveCount(0);
  await expect(page.locator("#topo")).not.toContainText("NEXO APP");
  /* As parcerias subiram para dentro da coluna, logo abaixo dos CTAs
     (2026-09-22). O que importa travar é que continuem na primeira tela e com
     as placas — no pé da seção, onde estavam, dependiam de rolar. Seis desde
     2026-10-15, com o NVIDIA Inception Program. */
  const parcerias = page.locator('#topo ul[aria-label="Parcerias"]');
  await expect(parcerias.getByRole("listitem")).toHaveCount(6);
  await expect(parcerias.getByRole("img", { name: "NVIDIA Inception Program" })).toBeVisible();
  await expect(parcerias).toBeVisible();

  /* Os clientes ficam logo abaixo das parcerias (2026-12-02): cinco logos,
     cada um carregado de verdade, e a frase da hero sem o trecho que saiu. */
  const clientes = page.locator('#topo ul[aria-label="Empresas que utilizam soluções IAgentics"]');
  await expect(clientes.getByRole("listitem")).toHaveCount(6);
  for (const nome of ["QuintoAndar", "CTC", "Envu", "Grupo Petrópolis", "Uchem (Universal Chemical)", "Veiling Holambra"]) {
    const logo = clientes.getByRole("img", { name: nome, exact: true });
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  expect(
    await clientes.evaluate((c) => {
      const p = document.querySelector('#topo ul[aria-label="Parcerias"]')!;
      return c.getBoundingClientRect().top >= p.getBoundingClientRect().bottom;
    }),
  ).toBe(true);
  await expect(page.locator("#topo")).toContainText("integradas ao seu ERP e oferecendo segurança certificada ISO/IEC 27001");
  await expect(page.locator("#topo")).not.toContainText("Space da Desk Manager");
});

test("'O problema' traz os dois números do pitch, sem etiquetas nem fonte", async ({ page }) => {
  await page.goto("/");
  const sec = page.locator("#problema");
  /* Um painel só desde 2026-11-30: os dois números lado a lado contando até
     o valor, sem manchete (o Rodrigo tirou a frase no mesmo dia: o título da
     seção é o próprio rótulo "O problema"). O valor está no HTML como texto (o que o leitor de
     tela e o markdown dos agentes recebem); o que conta na tela é decoração. */
  await expect(sec.getByRole("heading", { level: 2 })).toHaveCount(1);
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("O problema");
  await expect(sec).not.toContainText("presos no operacional");
  await sec.scrollIntoViewIfNeeded();
  const contagens = sec.locator("[data-contagem]");
  await expect(contagens).toHaveCount(2);
  await expect(contagens.nth(0)).toHaveText("57%");
  await expect(contagens.nth(1)).toHaveText("70%");
  await expect(sec.locator(".sr-only")).toHaveText(["57%", "70%"]);
  /* As etiquetas e a linha da fonte saíram em 2026-12-02, a pedido do
     Rodrigo: ficam só o número e a legenda. */
  await expect(sec.getByText(/McKinsey/)).toHaveCount(0);
  await expect(sec.getByRole("listitem")).toHaveCount(0);
});

/* Três soluções desde 2026-12-03 (decisão do Rodrigo: "na página inicial,
   incluímos os 2 + Academy na solução"): Nexo Compras, Nexo Gestão de Ativos
   e Academy. Os dois Nexo têm página própria. */
test("a home mostra três soluções: os dois produtos do Nexo e a Academy", async ({ page }) => {
  await page.goto("/");
  const sec = page.locator("#solucoes");
  await expect(sec.getByRole("heading", { level: 3 })).toHaveText(["Nexo Compras", "Nexo Gestão de Ativos", "Academy"]);
  const cartao = (nome: string) => sec.locator("ol > li").filter({ has: page.getByRole("heading", { name: nome, exact: true }) });
  await expect(cartao("Nexo Compras").getByRole("link", { name: "Conhecer o Nexo Compras" })).toHaveAttribute("href", "/nexo/compras");
  await expect(cartao("Nexo Compras").getByRole("link", { name: "Testar a demo" })).toHaveAttribute("href", "/nexo/demo");
  await expect(cartao("Nexo Gestão de Ativos")).toContainText("Ciclo de Vida dos ativos da empresa, do cadastro ao descarte");
  await expect(cartao("Nexo Gestão de Ativos").getByRole("link")).toHaveCount(2);
  await expect(cartao("Nexo Gestão de Ativos").getByRole("link", { name: "Conhecer o Nexo Gestão de Ativos" })).toHaveAttribute("href", "/nexo/gestao-de-ativos");
  await expect(cartao("Nexo Gestão de Ativos").getByRole("link", { name: "Vamos conversar" })).toHaveAttribute("href", "#contato");
  await expect(sec).not.toContainText("provisório");
  /* Sem a linha de plataforma nem as etiquetas (2026-12-03, pedido do Rodrigo). */
  await expect(sec.locator("ol > li ul")).toHaveCount(0);
  for (const fora of ["Integrado ao seu ERP", "Dentro do Desk Manager", "Escola de negócios de IA", "In Company", "Requisição"]) {
    await expect(sec.getByText(fora, { exact: true })).toHaveCount(0);
  }
  const academy = cartao("Academy");
  await expect(academy).toContainText("Escola de Negócios de IA Incompany e Online");
  await expect(academy.getByRole("link", { name: "Conhecer a Academy" })).toHaveAttribute("href", "/academy");
  await expect(academy.getByRole("link", { name: /Assinar por R\$\s49,90 por mês/ })).toHaveAttribute("href", "/cursos");
  /* No desktop os três ficam lado a lado. */
  const topos = await sec.locator("ol > li").evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(topos).size).toBe(1);
  await expect(sec).not.toContainText("Spend Lab");
});

test("as prévias promovidas não existem mais, e a /nexo leva à página de Compras", async ({ page }) => {
  for (const rota of ["/preview/home", "/preview/nexo", "/preview/nexo/compras", "/preview/nexo/gestao-de-ativos"]) {
    const r = await page.goto(rota);
    expect(r?.status(), `${rota} deveria ser 404`).toBe(404);
  }
  await page.goto("/nexo");
  await expect(page).toHaveURL(/\/nexo\/compras$/);
  await page.goto("/en/nexo");
  await expect(page).toHaveURL(/\/en$/);
});

/* Selo Claude Partner (2026-10-08): no rodapé de toda página e na faixa de
   parcerias, como imagem com link para a verificação — sem o embed do Credly. */
test("o selo Claude Partner está no rodapé e na faixa de parcerias, sem script do Credly", async ({ page }) => {
  for (const rota of ["/", "/academy", "/artigos"]) {
    await page.goto(rota);
    const rodape = page.locator("footer");
    await expect(rodape.getByRole("img", { name: /Selo Claude Partner/ })).toBeVisible();
    await expect(rodape.getByRole("link", { name: /Verificar no Credly/ })).toHaveAttribute("href", /credly\.com\/badges\/a34b4c93/);
  }
  await page.goto("/");
  await expect(page.getByRole("list", { name: "Parcerias" }).getByRole("img", { name: /Selo Claude Partner/ })).toBeVisible();
  await expect(page.locator('script[src*="credly"]')).toHaveCount(0);
});

/* "Vamos conversar" sempre chega a um formulário (revisão de 2026-10-14): era
   "#contato" fixo no menu, e na /cursos, nos artigos e na privacidade não
   havia seção com esse id. Para cada página, segue o link e confere que o
   destino existe. */
test("o Vamos conversar do menu leva a uma seção de contato em toda página", async ({ page }) => {
  await page.goto("/artigos");
  const artigo = await page.locator('main a[href^="/artigos/"]').first().getAttribute("href");
  const rotas = ["/", "/nexo", "/academy", "/cursos", "/diagnose-compras", "/reforma-tributaria-compras", "/consulta-ncm-cclasstrib", "/bolsas", "/artigos", "/privacidade", artigo!];
  for (const rota of rotas) {
    await page.goto(rota);
    const href = await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Vamos conversar" }).getAttribute("href");
    const destino = new URL(href!, page.url());
    await page.goto(destino.toString());
    await expect(page.locator(destino.hash), `${rota} → ${href}`).toHaveCount(1);
  }
});

/* Auditoria de SEO de 2026-11-24: a home tinha 18 links internos e só 3
   artigos. Agora aponta as três ferramentas gratuitas e seis artigos. */
test("a home leva às ferramentas gratuitas e a seis artigos; a versão em inglês não", async ({ page }) => {
  await page.goto("/");
  const ferramentas = page.getByRole("region", { name: "Para usar hoje na sua área de Compras" });
  for (const rota of ["/reforma-tributaria-compras", "/consulta-ncm-cclasstrib", "/diagnose-compras"]) {
    await expect(ferramentas.locator(`a[href="${rota}"]`)).toHaveCount(1);
  }
  await expect(page.getByRole("region", { name: "Para ler antes da conversa" }).locator('a[href^="/artigos/"]')).toHaveCount(6);
  await page.goto("/en");
  await expect(page.locator('main a[href="/consulta-ncm-cclasstrib"]')).toHaveCount(0);
});

/* A FAQ da home (2026-11-24): perguntas das páginas de solução, visíveis, e o
   FAQPage da página com as mesmas. Se uma FAQ mudar de ordem, este teste avisa
   (PERGUNTAS_DA_HOME em components/paginas/Home.tsx). */
test("a home mostra a FAQ e o FAQPage traz as mesmas perguntas, nos dois idiomas", async ({ page }) => {
  const esperado = {
    "/": [
      "O Nexo é mais um sistema para o time de Compras aprender?",
      "A IA aprova a compra sozinha?",
      "Qual IA está por trás do Nexo?",
      "Para quem é a IAgentics Academy?",
      "Dá para estudar sem contratar uma trilha para a empresa?",
    ],
    "/en": [
      "Is Nexo one more system for the Procurement team to learn?",
      "Does the AI approve purchases on its own?",
      "Which AI powers Nexo?",
      "Who is IAgentics Academy for?",
      "Can I study without hiring a learning path for my company?",
    ],
  };
  for (const [rota, perguntas] of Object.entries(esperado)) {
    await page.goto(rota);
    await expect(page.locator("main dl dt")).toHaveText(perguntas);
    const faq = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j)).find((b) => b["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(perguntas);
  }
});

/* Spend Lab arquivado (2026-11-30, pedido do Rodrigo: "remover o spend lab do
   site, deixa a página arquivada caso eu queira voltar"): a página não está
   mais no ar, o endereço antigo leva à home sem 404 e o site não a cita. */
test("o Spend Lab saiu do site e o endereço antigo leva à home", async ({ page, request }) => {
  for (const [antiga, destino] of [["/spend-lab", "/"], ["/en/spend-lab", "/en"]] as const) {
    const r = await request.get(antiga, { maxRedirects: 0 });
    expect(r.status(), antiga).toBe(307);
    expect(r.headers()["location"], antiga).toBe(destino);
  }
  for (const rota of ["/", "/en", "/nexo", "/academy", "/cursos", "/artigos"]) {
    await page.goto(rota);
    await expect(page.locator('a[href$="/spend-lab"]'), rota).toHaveCount(0);
    await expect(page.getByRole("navigation").first(), rota).not.toContainText("Spend Lab");
  }
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("spend-lab");
  expect(await (await request.get("/llms.txt")).text()).not.toContain("Spend Lab");
});
