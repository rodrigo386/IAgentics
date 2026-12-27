import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

function env(chave: string): string {
  try {
    return readFileSync(".env.local", "utf8").match(new RegExp(`^${chave}=(.*)$`, "m"))?.[1]?.trim() ?? "";
  } catch {
    return "";
  }
}

/**
 * Calculadora da Reforma Tributária (2026-11-18; oficial desde 2026-11-19). A conta roda no
 * navegador; o pedido por e-mail grava o contato (o e2e sobe sem
 * RESEND_API_KEY, então o e-mail não sai e a tela diz isso).
 */
const ROTA = "/reforma-tributaria-compras";

test("calcula o custo líquido e o empate do fornecedor do Simples", async ({ page }) => {
  await page.goto(ROTA);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/reforma-tributaria-compras$/);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((s) => s.includes('"FAQPage"'))).toBe(true);
  await page.getByLabel("Ano da compra").selectOption("2033");
  const valores = page.getByLabel("Total da nota (R$)");
  await valores.nth(0).fill("1.300,00");
  await valores.nth(1).fill("1100");
  await page.getByLabel("IBS + CBS do Simples na nota (%)").fill("5");
  const resultado = page.getByRole("region", { name: "Resultado" });
  await expect(resultado).toContainText("29,2%");
  await expect(resultado).toContainText("R$ 1.006,19");
  await expect(resultado).toContainText("R$ 1.045,00");
  await expect(resultado).toContainText("R$ 1.059,15");
  await expect(resultado.getByText("Melhor custo líquido")).toBeVisible();
  // Convite ao Nexo Demo logo abaixo do resultado (2026-12-23).
  await expect(resultado.getByRole("link", { name: "Testar o Nexo Demo" })).toHaveAttribute("href", "/nexo/demo");
});

test("pede o comparativo por e-mail e o contato aparece no /admin", async ({ page }) => {
  await page.goto(ROTA);
  await page.getByLabel("Total da nota (R$)").first().fill("500");
  await page.getByRole("button", { name: "Enviar para o meu e-mail" }).click();
  await expect(page.getByText("Escreva o seu nome.")).toBeVisible();
  const email = `reforma.${Date.now()}@teste.com.br`;
  await page.getByLabel("Nome", { exact: true }).fill("Carla Compras");
  await page.getByLabel("E-mail de trabalho").fill(email);
  await page.getByLabel(/^Empresa/).fill("Indústria Teste");
  await page.getByRole("checkbox", { name: /Quero receber o comparativo/ }).check();
  await page.getByRole("button", { name: "Enviar para o meu e-mail" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Recebemos o seu pedido" })).toBeVisible(); // o "copiar resultado" também é status

  const usuario = env("ADMIN_USUARIO");
  const senha = env("ADMIN_SENHA");
  test.skip(!usuario || !senha, "sem credenciais do /admin no ambiente");
  const ctx = await page.context().browser()!.newContext({ httpCredentials: { username: usuario, password: senha } });
  const admin = await ctx.newPage();
  await admin.goto("/admin");
  await expect(admin.getByText(email)).toBeVisible();
  const csv = await admin.request.get("/admin/leads-reforma.csv");
  expect(await csv.text()).toContain(email);
  await ctx.close();
});

test("quem deixa só o e-mail para o aviso entra uma vez na exportação", async ({ page, request }) => {
  const email = `aviso-${Date.now()}@exemplo-teste.com`;
  await page.goto("/reforma-tributaria-compras");
  const bloco = page.getByRole("region", { name: "Avise-me quando a regra mudar" }).last();
  await bloco.getByPlaceholder("Seu e-mail").fill(email);
  await bloco.getByRole("button", { name: "Quero ser avisado" }).click();
  await expect(bloco.getByRole("status")).toContainText("Anotado");
  // E-mail repetido: mesma resposta, sem linha nova.
  expect((await request.post("/api/reforma/aviso", { data: { email: email.toUpperCase(), origem: "pagina" } })).status()).toBe(200);
  expect((await request.post("/api/reforma/aviso", { data: { email: "sem-arroba" } })).status()).toBe(422);
  expect((await request.get("/admin/avisos-reforma.csv")).status()).toBe(401);
  test.skip(!env("ADMIN_USUARIO") || !env("ADMIN_SENHA"), "sem credenciais do /admin no ambiente");
  const auth = `Basic ${Buffer.from(`${env("ADMIN_USUARIO")}:${env("ADMIN_SENHA")}`).toString("base64")}`;
  const csv = await (await request.get("/admin/avisos-reforma.csv", { headers: { authorization: auth } })).text();
  expect(csv.split(email).length - 1).toBe(1);
});
