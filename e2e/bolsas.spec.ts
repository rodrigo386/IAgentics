import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * Desafio Prova Real. A página saiu em 2026-12-23; ficam o regulamento, a
 * rota de inscrição (fechada pela data), o painel e os vouchers.
 *
 * O servidor do e2e sobe com o relógio parado em 24/11, dentro da janela
 * (BOLSAS_RELOGIO), e com RESEND_API_KEY vazio: a inscrição manda e-mail do
 * servidor e não há como interceptá-lo pelo navegador (playwright.config.ts).
 */

function env(chave: string): string | null {
  try {
    return readFileSync(".env.local", "utf8").match(new RegExp(`^${chave}=(.*)$`, "m"))?.[1]?.trim() ?? null;
  } catch {
    return null;
  }
}

test("a rota confere tudo de novo: caixa obrigatória, e-mail, isca, repetição e a rota do vídeo que saiu", async ({ request }) => {
  const base = { email: `rota-${Date.now()}@exemplo-teste.com`, eproc: "nimbi", regulamento: true };
  const semAceite = await request.post("/api/bolsas", { data: { ...base, regulamento: false } });
  expect(semAceite.status()).toBe(422);
  expect(await semAceite.json()).toEqual({ error: "regulamento" });
  const semEmail = await request.post("/api/bolsas", { data: { ...base, email: "" } });
  expect(semEmail.status()).toBe(422);
  expect(await semEmail.json()).toEqual({ error: "email" });
  const semEproc = await request.post("/api/bolsas", { data: { ...base, eproc: "" } });
  expect(await semEproc.json()).toEqual({ error: "eproc" });

  expect((await request.post("/api/bolsas", { data: { site: "spam.example" } })).status()).toBe(200);

  // A inscrição nova diz de que lado das 50 chegou; a repetida responde só ok e não duplica.
  const nova = await request.post("/api/bolsas", { data: base });
  expect((await nova.json()).vaga).toMatch(/^(dentro|fora)$/);
  expect(await (await request.post("/api/bolsas", { data: base })).json()).toEqual({ ok: true });
  expect((await request.post("/api/bolsas", { data: { ...base, eproc: "coupa" } })).status()).toBe(200);

  expect((await request.post("/api/bolsas/video", { data: { token: "x".repeat(43), url: "https://youtu.be/a" } })).status()).toBe(404);
  expect((await request.get(`/bolsas/video/${"x".repeat(43)}`)).status()).toBe(404);
});

test("a /bolsas foi excluída e leva à /cursos", async ({ request }) => {
  const r = await request.get("/bolsas", { maxRedirects: 0 });
  expect(r.status()).toBe(307);
  expect(r.headers()["location"]).toMatch(/\/cursos$/);
});

test("o regulamento abre", async ({ page }) => {
  await page.goto("/bolsas/regulamento");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Regulamento do Desafio Prova Real");
  await expect(page.getByRole("heading", { name: "4. Ordem de inscrição" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Conhecer os cursos" })).toHaveAttribute("href", "/cursos");
});

test("o painel e o CSV das bolsas ficam atrás da senha", async ({ request }) => {
  for (const rota of ["/admin/bolsas", "/admin/bolsas/inscricoes.csv"]) {
    expect((await request.get(rota)).status(), rota).toBe(401);
  }
  const usuario = env("ADMIN_USUARIO");
  const senha = env("ADMIN_SENHA");
  test.skip(!usuario || !senha, "sem ADMIN_USUARIO/ADMIN_SENHA no .env.local");
  const auth = { Authorization: "Basic " + Buffer.from(`${usuario}:${senha}`).toString("base64") };
  const painel = await request.get("/admin/bolsas", { headers: auth });
  expect(painel.status()).toBe(200);
  const html = await painel.text();
  /* Com ao menos uma inscrição (o teste da inscrição vem antes), aparecem o
     quadro do E-Proc, a ordem de chegada e o resultado por e-mail. */
  expect(html).toContain("E-Proc das empresas");
  expect(html).toContain("Aplicar a ordem de chegada");
  expect(html).toContain("Resultado por e-mail");
  expect(html).not.toContain("Clareza (0 a 10)");
  const csv = await request.get("/admin/bolsas/inscricoes.csv", { headers: auth });
  expect(csv.headers()["content-type"]).toContain("text/csv");
  const texto = await csv.text();
  expect(texto.split("\n")[0]).toContain("eproc");
  expect(texto.split("\n")[0]).toContain("status");
  expect(texto).not.toContain("token");
});
