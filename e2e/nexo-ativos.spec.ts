import { expect, test } from "@playwright/test";

/* /nexo/gestao-de-ativos (2026-12-03): promovida da prévia por pedido do
   Rodrigo. Página pública, só em português. */
test("é página pública, com canonical, no sitemap, e mostra as quatro telas do módulo", async ({ page, request }) => {
  await page.goto("/nexo/gestao-de-ativos");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://iagentics.com.br/nexo/gestao-de-ativos");
  await expect(page).toHaveTitle(/Nexo Gestão de Ativos/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(["Colaboradores e custo", "Desligamento e recolhimento", "Leasing e garantias", "IA: insights e copiloto"]);
  await expect(page.locator('video[src="/nexo/nexo-ativos-passos-v2.mp4"]')).toBeAttached();
  /* O segundo filme (2026-12-03): o copiloto respondendo, depois do filme do produto. */
  const copiloto = page.locator("#copiloto");
  await expect(copiloto.getByRole("heading", { level: 2 })).toHaveText("Pergunte. O copiloto responde na sua frente.");
  await expect(copiloto.locator('video[src="/nexo/nexo-copiloto-v1.mp4"]')).toBeAttached();
  await expect(page.locator("video")).toHaveCount(3);
  await expect(page.getByRole("button", { name: /Pausar vídeo|Continuar vídeo/ })).toHaveCount(3);
  /* A capa com o filme (2026-12-03, como na de Compras): janela com o filme,
     verbos acendendo com o ato, e a manchete inteira em pausa. */
  const h1 = page.getByRole("heading", { level: 1 });
  const capa = page.locator("section", { has: h1 });
  await expect(h1).toHaveText(/Cadastre\.\s*Acompanhe\.\s*Recolha\./);
  await expect(capa.locator('video[src="/nexo/nexo-capa-ativos-v1.mp4"]')).toBeAttached();
  await expect(h1.locator("span.opacity-35")).toHaveCount(2);
  await capa.getByRole("button", { name: "Pausar vídeo" }).click();
  await expect(h1.locator("span.opacity-35")).toHaveCount(0);
  /* As legendas de aviso saíram em 2026-12-03 ("não precisa deste tipo de frase nunca"). */
  for (const fora of ["Vot.", "POG", "CMDB", "provisório", "ambiente de demonstração", "dados fictícios"]) await expect(page.locator("main")).not.toContainText(fora);
  await expect(page.locator("#contato")).toBeAttached();
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/nexo/gestao-de-ativos</loc>");
  expect(xml).not.toContain("/preview/");
  const md = await request.get("/nexo/gestao-de-ativos", { headers: { Accept: "text/markdown" } });
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain("Sua empresa sabe com quem está");
});

test("o menu Nexo abre os dois produtos", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Principal" });
  await menu.getByRole("link", { name: "Nexo", exact: true }).hover();
  await expect(menu.getByRole("link", { name: "Nexo Compras" })).toHaveAttribute("href", "/nexo/compras");
  await expect(menu.getByRole("link", { name: "Nexo Gestão de Ativos" })).toHaveAttribute("href", "/nexo/gestao-de-ativos");
  await expect(menu.getByRole("link", { name: "Nexo Gestão de Ativos" })).toBeVisible();
  await menu.getByRole("link", { name: "Nexo Gestão de Ativos" }).click();
  await expect(page).toHaveURL(/\/nexo\/gestao-de-ativos$/);
});
