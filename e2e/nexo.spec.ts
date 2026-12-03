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
  await expect(page.locator("main li", { hasText: "A cotação vive em planilha" })).toBeVisible();
  /* A seção "O que muda" saiu (2026-12-03): ficam só os sinais. */
  await expect(page.locator("main")).not.toContainText("O que muda");
  const capa = page.locator("section", { has: h1 });
  await expect(capa.getByRole("link", { name: "Vamos conversar" })).toHaveAttribute("href", "#contato");
  await expect(capa.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
  await expect(page.locator("#contato")).toBeAttached();
  /* O que saiu do Nexo não volta, e nada provisório vai ao ar. */
  for (const fora of ["Logístico", "Contas a Pagar", "Varejo", "Spend via dados da NF", "Como o Nexo é construído", "provisório"]) {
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
  await expect(page.getByText(/Não é promessa de economia/)).toBeVisible();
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
  await expect(page.locator("video")).toHaveCount(1);
  await expect(page.locator('video[src="/nexo/nexo-compras-passos-v1.mp4"]')).toBeAttached();
  await expect(page.getByRole("button", { name: "Assistir do começo com som" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Pausar vídeo|Continuar vídeo/ })).toHaveCount(1);
});

test("o comparativo compara com 'SaaS de Compras' e não nomeia concorrentes", async ({ page }) => {
  await page.goto(ROTA);
  const sec = page.locator("#comparativo");
  await expect(sec.getByRole("table")).toBeVisible();
  await expect(sec.getByRole("row")).toHaveCount(6); // cabeçalho + 5 critérios
  await expect(sec.getByText("Agente operando em 90 dias")).toBeVisible();
  /* Decisões registradas no plano: sem nomes de concorrentes (propaganda
     comparativa contestável) e sem "única" na ISO (exclusividade pública
     difícil de sustentar). Se algum dos dois voltar, o teste avisa. */
  for (const nome of ["GEP", "Coupa", "Ariba", "Nimbi", "Mercado Eletrônico"]) {
    await expect(sec.getByText(nome)).toHaveCount(0);
  }
  await expect(sec.getByText(/única/i)).toHaveCount(0);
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
  await expect(fluxo.getByRole("heading", { level: 3 })).toContainText("Negociação com suporte de IA");
  await expect(fluxo.getByRole("listitem")).toHaveCount(7);
});

