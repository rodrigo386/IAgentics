import { test, expect } from "@playwright/test";

/* Ferramentas gratuitas de Compras (2026-12-03): uma página por ferramenta,
   tudo no navegador, e um índice com todas, em /ferramentas. */

const BASE = "/ferramentas";

test("o índice liga as seis ferramentas, é indexável e entra no sitemap", async ({ page, request }) => {
  await page.goto(BASE);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://iagentics.com.br/ferramentas");
  for (const href of ["/reforma-tributaria-compras", "/consulta-ncm-cclasstrib", `${BASE}/raio-x-do-gasto`, `${BASE}/icms-ibs-cbs`, `${BASE}/pedido-de-cotacao`, "/diagnose-compras"]) {
    await expect(page.locator(`main a[href="${href}"]`), href).toHaveCount(1);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const rota of ["", "/raio-x-do-gasto", "/icms-ibs-cbs", "/pedido-de-cotacao"]) expect(sitemap, rota).toContain(`https://iagentics.com.br/ferramentas${rota}</loc>`);
  for (const rota of ["raio-x-do-gasto", "icms-ibs-cbs", "pedido-de-cotacao"]) {
    const r = await request.get(`${BASE}/${rota}`);
    expect(r.status(), rota).toBe(200);
    expect(await r.text(), rota).not.toMatch(/noindex/);
  }
});

test("o endereço da prévia redireciona para /ferramentas", async ({ request }) => {
  const r = await request.get("/preview/ferramentas/icms-ibs-cbs", { maxRedirects: 0 });
  expect(r.status()).toBe(307);
  expect(r.headers().location).toContain("/ferramentas/icms-ibs-cbs");
});

test("a home leva ao índice de ferramentas", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('a[href="/ferramentas"]').first()).toBeVisible();
});

test("raio-x: o exemplo vira curva ABC, une nomes parecidos e baixa o CSV", async ({ page }) => {
  await page.goto(`${BASE}/raio-x-do-gasto`);
  await page.getByRole("button", { name: "Usar o exemplo de produtos" }).click();
  await expect(page.getByRole("heading", { name: "2. O que o seu gasto mostra" })).toBeVisible();
  const tabela = page.getByRole("table", { name: "Curva ABC por fornecedor" });
  await expect(tabela.locator("tbody tr").first().locator("th")).toHaveText("Distribuidora Alfa");
  await expect(page.getByText("1 nome foi unido a outro")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Itens comprados de mais de um fornecedor" })).toBeVisible();
  const [baixa] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Baixar a curva em CSV" }).first().click()]);
  expect(baixa.suggestedFilename()).toBe("curva-abc-fornecedores.csv");
});

test("raio-x: relatório sem coluna de valor diz o que falta", async ({ page }) => {
  await page.goto(`${BASE}/raio-x-do-gasto`);
  await page.getByLabel("Cole aqui as linhas copiadas do Excel, com o cabeçalho").fill("Fornecedor;Descrição\nA;Papel");
  await page.getByRole("button", { name: "Fazer o raio-x" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("coluna de valor");
});

test("ICMS: a conta de R$ 1.000 a 18% bate com o teste unitário", async ({ page }) => {
  await page.goto(`${BASE}/icms-ibs-cbs`);
  await page.getByLabel("CBS (%)").fill("8,7");
  await page.getByLabel("IBS (%)").fill("0,1");
  await expect(page.getByText(/219,51/).first()).toBeVisible();
  await expect(page.getByText(/238,83/).first()).toBeVisible();
  await expect(page.getByText(/19,32/).first()).toBeVisible();
  /* Regra 4: apagar para digitar outro número não é erro; sair do campo vazio é. */
  const valor = page.getByLabel("Valor da mercadoria, sem tributos (R$)");
  await valor.fill("");
  await expect(page.getByText(/Confira os números/)).toHaveCount(0);
  await expect(page.getByText(/219,51/).first()).toBeVisible();
  await valor.blur();
  await expect(page.getByText(/Confira os números/)).toBeVisible();
  await expect(valor).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Digite um valor maior que zero, como 1.500,00.")).toBeVisible();
  /* Regra 20: o número é aceito do jeito que a pessoa escreve. */
  await valor.fill("R$ 1.000");
  await expect(page.getByText(/219,51/).first()).toBeVisible();
  await expect(valor).toHaveAttribute("aria-invalid", "false");
});

test("pedido de cotação: exige a necessidade e monta o pedido do exemplo", async ({ page }) => {
  await page.goto(`${BASE}/pedido-de-cotacao`);
  await page.getByRole("button", { name: "Montar o pedido" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("Descreva o que você precisa comprar");
  await page.getByRole("button", { name: "Preencher com exemplo de serviço" }).click();
  await expect(page.getByLabel("Assunto")).toHaveValue(/^Pedido de cotação: Limpeza e conservação predial/);
  await expect(page.getByLabel("Mensagem")).toHaveValue(/NBS/);
  await page.getByLabel("Mensagem").fill("texto editado");
  await expect(page.getByLabel("Mensagem")).toHaveValue("texto editado");
});
