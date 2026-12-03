import { expect, test } from "@playwright/test";

/* Prévia da nova estrutura do Nexo (2026-12-03): uma página para Compras,
   outra para Gestão de Ativos e a home com três soluções. */
const PREVIAS = ["/preview/home", "/preview/nexo/compras", "/preview/nexo/gestao-de-ativos"];

for (const rota of PREVIAS) {
  test(`${rota}: noindex, sem canonical, com a barra da prévia e o contato`, async ({ page }) => {
    await page.goto(rota);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator("#contato")).toBeAttached();
    await expect(page.getByRole("navigation", { name: "Prévia da nova estrutura" }).getByRole("link")).toHaveCount(3);
  });
}

test("a home da prévia mostra três soluções: os dois produtos do Nexo e a Academy", async ({ page }) => {
  await page.goto("/preview/home");
  const sec = page.locator("#solucoes");
  await expect(sec.getByRole("heading", { level: 3 })).toHaveText(["Nexo Compras", "Nexo Gestão de Ativos", "Academy"]);
  await expect(sec.getByRole("link", { name: "Conhecer o Nexo Compras" })).toHaveAttribute("href", "/preview/nexo/compras");
  await expect(sec.getByRole("link", { name: "Testar a demo" })).toHaveAttribute("href", "/nexo/demo");
});

test("a página de Compras convida para a demo e faz a conta do trabalho manual", async ({ page }) => {
  await page.goto("/preview/nexo/compras");
  await expect(page.getByRole("link", { name: "Testar o Nexo Demo" }).first()).toHaveAttribute("href", "/nexo/demo");
  await page.getByLabel("Compras por mês").fill("100");
  await page.getByLabel("Horas de trabalho por compra").fill("2");
  await page.getByLabel("Custo médio da hora (R$)").fill("50");
  await expect(page.getByText("200", { exact: true })).toBeVisible();
  await expect(page.getByText(/120\.000/)).toBeVisible();
});

test("a página de Gestão de Ativos avisa que o conteúdo é provisório", async ({ page }) => {
  await page.goto("/preview/nexo/gestao-de-ativos");
  await expect(page.getByRole("note")).toContainText("provisórios");
});

test("as prévias ficam fora do sitemap", async ({ request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/preview/");
});
