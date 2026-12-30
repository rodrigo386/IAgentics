import { expect, test, type Page } from "@playwright/test";
import { ROTAS_SITEMAP } from "@/lib/seo";

/* Os cabeçalhos de proteção (2026-12-30, next.config.mjs). A política de
   conteúdo recusa em silêncio o que não está na lista: estes testes é que
   acusam quando uma página passa a precisar de algo novo. */
const ROTAS = [...ROTAS_SITEMAP, "/en", "/en/academy", "/en/nexo/demo", "/en/privacy", "/artigos", "/artigos/estatisticas-compras", "/preview/buscador-de-fornecedores", "/preview/comprar-tem-nexo", "/pagina-que-nao-existe"];

/** Guarda o que o navegador recusou por causa da política. */
async function ouvirRecusas(page: Page) {
  const recusas: string[] = [];
  await page.exposeFunction("anotarRecusa", (r: string) => recusas.push(r));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      (window as unknown as { anotarRecusa: (r: string) => void }).anotarRecusa(`${location.pathname}: ${e.violatedDirective} ${e.blockedURI}`);
    });
  });
  return recusas;
}

test("as respostas levam os cabeçalhos de proteção, inclusive erro, API e /admin", async ({ request }) => {
  for (const rota of ["/", "/cursos", "/en", "/llms.txt", "/pagina-que-nao-existe", "/admin", "/api/estatisticas"]) {
    const h = (await request.get(rota, { maxRedirects: 0 })).headers();
    expect(h["content-security-policy"], rota).toContain("default-src 'self'");
    expect(h["content-security-policy"], rota).toContain("frame-ancestors 'self'");
    expect(h["content-security-policy"], rota).not.toContain("unsafe-eval");
    expect(h["strict-transport-security"], rota).toContain("max-age=");
    expect(h["x-content-type-options"], rota).toBe("nosniff");
    expect(h["x-frame-options"], rota).toBe("SAMEORIGIN");
    expect(h["referrer-policy"], rota).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"], rota).toContain("camera=()");
    expect(h["x-powered-by"], rota).toBeUndefined();
  }
});

for (const [i, grupo] of [ROTAS.slice(0, 11), ROTAS.slice(11)].entries()) {
  test(`nenhuma página pública carrega algo fora da lista (parte ${i + 1})`, async ({ page }) => {
    const recusas = await ouvirRecusas(page);
    for (const rota of grupo) {
      await page.goto(rota);
      /* Rola a página inteira: imagem, vídeo e animação só carregam à vista. */
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
          scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
      });
    }
    expect(recusas).toEqual([]);
  });
}

test("com o aceite dos cookies, o Analytics e a Metricool passam pela lista", async ({ page }) => {
  const recusas = await ouvirRecusas(page);
  const pedidos: string[] = [];
  /* Respondidos aqui mesmo: o teste não entra na contagem de ninguém. */
  await page.route(/googletagmanager\.com|google-analytics\.com|metricool\.com/, (r) => {
    pedidos.push(new URL(r.request().url()).hostname);
    return r.fulfill({ status: 204, body: "" });
  });
  await page.addInitScript(() => localStorage.setItem("iagentics:cookies", "aceitou"));
  await page.goto("/");
  await page.evaluate(() => fetch("https://region1.google-analytics.com/g/collect", { method: "POST", mode: "no-cors" }));
  await expect.poll(() => [...new Set(pedidos)].sort()).toEqual(["region1.google-analytics.com", "tracker.metricool.com", "www.googletagmanager.com"]);
  expect(recusas).toEqual([]);
});

test("o que não está na lista é recusado", async ({ page }) => {
  const recusas = await ouvirRecusas(page);
  await page.goto("/");
  await page.evaluate(() => fetch("https://fora-da-lista.test/").catch(() => {}));
  await expect.poll(() => recusas).toEqual(["/: connect-src https://fora-da-lista.test/"]);
});

test("outro site não consegue pôr o nosso numa moldura", async ({ page }) => {
  const FORA = "http://127.0.0.1:3999/";
  await page.route(FORA, (r) => r.fulfill({ contentType: "text/html", body: '<iframe src="http://localhost:3000/privacidade"></iframe>' }));
  const titulo = page.frameLocator("iframe").getByRole("heading", { level: 1 });
  await page.goto(FORA, { waitUntil: "load" });
  await expect(titulo).toHaveCount(0);
  /* A contraprova: sem os cabeçalhos, a mesma moldura abriria. */
  await page.route("http://localhost:3000/privacidade", async (r) => {
    const resposta = await r.fetch();
    const { "content-security-policy": _csp, "x-frame-options": _xfo, ...headers } = resposta.headers();
    await r.fulfill({ response: resposta, headers });
  });
  await page.goto(FORA, { waitUntil: "load" });
  await expect(titulo).toHaveCount(1);
});
