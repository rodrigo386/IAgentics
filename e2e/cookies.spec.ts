import { expect, test, type Page } from "@playwright/test";

/* O aviso de cookies (2026-12-30). Os outros testes começam com a escolha
   "recusou" (playwright.config.ts); estes começam sem escolha nenhuma. */
test.use({ storageState: { cookies: [], origins: [] } });

const AVISO = "#aviso-cookies";

/** Anota e barra os pedidos aos medidores: teste não entra na contagem de ninguém. */
async function vigiar(page: Page) {
  const pedidos: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com|tracker\.metricool\.com/, (r) => {
    pedidos.push(new URL(r.request().url()).hostname);
    return r.abort();
  });
  return pedidos;
}

test("sem resposta, nada de terceiro carrega e o aviso continua nas outras páginas", async ({ page }) => {
  const pedidos = await vigiar(page);
  await page.goto("/");
  await expect(page.locator(AVISO)).toBeVisible();
  await page.goto("/ferramentas");
  await expect(page.locator(AVISO)).toBeVisible();
  await page.waitForTimeout(500);
  expect(pedidos).toEqual([]);
});

test("aceitar carrega os dois medidores e o aviso não volta", async ({ page }) => {
  const pedidos = await vigiar(page);
  await page.goto("/");
  await page.locator(AVISO).getByRole("button", { name: "Aceitar" }).click();
  await expect(page.locator(AVISO)).toHaveCount(0);
  await expect.poll(() => [...new Set(pedidos)].sort()).toEqual(["tracker.metricool.com", "www.googletagmanager.com"]);
  await page.goto("/cursos");
  await expect.poll(() => pedidos.filter((h) => h.includes("googletagmanager")).length).toBe(2);
  await expect(page.locator(AVISO)).toHaveCount(0);
});

test("recusar não carrega nada, apaga os cookies antigos do Google e o aviso não volta", async ({ page, context }) => {
  await context.addCookies([
    { name: "_ga", value: "GA1.1.111.222", domain: "localhost", path: "/" },
    { name: "_ga_G3SL968DW0", value: "GS2.1.s1", domain: "localhost", path: "/" },
  ]);
  const pedidos = await vigiar(page);
  await page.goto("/");
  await page.locator(AVISO).getByRole("button", { name: "Recusar" }).click();
  await expect(page.locator(AVISO)).toHaveCount(0);
  expect((await context.cookies()).filter((c) => c.name.startsWith("_ga"))).toEqual([]);
  await page.goto("/cursos");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator(AVISO)).toHaveCount(0);
  expect(pedidos).toEqual([]);
});

test("o rodapé reabre o aviso, com a escolha atual, e o foco vai e volta", async ({ page, context }) => {
  await vigiar(page);
  await page.goto("/");
  await page.locator(AVISO).getByRole("button", { name: "Aceitar" }).click();
  const rever = page.getByRole("contentinfo").getByRole("button", { name: "Preferências de cookies" });
  await context.addCookies([{ name: "_ga", value: "GA1.1.111.222", domain: "localhost", path: "/" }]);
  await rever.click();
  await expect(page.locator(AVISO)).toBeFocused();
  await expect(page.locator(AVISO)).toContainText("Hoje você aceita.");
  await page.locator(AVISO).getByRole("button", { name: "Recusar" }).click();
  await expect(rever).toBeFocused();
  expect((await context.cookies()).filter((c) => c.name === "_ga")).toEqual([]);
  await rever.click();
  await expect(page.locator(AVISO)).toContainText("Hoje você recusa.");
});

test("no celular o aviso não cobre o botão da demo nem alarga a página, e os dois botões são iguais", async ({ page }) => {
  await vigiar(page);
  await page.setViewportSize({ width: 360, height: 640 });
  for (const [rota, sim, nao] of [["/", "Aceitar", "Recusar"], ["/en", "Accept", "Decline"]]) {
    await page.goto(rota);
    const aviso = (await page.locator(AVISO).boundingBox())!;
    const demo = (await page.locator('#topo a[href$="/nexo/demo"]').boundingBox())!;
    expect(demo.y + demo.height).toBeLessThan(aviso.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const a = page.locator(AVISO).getByRole("button", { name: sim });
    const b = page.locator(AVISO).getByRole("button", { name: nao });
    expect(Math.abs((await a.boundingBox())!.width - (await b.boundingBox())!.width)).toBeLessThan(1);
    expect(await a.getAttribute("class")).toBe(await b.getAttribute("class"));
  }
});

test("a política explica o aviso, nos dois idiomas", async ({ page }) => {
  await page.goto("/privacidade");
  await expect(page.locator("main")).toContainText("Se você recusar ou não responder, nenhum dos dois é carregado");
  await expect(page.locator("main")).toContainText("também informamos a compra ao Google Analytics, uma vez");
  await page.goto("/en/privacy");
  await expect(page.locator("main")).toContainText("If you decline or do not answer, neither is loaded");
  await expect(page.locator("main")).toContainText("we also tell Google Analytics about the purchase, once");
});
