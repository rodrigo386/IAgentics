import { expect, test } from "@playwright/test";

/** Imagens de compartilhamento e dados estruturados novos (2026-12-30, itens 21 e 22 da análise do Jesse). */
const local = (url: string) => new URL(url).pathname + new URL(url).search;

test("cada página do sitemap declara uma imagem que existe, leve e no tamanho certo", async ({ request, page }) => {
  test.setTimeout(90_000);
  const mapa = await (await request.get("/sitemap.xml")).text();
  const rotas = [...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(rotas.length).toBeGreaterThan(50);
  const imagens = await Promise.all(rotas.map(async (rota) => {
    const html = await (await request.get(rota)).text();
    const url = html.match(/property="og:image" content="([^"]+)"/)?.[1]?.replace(/&amp;/g, "&");
    expect(url, rota).toBeTruthy();
    return { rota, url: url! };
  }));
  // A imagem do site fica só na home e na privacidade, nos dois idiomas.
  expect(imagens.filter((i) => i.url.includes("/opengraph-image")).map((i) => i.rota).sort()).toEqual(["/", "/en", "/en/privacy", "/privacidade"]);
  const proprias = imagens.filter((i) => i.url.includes("/og/"));
  expect(new Set(proprias.map((i) => i.url)).size).toBe(proprias.length);
  await Promise.all(proprias.map(async ({ rota, url }) => {
    const r = await request.get(local(url));
    expect(r.status(), rota).toBe(200);
    expect(r.headers()["content-type"], rota).toContain("image/jpeg");
    expect((await r.body()).length, rota).toBeLessThan(300_000);
  }));
  expect((await request.get("/og/nao-existe.jpg")).status()).toBe(404);
  await page.goto("/artigos");
  const medida = await page.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, local(proprias[0].url));
  expect(medida).toEqual([1200, 630]);
});

for (const [rota, trilha, idioma] of [
  ["/nexo/demo", ["Início", "Nexo Demo"], "pt-BR"],
  ["/en/nexo/demo", ["Home", "Nexo Demo"], "en"],
  ["/diagnose-compras", ["Início", "Todas as ferramentas", "Diagnose de Compras"], "pt-BR"],
] as const) {
  test(`${rota} se declara como aplicativo gratuito, com a trilha`, async ({ page }) => {
    await page.goto(rota);
    const blocos = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j));
    const app = blocos.find((b) => b["@type"] === "WebApplication");
    expect(app).toMatchObject({ url: `https://iagentics.com.br${rota}`, inLanguage: idioma, isAccessibleForFree: true });
    expect(app.description).toBe(await page.locator('meta[name="description"]').getAttribute("content"));
    expect(blocos.find((b) => b["@type"] === "BreadcrumbList").itemListElement.map((i: { name: string }) => i.name)).toEqual(trilha);
  });
}
