import { test, expect } from "@playwright/test";

/* Home alinhada ao pitch Hacktown (2026-09-04). Nasceu como /preview/home e
   virou oficial depois de aprovada. */

/* A primeira tela desde 2026-12-30 (prévia em /preview/primeira-tela, aprovada):
   o texto à esquerda, o painel da MIA à direita e o prêmio embaixo dos botões. */
test("a primeira tela traz a manchete, o painel da MIA, os botões e os clientes", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Agentes de IA para Compras no Brasil | IAgentics");
  const topo = page.locator("section#topo");
  await expect(topo).toHaveClass(/palco-branco/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agentes de IA para Compras, feitos para o Brasil");

  const abas = page.getByRole("tab");
  await expect(abas).toHaveText(["Requisição", "Cotação", "Gastos", "Relatório", "Fornecedores", "Ativos"]);
  await expect(abas.first()).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Ativos" }).click();
  await expect(page.getByRole("tab", { name: "Ativos" })).toHaveAttribute("aria-selected", "true");
  /* O leitor de tela recebe a pergunta, a resposta e os números do gráfico inteiros. */
  const painel = page.getByRole("tabpanel");
  await expect(painel).toContainText("Quais equipamentos ainda estão com colaboradores desligados?");
  await expect(painel).toContainText("24 termos de responsabilidade pendentes de assinatura");
  await expect(painel).toContainText("A recolher: 3");
  await page.getByRole("tab", { name: "Gastos" }).click();
  await expect(painel).toContainText("Sem cotação: 18%");
  await page.getByRole("tab", { name: "Relatório" }).click();
  await expect(painel).toContainText("ago: R$ 493 mil");
  await page.getByRole("tab", { name: "Fornecedores" }).click();
  await expect(painel).toContainText("62 fornecedores, 20% da base, concentram 80% do gasto do ano");
  await expect(painel).toContainText("Primeiros 10% dos fornecedores: 66% do gasto");
  await expect(page.getByRole("button", { name: /Pausar a demonstração|Continuar a demonstração/ })).toBeVisible();

  await expect(topo).toContainText("tira as compras e a gestão de gastos da planilha e do e-mail");
  await expect(topo).not.toContainText("Primeira empresa");
  /* ISO e Desk Manager só nos logos de parceiros (2026-12-16). */
  await expect(topo).not.toContainText("ISO");
  await expect(topo).not.toContainText("Desk Manager");
  await expect(topo.getByRole("link", { name: "Testar a demo sem cadastro" })).toHaveAttribute("href", "/nexo/demo");
  await expect(topo.getByRole("link", { name: "Vamos conversar" })).toHaveAttribute("href", "#contato");
  /* A demo é o botão principal (2026-12-22): vem primeiro e é o cheio. */
  await expect(topo.locator('a[href="/nexo/demo"], a[href="#contato"]')).toHaveText(["Testar a demo sem cadastro", "Vamos conversar"]);
  await expect(topo.locator('a[href="/nexo/demo"]')).toHaveClass(/bg-brand-violet/);
  /* A faixa de parcerias saiu do hero com esta versão. */
  await expect(page.locator('#topo ul[aria-label="Parcerias"]')).toHaveCount(0);

  /* Os clientes fecham a seção: seis logos, cada um carregado de verdade. */
  const clientes = page.locator('#topo ul[aria-label="Empresas que utilizam soluções IAgentics"]');
  await expect(clientes.getByRole("listitem")).toHaveCount(6);
  for (const nome of ["QuintoAndar", "CTC", "Envu", "Grupo Petrópolis", "Uchem (Universal Chemical)", "Veiling Holambra"]) {
    const logo = clientes.getByRole("img", { name: nome, exact: true });
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
});

/* O contrato do Desafio exige o crédito, e o projeto premiado não é o Nexo. */
for (const v of [
  { rota: "/", apoio: "Com apoio da Agência Inova e da ABDI" },
  { rota: "/en", apoio: "Supported by Agência Inova and ABDI" },
]) {
  test(`o prêmio em ${v.rota} traz o logo, o parceiro e o apoio, sem citar o Nexo`, async ({ page }) => {
    await page.goto(v.rota);
    const premio = page.locator("#topo p", { hasText: v.apoio });
    await expect(premio).toContainText("Grupo Petrópolis");
    await expect(premio).not.toContainText("Nexo");
    const logo = page.locator("#topo").getByRole("img", { name: /Desafio Brasileiro de IA/ });
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  });
}

test("no celular a manchete e o botão da demo aparecem sem rolar; no computador o painel fica ao lado", async ({ page }) => {
  const caixa = async (seletor: string) => (await page.locator(seletor).first().boundingBox())!;
  for (const rota of ["/", "/en"]) {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(rota);
    const demo = await caixa('#topo a[href$="/nexo/demo"]');
    expect(demo.y + demo.height).toBeLessThan(640);
    expect((await caixa("#topo [role=tabpanel]")).y).toBeGreaterThan(demo.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.setViewportSize({ width: 1280, height: 900 });
    const h1 = await caixa("#topo h1");
    expect((await caixa("#topo .palco-painel")).x).toBeGreaterThan(h1.x + h1.width - 1);
  }
});

test("a primeira tela em inglês traz a manchete e o painel da MIA em inglês", async ({ page }) => {
  await page.goto("/en");
  await expect(page).toHaveTitle("AI Agents for Procurement in Brazil | IAgentics");
  await expect(page.locator("section#topo")).toHaveClass(/palco-branco/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("AI agents for Procurement, built for Brazil");
  await expect(page.getByRole("tab")).toHaveText(["Requisition", "Quote", "Spend", "Report", "Suppliers", "Assets"]);
  await expect(page.getByRole("tabpanel")).toContainText("I need 20 laptops for the sales team by the 20th");
  await expect(page.locator("#topo").getByRole("link", { name: "Try the demo, no sign-up" })).toHaveAttribute("href", "/en/nexo/demo");
});

test("a prévia da primeira tela leva para a home, nos dois idiomas", async ({ page }) => {
  for (const [previa, destino] of [["/preview/primeira-tela", "/"], ["/en/preview/primeira-tela", "/en"]]) {
    await page.goto(previa);
    await expect(page).toHaveURL(new RegExp(`:\\d+${destino}$`));
  }
});

test("'O problema' traz os dois números do pitch e a fonte da McKinsey", async ({ page }) => {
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
  /* As etiquetas saíram em 2026-12-02; a fonte voltou em 2026-12-16
     (reunião de revisão do site: "citar a McKinsey como fonte"). */
  await expect(sec.getByText(/^Fonte: McKinsey/)).toHaveCount(2);
  await expect(sec.getByRole("listitem")).toHaveCount(0);
});

/* O Nexo como um produto só (2026-12-16, reunião de revisão do site): banner
   com o nome e as duas frentes embaixo. A Academy saiu do corpo da home com o
   botão de assinatura; segue no menu. */
test("a home mostra o Nexo como um produto, com as duas frentes, e sem a Academy", async ({ page }) => {
  await page.goto("/");
  const sec = page.locator("#solucoes");
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("Nexo");
  await expect(sec).toContainText("Agentes de IA para Compras e Gestão de Ativos, integrados ao seu ERP.");
  await expect(sec.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
  await expect(sec.getByRole("link", { name: "Vamos conversar" })).toHaveAttribute("href", "#contato");
  await expect(sec.getByRole("heading", { level: 3 })).toHaveText(["Nexo Compras", "Nexo Gestão de Ativos"]);
  await expect(sec.getByRole("link", { name: "Conhecer o Nexo Compras" })).toHaveAttribute("href", "/nexo/compras");
  await expect(sec.getByRole("link", { name: "Conhecer o Nexo Gestão de Ativos" })).toHaveAttribute("href", "/nexo/gestao-de-ativos");
  /* No desktop as duas frentes ficam lado a lado. */
  const topos = await sec.locator("ol > li").evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(new Set(topos).size).toBe(1);
  /* Nem Academy nem assinatura no corpo da home; a Academy segue no menu. */
  const main = page.locator("main");
  await expect(main.getByText(/Assinar por R\$/)).toHaveCount(0);
  await expect(sec.locator('a[href="/academy"], a[href="/cursos"]')).toHaveCount(0);
  await expect(main.locator('a[href="/cursos"]')).toHaveCount(0);
  /* Só um link discreto para a Academy, no fim da página, depois das parcerias. */
  const linkAcademy = main.locator('a[href="/academy"]');
  await expect(linkAcademy).toHaveCount(1);
  await expect(linkAcademy).toHaveText("Conhecer a Academy");
  const ordem = await main.evaluate((m) => {
    const parcerias = m.querySelector('section[aria-label="Parcerias"]');
    const link = m.querySelector('a[href="/academy"]');
    return parcerias && link ? Boolean(parcerias.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING) : null;
  });
  expect(ordem).toBe(true);
  await expect(page.getByRole("navigation", { name: "Principal" }).locator('a[href="/academy"]').first()).toBeAttached();
  await expect(sec).not.toContainText("Spend Lab");
  /* A versão em inglês mostra o mesmo bloco. */
  await page.goto("/en");
  await expect(page.locator("#solucoes").getByRole("heading", { level: 3 })).toHaveText(["Nexo Procurement", "Nexo Asset Management"]);
});

/* Parcerias no fim da home (2026-12-16): Microsoft, Oracle, SAP, Desk Manager
   e a Anthropic; sem NVIDIA. */
test("a home fecha com as parcerias, sem NVIDIA", async ({ page }) => {
  await page.goto("/");
  const faixa = page.locator('main ul[aria-label="Parcerias"]');
  await expect(faixa.getByRole("listitem")).toHaveCount(5);
  await faixa.scrollIntoViewIfNeeded();
  for (const nome of ["Microsoft AI Cloud Partner", "Oracle Partner", "SAP Partner", "Desk Manager Partners"]) {
    await expect(faixa.getByRole("img", { name: nome, exact: true })).toBeVisible();
  }
  await expect(faixa).toContainText("Anthropic");
  await expect(page.locator("body")).not.toContainText(/NVIDIA/i);
  await expect(page.locator('img[alt*="NVIDIA"]')).toHaveCount(0);
  /* A faixa vem depois do formulário de contato. */
  const ordem = await page.evaluate(() => {
    const c = document.querySelector("#contato")!;
    const f = document.querySelector('main ul[aria-label="Parcerias"]')!;
    return c.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING;
  });
  expect(ordem).toBeTruthy();
});

/* Aviso de LGPD no formulário e dados da empresa no rodapé (2026-12-16). */
test("o formulário traz o aviso de LGPD e o rodapé traz CNPJ, endereço e e-mail", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#contato form");
  await expect(form).toContainText("conforme a LGPD");
  await expect(form.getByRole("link", { name: "Política de Privacidade" })).toHaveAttribute("href", "/privacidade");
  const rodape = page.locator("footer");
  await expect(rodape).toContainText("CNPJ 56.920.339/0001-60");
  await expect(rodape).toContainText("Jundiaí/SP");
  await expect(rodape.getByRole("link", { name: "contato@iagentics.com.br" })).toHaveAttribute("href", "mailto:contato@iagentics.com.br");
  await page.goto("/en");
  await expect(page.locator("#contato form").getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/en/privacy");
});

/* O erro que aparece ao sair do campo empurra a tela. Mostrado antes de o clique
   terminar, ele tirava o botão de baixo do cursor e o envio se perdia
   (2026-12-27). O `delay` é o tempo do dedo no botão. */
test("sair do e-mail inválido direto para o botão não perde o clique", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#contato form");
  await form.getByLabel("E-mail corporativo").fill("ana@");
  await form.getByRole("button", { name: "Vamos conversar" }).click({ delay: 120 });
  await expect(form.getByText("Informe um e-mail válido.")).toBeVisible();
  await expect(form.getByText("Informe seu nome.")).toBeVisible();
});

/* A legenda do selo quebrava palavra por palavra na coluna estreita do rodapé
   (reunião de revisão do site, 2026-12-16). Em 768 px ela tem largura de frase. */
test("a coluna de credenciais do rodapé não espreme a legenda", async ({ page }) => {
  for (const largura of [768, 1024, 1440]) {
    await page.setViewportSize({ width: largura, height: 900 });
    await page.goto("/");
    const legenda = page.locator("footer").getByText(/Time certificado pela Anthropic/);
    const caixa = await legenda.boundingBox();
    expect(caixa!.width, `largura ${largura}`).toBeGreaterThan(180);
  }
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

/* Selo Claude Partner (2026-10-08): no rodapé de toda página, como imagem com
   link para a verificação, sem o embed do Credly. A faixa de parcerias saiu
   com o hero novo (2026-12-16). */
test("o selo Claude Partner está no rodapé, sem script do Credly", async ({ page }) => {
  for (const rota of ["/", "/academy", "/artigos"]) {
    await page.goto(rota);
    const rodape = page.locator("footer");
    await expect(rodape.getByRole("img", { name: /Selo Claude Partner/ })).toBeVisible();
    await expect(rodape.getByRole("link", { name: /Verificar no Credly/ })).toHaveAttribute("href", /credly\.com\/badges\/a34b4c93/);
  }
  await page.goto("/");
  await expect(page.locator('script[src*="credly"]')).toHaveCount(0);
});

/* "Vamos conversar" sempre chega a um formulário (revisão de 2026-10-14): era
   "#contato" fixo no menu, e na /cursos, nos artigos e na privacidade não
   havia seção com esse id. Para cada página, segue o link e confere que o
   destino existe. */
test("o Vamos conversar do menu leva a uma seção de contato em toda página", async ({ page }) => {
  await page.goto("/artigos");
  const artigo = await page.locator('main a[href^="/artigos/"]').first().getAttribute("href");
  const rotas = ["/", "/nexo", "/academy", "/cursos", "/diagnose-compras", "/reforma-tributaria-compras", "/consulta-ncm-cclasstrib", "/artigos", "/privacidade", artigo!];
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
      "Quanto tempo leva para implantar o Nexo?",
      "Como o Nexo é cobrado?",
      "Onde ficam os dados e como o Nexo trata a LGPD?",
      "Com quais ERPs o Nexo se integra?",
      "A IA aprova a compra sozinha?",
      "Qual IA está por trás do Nexo?",
    ],
    "/en": [
      "Is Nexo one more system for the Procurement team to learn?",
      "How long does it take to implement Nexo?",
      "How is Nexo priced?",
      "Where is the data kept, and how does Nexo handle LGPD?",
      "Which ERPs does Nexo integrate with?",
      "Does the AI approve purchases on its own?",
      "Which AI powers Nexo?",
    ],
  };
  for (const [rota, perguntas] of Object.entries(esperado)) {
    await page.goto(rota);
    await expect(page.locator("main details.faq-item > summary")).toHaveText(perguntas);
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

/* FAQ em acordeão (2026-12-21, transição do transitions.dev): <details>
   nativo, fechado ao chegar, abre no clique e a resposta está no HTML desde o
   servidor (buscador e agentes leem sem clicar). */
test("a FAQ da home é um acordeão que abre no clique, com a resposta no HTML", async ({ page, request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("Quanto tempo leva para implantar o Nexo?");
  await page.goto("/");
  const item = page.locator("details.faq-item").filter({ hasText: "Com quais ERPs o Nexo se integra?" });
  await expect(item).not.toHaveAttribute("open");
  await expect(item.locator(".faq-resposta")).toBeHidden();
  await item.locator("summary").click();
  await expect(item).toHaveAttribute("open", "");
  await expect(item.locator(".faq-resposta")).toBeVisible();
  await expect(item.locator(".faq-resposta")).toContainText("SAP");
  await item.locator("summary").click();
  await expect(item).not.toHaveAttribute("open");
});

/* A demo no menu (2026-12-22): botão de contorno no computador, dentro do menu no celular. */
test("o menu do topo leva à demo em toda página e cabe em uma linha", async ({ page }) => {
  for (const [rota, menu, nome] of [["/", "Principal", "Testar a demo do Nexo"], ["/en", "Main", "Try the demo of Nexo"], ["/artigos", "Principal", "Testar a demo do Nexo"]]) {
    for (const largura of [1024, 1280]) {
      await page.setViewportSize({ width: largura, height: 800 });
      await page.goto(rota);
      const nav = page.getByRole("navigation", { name: menu, exact: true });
      await expect(nav.getByRole("link", { name: nome })).toBeVisible();
      await expect(nav.getByRole("link", { name: nome })).toHaveAttribute("href", rota === "/en" ? "/en/nexo/demo" : "/nexo/demo");
      const cabe = await nav.evaluate((n) => {
        const r = [...n.querySelectorAll("a, button")].filter((e) => e.checkVisibility({ visibilityProperty: true })).map((e) => e.getBoundingClientRect()).sort((a, b) => a.left - b.left);
        return n.scrollWidth <= n.clientWidth && r.every((x, i) => i === 0 || x.left >= r[i - 1].right);
      });
      expect(cabe, `${rota} em ${largura}`).toBe(true);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[aria-controls="menu-mobile"]').click();
    await expect(page.locator("#menu-mobile").getByRole("link", { name: nome })).toBeVisible();
  }
  await page.locator("#menu-mobile").getByRole("link", { name: "Testar a demo do Nexo" }).click();
  await expect(page).toHaveURL(/\/nexo\/demo$/);
  await expect(page.locator('header a[href="/nexo/demo"]')).toHaveCount(0);
});
