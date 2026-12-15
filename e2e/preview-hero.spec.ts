import { expect, test } from "@playwright/test";

/* Prévia do hero da home no molde da exa.ai (2026-12-15): noindex, fora do
   sitemap, e o painel no desenho da MIA, com as quatro abas e um gráfico por resposta. */
test("a prévia do hero mostra o painel do Nexo e fica fora do Google", async ({ page, request }) => {
  await page.goto("/preview/hero");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Automações Inteligentes para\s+Compras e Gestão de Gastos/);
  const abas = page.getByRole("tab");
  await expect(abas).toHaveText(["Requisição", "Cotação", "Gastos", "Ativos"]);
  await expect(abas.first()).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Ativos" }).click();
  await expect(page.getByRole("tab", { name: "Ativos" })).toHaveAttribute("aria-selected", "true");
  /* O leitor de tela recebe a pergunta e as respostas inteiras, sem esperar a digitação. */
  await expect(page.getByRole("tabpanel")).toContainText("Quais equipamentos ainda estão com colaboradores desligados?");
  await expect(page.getByRole("tabpanel")).toContainText("24 termos de responsabilidade pendentes de assinatura");
  /* Cada resposta traz um gráfico, e os números dele chegam em texto ao leitor de tela. */
  await expect(page.getByRole("tabpanel")).toContainText("Equipamentos por situação");
  await expect(page.getByRole("tabpanel")).toContainText("A recolher: 3");
  await page.getByRole("tab", { name: "Gastos" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Sem cotação: 18%");
  await expect(page.getByRole("button", { name: /Pausar a demonstração|Continuar a demonstração/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Testar o Nexo Demo" }).first()).toHaveAttribute("href", "/nexo/demo");
  /* O resto da home continua embaixo. */
  await expect(page.locator("#contato")).toBeAttached();
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).not.toContain("/preview/");
});
