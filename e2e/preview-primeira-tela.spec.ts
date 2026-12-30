import { expect, test } from "@playwright/test";

/* A primeira tela nova (2026-12-30), em prévia até o Rodrigo aprovar. */
const VERSOES = [
  { rota: "/preview/primeira-tela", titulo: "Agentes de IA para Compras, feitos para o Brasil", demo: "Testar a demo sem cadastro", apoio: "Com apoio da Agência Inova e da ABDI" },
  { rota: "/en/preview/primeira-tela", titulo: "AI agents for Procurement, built for Brazil", demo: "Try the demo, no sign-up", apoio: "Supported by Agência Inova and ABDI" },
];

for (const v of VERSOES) {
  test(`a prévia ${v.rota} não é indexada e traz título, demo, prêmio e clientes`, async ({ page }) => {
    await page.goto(v.rota);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    const topo = page.locator("#topo");
    await expect(topo.getByRole("heading", { level: 1 })).toHaveText(v.titulo);
    await expect(topo.getByRole("link", { name: v.demo })).toHaveAttribute("href", "/nexo/demo");
    await expect(topo.getByRole("tab")).toHaveCount(6);
    /* O contrato do Desafio exige o crédito, e o projeto premiado não é o Nexo. */
    const premio = topo.locator("p", { hasText: v.apoio });
    await expect(premio).toContainText("Grupo Petrópolis");
    await expect(premio).not.toContainText("Nexo");
    const logo = topo.getByRole("img", { name: /Desafio Brasileiro de IA/ });
    expect(await logo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await expect(topo.getByRole("listitem").filter({ has: page.getByRole("img") })).toHaveCount(6);
  });

  test(`na prévia ${v.rota} o botão da demo aparece sem rolar no celular, e o painel fica ao lado no computador`, async ({ page }) => {
    const caixa = async (s: string) => (await page.locator(s).first().boundingBox())!;
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(v.rota);
    const demo = await caixa('#topo a[href="/nexo/demo"]');
    expect(demo.y + demo.height).toBeLessThan(640);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.setViewportSize({ width: 1280, height: 900 });
    const h1 = await caixa("#topo h1");
    const painel = await caixa("#topo .palco-painel");
    expect(painel.x).toBeGreaterThan(h1.x + h1.width - 1);
  });
}

test("a prévia não tem link na home", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href*="primeira-tela"]')).toHaveCount(0);
});
