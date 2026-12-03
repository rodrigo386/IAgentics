import { expect, test } from "@playwright/test";

/* Prévia da página do Nexo Gestão de Ativos (2026-12-03). A de Compras e a
   home com três soluções foram promovidas no mesmo dia. */
test("a prévia de Gestão de Ativos tem as travas e mostra as quatro telas do módulo", async ({ page, request }) => {
  await page.goto("/preview/nexo/gestao-de-ativos");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(["Colaboradores e custo", "Desligamento e recolhimento", "Leasing e garantias", "IA: insights e copiloto"]);
  await expect(page.locator("main")).not.toContainText("provisório");
  await expect(page.locator('video[src="/nexo/nexo-ativos-passos-v2.mp4"]')).toBeAttached();
  /* O nome do projeto do cliente e os códigos internos não aparecem. */
  for (const fora of ["Vot.", "POG", "CMDB"]) await expect(page.locator("main")).not.toContainText(fora);
  await expect(page.locator("#contato")).toBeAttached();
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/preview/");
});
