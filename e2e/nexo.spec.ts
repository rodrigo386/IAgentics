import { test, expect } from "@playwright/test";

/* /nexo/compras (2026-12-03): a página do Nexo Compras, no desenho que o
   Rodrigo escolheu entre três cenários (a dor e a conta primeiro, capa
   escura). Substituiu a /nexo, que redireciona para cá. */
const ROTA = "/nexo/compras";

test("a /nexo antiga e a versão em inglês redirecionam de vez", async ({ request }) => {
  const nexo = await request.get("/nexo", { maxRedirects: 0 });
  expect(nexo.status()).toBe(308);
  expect(nexo.headers()["location"]).toBe("/nexo/compras");
  const en = await request.get("/en/nexo", { maxRedirects: 0 });
  expect(en.status()).toBe(308);
  expect(en.headers()["location"]).toBe("/en");
});

test("é página pública: canonical próprio, sem noindex, no sitemap", async ({ page, request }) => {
  await page.goto(ROTA);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://iagentics.com.br/nexo/compras");
  await expect(page).toHaveTitle(/Nexo Compras/);
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/nexo/compras</loc>");
  expect(xml).not.toContain("/nexo</loc>");
  expect(xml).not.toContain("/preview/");
});

test("a capa abre com a manchete de três verbos e a pergunta, com o contato e a demo como botões", async ({ page }) => {
  await page.goto(ROTA);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveText(/Peça\.\s*Compare\.\s*Aprove\./);
  await expect(page.getByText("Quanto custa comprar do jeito que sua empresa compra hoje?")).toBeVisible();
  /* Os seis sinais vêm logo depois da capa. */
  await expect(page.getByRole("heading", { level: 2, name: "Por que implementar o Nexo Compras em sua empresa" })).toBeVisible();
  await expect(page.locator("main li", { hasText: "Sua cotação tem sete versões." })).toBeVisible();
  /* Ordem do Rodrigo (2026-12-03): clientes e processo antes dos sinais. */
  expect(
    await page.evaluate(() => {
      const y = (e: Element | null | undefined) => e!.getBoundingClientRect().top;
      const sinais = [...document.querySelectorAll("h2")].find((h) => h.textContent?.startsWith("Por que implementar"));
      return y(document.querySelector('ul[aria-label="Empresas que utilizam soluções IAgentics"]')) < y(document.querySelector("#fluxo-compras")) && y(document.querySelector("#fluxo-compras")) < y(sinais);
    }),
  ).toBe(true);
  /* O antes e depois ("A mesma compra, sem o trabalho manual") saiu em 2026-12-03. */
  await expect(page.locator("main")).not.toContainText("sem o trabalho manual");
  const capa = page.locator("section", { has: h1 });
  await expect(capa.getByRole("link", { name: "Vamos conversar" })).toHaveAttribute("href", "#contato");
  await expect(capa.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
  await expect(page.locator("#contato")).toBeAttached();
  /* O que saiu do Nexo não volta, e nada provisório vai ao ar. */
  for (const fora of ["Logístico", "Contas a Pagar", "Varejo", "Spend via dados da NF", "Como o Nexo é construído", "provisório", "Veiling Holambra usa", "Na implantação"]) {
    await expect(page.locator("main")).not.toContainText(fora);
  }
  await expect(page.locator('ul[aria-label="Parcerias"]')).toHaveCount(0);
});

test("a calculadora multiplica o que a pessoa informa", async ({ page }) => {
  await page.goto(ROTA);
  await page.getByLabel("Compras por mês").fill("100");
  await page.getByLabel("Horas de trabalho por compra").fill("2");
  await page.getByLabel("Custo médio da hora (R$)").fill("50");
  await expect(page.getByText("200", { exact: true })).toBeVisible();
  await expect(page.getByText(/120\.000/)).toBeVisible();
  /* Seis textos de apoio saíram da página em 2026-12-03, a pedido do Rodrigo. */
  for (const fora of ["Não é promessa de economia", "sete passos conduzidos pelos agentes", "Passo a passo · 55 s", "Reconheceu três?", "sem ninguém digitar de novo"]) {
    await expect(page.locator("main")).not.toContainText(fora);
  }
});

test("os clientes aparecem, e a faixa da demo vem depois do fluxo de Compras", async ({ page }) => {
  await page.goto(ROTA);
  await expect(page.getByRole("img", { name: "QuintoAndar" })).toBeAttached();
  const faixa = page.locator("#demo");
  await expect(faixa.getByRole("heading", { level: 2 })).toHaveText("Teste o Nexo Compras agora");
  await expect(faixa.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
  expect(
    await page.evaluate(() => document.querySelector("#demo")!.getBoundingClientRect().top >= document.querySelector("#fluxo-compras")!.getBoundingClientRect().bottom),
  ).toBe(true);
  /* Um vídeo só: o passo a passo novo (2026-12-03), mudo, sem botão de som.
     O comercial de 1 minuto saiu com a /nexo. */
  await expect(page.locator("video")).toHaveCount(3); // o do processo, o dos gastos e o do painel
  await expect(page.locator('video[src="/nexo/nexo-compras-passos-v3.mp4"]')).toBeAttached();
  await expect(page.getByRole("button", { name: "Assistir do começo com som" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Pausar vídeo|Continuar vídeo/ })).toHaveCount(3);
});

/* Página reorganizada (2026-12-03): perfis, ERPs com logo e a concorrência em
   tom de guerrilha, com as cinco perguntas que fecham na demo. */
test("os perfis, os ERPs e a ordem das seções novas", async ({ page }) => {
  await page.goto(ROTA);
  await expect(page.getByRole("heading", { level: 2, name: "O que muda para cada pessoa" })).toBeVisible();
  for (const golpe of ["Para de correr atrás do comprador.", "Para de copiar proposta para planilha.", "Para de aprovar no escuro.", "Para de esperar o relatório do mês."]) {
    await expect(page.getByText(golpe)).toBeVisible();
  }
  /* Cada dor e cada perfil dizem o que o Nexo faz (2026-12-03). */
  await expect(page.getByText("Com o Nexo", { exact: true })).toHaveCount(10);
  await expect(page.locator("main li", { hasText: "Sua cotação tem sete versões." })).toContainText("Cada cotação tem um registro só");
  for (const erp of ["SAP", "Oracle", "TOTVS", "Sankhya"]) {
    const logo = page.getByRole("img", { name: erp, exact: true });
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
  /* A calculadora vem antes da faixa da demo; a concorrência, depois dos ERPs. */
  const topo = (sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top);
  expect(await topo("#demo")).toBeGreaterThan(await page.getByLabel("Compras por mês").evaluate((e) => e.getBoundingClientRect().top));
  expect(await topo("#comparativo")).toBeGreaterThan(await topo("#demo"));
});

/* Reports em tempo real (2026-12-03): o filme da Spend Análise e da Sala de
   Comando, com as quatro perguntas escritas embaixo, depois dos perfis. */
test("a seção de reports tem o filme e as quatro perguntas", async ({ page }) => {
  await page.goto(ROTA);
  const sec = page.locator("#reports");
  await expect(sec.getByRole("heading", { level: 2 })).toHaveText("Gestão de Gastos em tempo real");
  await expect(page.locator("main")).not.toContainText("Reports em tempo real");
  await expect(sec.locator('video[src="/nexo/nexo-reports-v2.mp4"]')).toBeAttached();
  await expect(sec.getByRole("heading", { level: 3 })).toHaveText(["Quanto do seu gasto saiu sem cotação?", "Onde o seu dinheiro está concentrado?", "Quantos fornecedores levam 80% do gasto?", "Seu saving bate a meta ou só o PowerPoint?", "Peça o relatório. A MIA monta na sua frente."]);
  /* O segundo filme: a MIA montando o painel (2026-12-03). */
  await expect(sec.locator('video[src="/nexo/nexo-painel-v1.mp4"]')).toBeAttached();
  const topo = (sel: string) => page.locator(sel).first().evaluate((e) => e.getBoundingClientRect().top);
  expect(await topo("#reports")).toBeLessThan(await page.getByLabel("Compras por mês").evaluate((e) => e.getBoundingClientRect().top));
});

test("a concorrência provoca sem nomear concorrentes, e fecha com as cinco perguntas", async ({ page }) => {
  await page.goto(ROTA);
  const sec = page.locator("#comparativo");
  await expect(sec.getByRole("heading", { level: 2 })).toContainText("Seu SaaS de Compras cobra licença");
  await expect(sec.getByRole("table")).toBeVisible();
  await expect(sec.getByRole("row")).toHaveCount(7); // cabeçalho + 6 critérios
  await expect(sec.getByText("Agente operando em 90 dias")).toBeVisible();
  /* Travas que continuam: sem nomes de concorrentes (propaganda comparativa
     contestável), sem "única" na ISO, e o lado deles da ISO é uma pergunta
     (dizer que nenhum SaaS tem a certificação seria falso). */
  for (const nome of ["GEP", "Coupa", "Ariba", "Nimbi", "Mercado Eletrônico", "dgenny"]) {
    await expect(sec.getByText(nome)).toHaveCount(0);
  }
  await expect(sec.getByText(/única/i)).toHaveCount(0);
  await expect(sec.getByText("Pergunte se eles têm")).toBeVisible();
  const perguntas = page.locator("section", { has: page.getByRole("heading", { name: "Cinco perguntas para fazer ao seu fornecedor antes de renovar" }) });
  await expect(perguntas.getByRole("listitem")).toHaveCount(5);
  await expect(perguntas.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
});

/* Desde 2026-10-07 o palco do fluxo de Compras é o vídeo do passo a passo, no
   lugar dos prints: clicar num passo leva o vídeo ao capítulo dele, e o passo
   do capítulo que está passando acende. */
test("no fluxo de Compras, clicar num passo leva o vídeo ao capítulo dele", async ({ page }) => {
  await page.goto(ROTA);
  const fluxo = page.locator("#fluxo-compras");
  await expect(fluxo.locator("img[src*='nexo-print'], img[src*='nexo-fluxo-']")).toHaveCount(0);
  const video = fluxo.locator("video");
  await expect(video).toHaveCount(1);

  await fluxo.getByRole("button", { name: /Ver no vídeo: Negociação com suporte de IA/ }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(31);
  /* Trilho (2026-12-03): o passo da vez fica marcado e o nome e o texto dele aparecem sob o vídeo. */
  await expect(fluxo.getByRole("button", { name: /Negociação com suporte de IA/ })).toHaveAttribute("aria-current", "step");
  /* O nome e o texto do passo sob o vídeo saíram (2026-12-03). */
  await expect(fluxo.getByRole("heading", { level: 3 })).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("audita a requisição sozinha");
  await expect(fluxo.getByRole("listitem")).toHaveCount(7);
});


/* PRÉVIA da capa com filme (2026-12-03): duas montagens do mesmo filme, as
   duas com as travas de prévia; a página oficial segue com as três telas. */
test("as prévias da capa com filme são noindex e trazem o filme, a legenda e a pausa", async ({ page, request }) => {
  for (const opcao of ["1", "3"]) {
    await page.goto(`/preview/nexo-capa/${opcao}`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    const capa = page.locator("section", { has: page.getByRole("heading", { level: 1 }) });
    await expect(capa.getByRole("heading", { level: 1 })).toHaveText(/Peça\.\s*Compare\.\s*Aprove\./);
    await expect(capa.locator('video[src="/nexo/nexo-capa-v1.mp4"]')).toBeAttached();
    await expect(capa.getByText("Cursor e avisos são ilustração.")).toBeVisible();
    await expect(capa.getByRole("button", { name: /Pausar vídeo|Continuar vídeo/ })).toBeVisible();
    await expect(capa.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
  }
  expect((await request.get("/preview/nexo-capa/2")).status()).toBe(404);
  await page.goto(ROTA);
  await expect(page.locator('video[src="/nexo/nexo-capa-v1.mp4"]')).toHaveCount(0);
});
