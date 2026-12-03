import { expect, test } from "@playwright/test";

/* Prévia da página do Nexo Gestão de Ativos (2026-12-03). A de Compras e a
   home com três soluções foram promovidas no mesmo dia. */
test("a prévia de Gestão de Ativos tem as travas e avisa que o conteúdo é provisório", async ({ page, request }) => {
  await page.goto("/preview/nexo/gestao-de-ativos");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("note")).toContainText("provisórios");
  await expect(page.locator("#contato")).toBeAttached();
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/preview/");
});
