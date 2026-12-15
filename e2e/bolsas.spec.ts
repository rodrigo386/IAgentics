import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * Desafio Prova Real (/bolsas; refeito em 2026-11-18).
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

async function preencher(page: Page, email: string) {
  await page.getByLabel("Seu e-mail").fill(email);
  await page.getByRole("radio", { name: "Coupa" }).check();
  await page.getByRole("checkbox", { name: /li e aceito o/ }).check();
}

test.skip("a capa destaca a oferta (30 dias grátis, R$ 29,90 contra R$ 49,90, -40%), a exclusividade e o botão", async ({ page }) => {
  await page.goto("/bolsas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "30 dias grátis. 50 bolsas para provar com IA um problema real do seu trabalho.",
  );
  await expect(page.locator("del")).toHaveText("R$ 49,90");
  await expect(page.locator("strong", { hasText: "R$ 29,90" })).toBeVisible();
  await expect(page.getByText("40% de desconto")).toBeAttached();
  await expect(page.getByText("Só 50 vagas")).toBeVisible();
  await expect(page.locator("#cta-bolsas")).toHaveText("Quero minha bolsa");
  // Relógio do e2e parado em 24/11 12h: faltam 11 dias, 11 horas e 59 min para o fim.
  await expect(page.getByLabel(/As inscrições terminam em 11 dias, 11 horas e 59 min/).filter({ visible: true }).first()).toBeVisible();
  await page.locator("#cta-bolsas").click();
  await expect(page.getByRole("button", { name: "Quero minha bolsa" })).toBeVisible();
  await expect(page.getByRole("link", { name: "regulamento", exact: true })).toHaveAttribute("href", "/bolsas/regulamento");
});

test.skip("a ordem de chegada está na página, os critérios saíram e o perfil da Academy é só convite", async ({ page }) => {
  await page.goto("/bolsas");
  await expect(page.getByRole("heading", { name: "As 50 primeiras inscrições levam a bolsa" })).toBeVisible();
  await expect(page.getByText(/sortead|sorteio entre/i)).toHaveCount(0);
  for (const nome of ["Clareza do problema", "Publicar o post do desafio"]) {
    await expect(page.getByRole("heading", { name: nome })).toHaveCount(0);
  }
  await expect(page.getByRole("link", { name: /Seguir @iagenticsacademy/ })).toHaveAttribute("href", "https://www.instagram.com/iagenticsacademy");
  await expect(page.getByText("23 de novembro a 5 de dezembro").first()).toBeVisible();
  await expect(page.getByText("24 de dezembro").first()).toBeVisible();
  await expect(page.getByText(/vídeo de entrada|60 segundos/i)).toHaveCount(0);
});

test.skip("inscrição: só o e-mail, o E-Proc e o aceite, e confirma na tela", async ({ page }) => {
  await page.goto("/bolsas#inscricao");
  for (const antigo of ["Nome completo", "WhatsApp, com DDD (opcional)", "Perfil no Instagram"]) {
    await expect(page.getByLabel(antigo, { exact: true })).toHaveCount(0);
  }
  for (const op of ["Nimbi", "Mercado Eletrônico", "SAP Ariba", "Coupa", "Outro", "Gerencia no Excel ou por e-mail"]) {
    await expect(page.getByRole("radio", { name: op })).toBeVisible();
  }
  await preencher(page, `bolsa-${Date.now()}@exemplo-teste.com`);
  await page.getByRole("button", { name: "Quero minha bolsa" }).click();
  // O banco do e2e acumula inscrições: dependendo de quantas já há, a tela diz uma das duas.
  await expect(page.getByRole("status")).toContainText(/A bolsa é sua|As 50 primeiras vagas já foram preenchidas/);
});

test.skip("em Outro, o navegador pede o nome do E-Proc", async ({ page }) => {
  await page.goto("/bolsas#inscricao");
  await page.getByLabel("Seu e-mail").fill(`outro-${Date.now()}@exemplo-teste.com`);
  await page.getByRole("radio", { name: "Outro" }).check();
  await page.getByRole("checkbox", { name: /li e aceito o/ }).check();
  await page.getByRole("button", { name: "Quero minha bolsa" }).click();
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByLabel("Qual?").fill("Paradigma");
  await page.getByRole("button", { name: "Quero minha bolsa" }).click();
  await expect(page.getByRole("status")).toBeVisible();
});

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

/* Medição dentro da /bolsas (2026-11-23). O sendBeacon manda Blob, que o
   Playwright não expõe: o teste troca o sendBeacon por um gravador. */
test.skip("a página mede o começo do formulário e o campo em que o navegador barrou o envio", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { eventos: string[] }).eventos = [];
    navigator.sendBeacon = (_url, dados) => {
      // O contador de visitas usa o mesmo sendBeacon, sem `evento`: fica de fora.
      void (dados as Blob).text().then((t) => {
        const e = JSON.parse(t).evento;
        if (typeof e === "string") (window as unknown as { eventos: string[] }).eventos.push(e);
      });
      return true;
    };
  });
  await page.goto("/bolsas");
  await page.getByLabel("Seu e-mail").fill("ana@exemplo-teste.com");
  await page.getByRole("button", { name: "Quero minha bolsa" }).click();
  const eventos = () => page.evaluate(() => (window as unknown as { eventos: string[] }).eventos);
  await expect.poll(async () => (await eventos()).includes("bolsas_formulario_inicio")).toBe(true);
  await expect.poll(async () => (await eventos()).filter((e) => e.startsWith("bolsas_bloqueio_")).length).toBe(1);
  // Barrado no navegador, nada foi ao servidor.
  expect(await eventos()).not.toContain("bolsas_formulario_envio");
});

test("a /bolsas foi desativada e leva à /cursos (307, temporário)", async ({ request }) => {
  const r = await request.get("/bolsas", { maxRedirects: 0 });
  expect(r.status()).toBe(307);
  expect(r.headers()["location"]).toMatch(/\/cursos$/);
});

test("o regulamento abre", async ({ page }) => {
  await page.goto("/bolsas/regulamento");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Regulamento do Desafio Prova Real");
  await expect(page.getByRole("heading", { name: "4. Ordem de inscrição" })).toBeVisible();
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
