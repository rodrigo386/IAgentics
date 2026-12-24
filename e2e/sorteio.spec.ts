import { expect, test } from "@playwright/test";

/* Sorteio no Case 2026 (2026-11-23). O e2e sobe com SORTEIO_RELOGIO dentro do
   prazo e RESEND_API_KEY vazio (playwright.config.ts): nenhum e-mail sai. */

const cadastro = (email: string) => ({ nome: "Ana Teste Souza", email, whatsapp: "11988887777", area: "Compras e Suprimentos", seguindo: true, regulamento: true });

test("a /sorteio foi excluída e leva à home", async ({ request }) => {
  const r = await request.get("/sorteio", { maxRedirects: 0 });
  expect(r.status()).toBe(307);
  expect(new URL(r.headers()["location"], "http://localhost:3000").pathname).toBe("/");
});

test("a rota dá o número da sorte e não o repete para o mesmo e-mail", async ({ request }) => {
  const email = `sorteio-${Date.now()}@exemplo-teste.com`;
  expect((await (await request.post("/api/sorteio", { data: cadastro(email) })).json()).numero).toMatch(/^\d{4,}$/);
  expect(await (await request.post("/api/sorteio", { data: cadastro(email) })).json()).toEqual({ repetido: true });
});

test("o servidor recusa cadastro sem área e o regulamento abre", async ({ page, request }) => {
  const r = await request.post("/api/sorteio", {
    data: { nome: "Ana Souza", email: `x-${Date.now()}@exemplo-teste.com`, whatsapp: "11988887777", area: "", seguindo: true, regulamento: true },
  });
  expect(r.status()).toBe(422);
  expect((await r.json()).error).toBe("area");
  await page.goto("/sorteio/regulamento");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Regulamento do sorteio no Case 2026");
  await expect(page.getByText(/até as 18h de 26 de novembro de 2026/)).toBeVisible();
});

test("o painel e o CSV do sorteio ficam atrás da senha", async ({ request }) => {
  expect((await request.get("/admin/sorteio")).status()).toBe(401);
  expect((await request.get("/admin/sorteio.csv")).status()).toBe(401);
});
