import { test, expect } from "@playwright/test";

/* Buscador de fornecedores (prévia, 2026-12-03). O e2e roda SEMPRE em modo
   demonstração (BUSCADOR_DEMO=1 em playwright.config.ts): empresas fictícias,
   sem MIA e sem base do CNPJ. O que se confere aqui é o fluxo, as travas e o
   que o servidor recusa. */

const ROTA = "/preview/buscador-de-fornecedores";

test("a prévia é noindex, fora do sitemap, e mostra o aviso de demonstração", async ({ page, request }) => {
  await page.goto(ROTA);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { level: 1, name: "Buscador de fornecedores" })).toBeVisible();
  await page.getByRole("button", { name: "Parafuso sextavado" }).click();
  await expect(page.getByRole("note")).toContainText("fictícios");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("buscador");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /preview/");
});

test("busca: 5 liberados sem cadastro, contatos só depois do cadastro, e a RFQ", async ({ page }) => {
  await page.goto(ROTA);
  await page.getByRole("button", { name: "Parafuso sextavado" }).click();
  await expect(page.getByRole("heading", { name: /melhores de/ })).toBeVisible();
  await expect(page.getByText(/Libere mais \d+ fornecedores/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeDisabled();

  // E-mail pessoal é recusado antes de ir ao servidor.
  await page.getByPlaceholder("Nome", { exact: true }).fill("Ana Souza");
  await page.getByPlaceholder("E-mail corporativo").fill("ana@gmail.com");
  await page.getByPlaceholder("Empresa", { exact: true }).fill("Empresa Teste");
  await page.getByRole("checkbox", { name: /Aceito que a IAgentics/ }).check();
  await page.getByRole("button", { name: "Liberar lista completa" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("e-mail corporativo");

  await page.getByPlaceholder("E-mail corporativo").fill(`ana-${Date.now()}@empresa-teste.com.br`);
  await page.getByRole("button", { name: "Liberar lista completa" }).click();
  await expect(page.getByText(/Libere mais \d+ fornecedores/)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeEnabled();
  const [csv] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Exportar CSV" }).click()]);
  expect(csv.suggestedFilename()).toBe("fornecedores-iagentics.csv");

  await page.getByRole("button", { name: "Gerar RFQ com a MIA" }).click();
  await page.getByRole("button", { name: "Escrever RFQ" }).click();
  await expect(page.getByRole("dialog")).toContainText("Demonstração");
  await expect(page.getByRole("dialog")).toContainText("Assunto");
});

/* O cabeçalho do site é fixo: o que gruda no topo para abaixo dele (2026-12-27). */
test("ao rolar, a barra da RFQ e o formulário param abaixo do cabeçalho", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto(ROTA);
    await page.getByRole("button", { name: "Parafuso sextavado" }).click();
    const gerar = page.getByRole("button", { name: "Gerar RFQ com a MIA" });
    await expect(gerar).toBeVisible();
    const topo = (e: Element) => e.getBoundingClientRect().top;
    const fimDoCabecalho = await page.locator("header").first().evaluate((e) => e.getBoundingClientRect().bottom);
    await gerar.evaluate((b) => window.scrollBy(0, b.getBoundingClientRect().top + 260));
    const barra = gerar.locator("xpath=../..");
    await expect.poll(() => barra.evaluate(topo), { message: `${width}px` }).toBeLessThan(fimDoCabecalho + 40);
    expect(await barra.evaluate(topo), `${width}px`).toBeGreaterThanOrEqual(fimDoCabecalho);
    if (width > 900) expect(await page.locator("form").first().evaluate(topo)).toBeGreaterThanOrEqual(fimDoCabecalho);
  }
});

test("o servidor recusa o que está fora do formato e nunca devolve dado fora da demonstração", async ({ request }) => {
  const busca = { produto: "Parafuso sextavado M8", uf: "SP", tipos: { fabricantes: true, distribuidores: true }, incluirMicro: false };
  expect((await request.post("/api/buscador/fornecedores", { data: { ...busca, uf: "XX" } })).status()).toBe(400);
  expect((await request.post("/api/buscador/fornecedores", { data: { ...busca, produto: "a" } })).status()).toBe(400);
  expect((await request.post("/api/buscador/fornecedores", { data: "lixo" })).status()).toBe(400);

  const sem = await (await request.post("/api/buscador/fornecedores", { data: busca })).json();
  expect(sem.demo).toBe(true);
  expect(sem.fornecedores.filter((f: { bloqueado?: boolean }) => !f.bloqueado)).toHaveLength(5);
  // Prévia bloqueada: nada identificável sai do servidor.
  for (const f of sem.fornecedores.filter((x: { bloqueado?: boolean }) => x.bloqueado)) {
    expect(f.razaoSocial).toBe("");
    expect(f.contato).toBeUndefined();
  }
  // Token inventado não libera mais resultados.
  const forjado = await (await request.post("/api/buscador/fornecedores", { data: { ...busca, leadToken: "qualquer.coisa" } })).json();
  expect(forjado.fornecedores.filter((f: { bloqueado?: boolean }) => !f.bloqueado)).toHaveLength(5);

  const lead = { nome: "Ana Souza", email: `ana-${Date.now()}@empresa-teste.com.br`, empresa: "Empresa", consentimento: true };
  expect((await request.post("/api/buscador/leads", { data: { ...lead, email: "ana@gmail.com" } })).status()).toBe(400);
  expect((await request.post("/api/buscador/leads", { data: { ...lead, consentimento: false } })).status()).toBe(400);
  const ok = await request.post("/api/buscador/leads", { data: lead });
  expect(ok.status()).toBe(200);
  const { token } = await ok.json();
  const com = await (await request.post("/api/buscador/fornecedores", { data: { ...busca, leadToken: token } })).json();
  expect(com.fornecedores.filter((f: { bloqueado?: boolean }) => !f.bloqueado).length).toBeGreaterThan(5);

  expect((await request.post("/api/buscador/rfq", { data: { produto: "Parafuso", fornecedores: [] } })).status()).toBe(400);
  expect((await request.get("/api/buscador/municipios?uf=ZZ")).status()).toBe(400);
});
