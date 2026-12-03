import { expect, test } from "@playwright/test";

/* Prévia dos três cenários da nova /nexo (2026-12-03). Travas de prévia e o
   que cada cenário precisa ter: os dois produtos, a demo e o contato. */
for (const n of ["1", "2", "3"]) {
  test(`cenário ${n}: noindex, dois produtos, demo e contato`, async ({ page }) => {
    await page.goto(`/preview/nexo/${n}`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 3, name: "Nexo Compras" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Nexo Gestão de Ativos" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Testar o Nexo Demo" }).first()).toHaveAttribute("href", "/nexo/demo");
    await expect(page.locator("#contato")).toBeAttached();
    await expect(page.getByRole("navigation", { name: "Prévia da nova /nexo" }).getByRole("link")).toHaveCount(3);
  });
}

test("o cenário 3 faz a conta do trabalho manual com os números informados", async ({ page }) => {
  await page.goto("/preview/nexo/3");
  await page.getByLabel("Compras por mês").fill("100");
  await page.getByLabel("Horas de trabalho por compra").fill("2");
  await page.getByLabel("Custo médio da hora (R$)").fill("50");
  await expect(page.getByText("200", { exact: true })).toBeVisible();
  await expect(page.getByText(/120\.000/)).toBeVisible();
});

test("a prévia fica fora do sitemap", async ({ request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/preview/nexo");
});
