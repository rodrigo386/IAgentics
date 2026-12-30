import { test, expect } from "@playwright/test";

/**
 * A listagem de artigos e uma página de artigo.
 *
 * O que estas asserções protegem, além do óbvio: a ordem editorial (os cinco
 * primeiros artigos foram ao ar no MESMO dia, então sem o desempate por
 * `ordem` a sequência viria do sistema de arquivos) e o 404 de rascunho — o
 * portão que impede um texto em revisão de vazar por URL adivinhada.
 */

test("a listagem abre, está no menu e leva ao artigo", async ({ page }) => {
  await page.goto("/artigos");

  // O link do menu entrou junto com a primeira publicação.
  await expect(page.getByRole("navigation").getByRole("link", { name: "Artigos" }).first()).toBeVisible();

  // Desde 2026-10-09 a listagem agrupa por categoria: um h2 por categoria, na
  // ordem de `artigos.categorias`, e o título de cada artigo é h3.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("IA aplicada a Compras: artigos e guias");
  const categorias = page.locator("main").getByRole("heading", { level: 2 });
  await expect(categorias).toHaveText(["Sourcing e cotação", "Reforma Tributária", "Spend e tail spend", "IA e agentes em Compras", "ROI e business case", "IA nos negócios", "Dados e indicadores", "Gestão e estratégia"]);
  const titulos = page.getByRole("heading", { level: 3 });
  await expect(titulos.first()).toContainText("Como escolher uma plataforma de compras");

  const primeiro = page.getByRole("link", { name: /ROI de IA em Compras/ });
  await primeiro.click();
  await expect(page).toHaveURL(/\/artigos\/roi-de-ia-em-compras-o-que-responder-ao-cfo$/);
});

test("o artigo traz título, autoria, corpo e volta para a listagem", async ({ page }) => {
  await page.goto("/artigos/roi-de-ia-em-compras-o-que-responder-ao-cfo");

  await expect(
    page.getByRole("heading", { name: /ROI de IA em Compras/, level: 1 }),
  ).toBeVisible();

  // Trilho de metadados: autoria e data por extenso, sem voltar um dia no fuso.
  await expect(page.locator("main dd").getByText("Rodrigo Costa", { exact: true })).toBeVisible();
  await expect(page.getByText("20 de agosto de 2026")).toBeVisible();

  // Corpo renderizado a partir do markdown: citação e tabela existem de fato.
  await expect(page.locator(".artigo-corpo blockquote").first()).toBeVisible();
  await expect(page.locator(".artigo-corpo .artigo-tabela table")).toBeVisible();

  // Tabela larga NUNCA empurra a página no horizontal (DESIGN.md §9).
  await page.setViewportSize({ width: 390, height: 844 });
  const estouraNaHorizontal = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(estouraNaHorizontal).toBe(false);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("link", { name: "Todos os artigos" }).click();
  await expect(page).toHaveURL(/\/artigos$/);
});

test("slug inexistente dá 404", async ({ page }) => {
  const resposta = await page.goto("/artigos/artigo-que-nunca-existiu");
  expect(resposta?.status()).toBe(404);
});

test("o artigo declara canonical próprio e og:type de artigo", async ({ page }) => {
  await page.goto("/artigos/tail-spend-guia-em-portugues");

  // A armadilha de metadata herdada do layout: sem declaração própria, toda
  // rota anuncia a home como seu endereço.
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(canonical).toBe("https://iagentics.com.br/artigos/tail-spend-guia-em-portugues");

  const ogUrl = await page.locator('meta[property="og:url"]').getAttribute("content");
  expect(ogUrl).toBe("https://iagentics.com.br/artigos/tail-spend-guia-em-portugues");

  // `article`, não `website`: é o que faz o LinkedIn montar cartão de
  // publicação em vez de cartão de site.
  const ogType = await page.locator('meta[property="og:type"]').getAttribute("content");
  expect(ogType).toBe("article");

  // JSON-LD de Article com a casa do texto declarada — o nosso lado da
  // conversa sobre qual versão é a original, já que o LinkedIn não suporta
  // canonical na republicação.
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  const dados = JSON.parse(jsonLd ?? "{}");
  expect(dados["@type"]).toBe("Article");
  expect(dados.mainEntityOfPage["@id"]).toBe(
    "https://iagentics.com.br/artigos/tail-spend-guia-em-portugues",
  );
});

/* A primeira explicação animada (2026-10-07): o marcador vira o componente, e
   os cinco passos são texto de verdade na página. */
test("o artigo do mapa de cotação traz a explicação animada com os passos em texto", async ({ page }) => {
  await page.goto("/artigos/o-que-e-mapa-de-cotacao");
  const explicador = page.locator("figure.explicador");
  await expect(explicador).toHaveCount(1);
  await expect(explicador).toContainText("Mapa de cotação em 30 segundos");
  await expect(explicador.locator("ol li")).toHaveCount(5);
  // O corpo vem partido no marcador (antes e depois da animação), e o
  // marcador em si não vira texto em nenhuma das partes.
  // Três partes: antes da animação, entre ela e a FAQ, e depois da FAQ (o artigo ganhou FAQ em 2026-10-09).
  await expect(page.locator(".artigo-corpo")).toHaveCount(3);
  for (const parte of await page.locator(".artigo-corpo").all()) await expect(parte).not.toContainText("explicador:");
});

/* A listagem é página de conteúdo (Prompt 2 de SEO, 2026-10-09). */
test("a listagem tem título completo, introdução e JSON-LD de coleção", async ({ page }) => {
  await page.goto("/artigos");
  await expect(page).toHaveTitle("Artigos sobre IA em Compras e Gestão de Gastos | IAgentics");
  const descricao = await page.locator('meta[name="description"]').getAttribute("content");
  expect(descricao!.length).toBeLessThanOrEqual(155);
  await expect(page.locator("main header p").nth(1)).toContainText("Compras e Procurement");
  const jsonld = await page.locator('script[type="application/ld+json"]').allTextContents();
  const colecao = jsonld.map((j) => JSON.parse(j)).find((j) => j["@type"] === "CollectionPage");
  expect(colecao.mainEntity["@type"]).toBe("ItemList");
  expect(colecao.mainEntity.itemListElement.length).toBeGreaterThanOrEqual(7);
});

/* Dados estruturados do artigo (Prompt 3 de SEO, 2026-10-09). */
test("o artigo traz Article com autor e dateModified, e a trilha de navegação", async ({ page }) => {
  await page.goto("/artigos/tail-spend-guia-em-portugues");
  const blocos = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j));
  const artigo = blocos.find((b) => b["@type"] === "Article");
  expect(artigo.author).toEqual({ "@type": "Person", name: "Rodrigo Costa" });
  expect(artigo.dateModified >= artigo.datePublished).toBe(true);
  // Imagem própria do artigo (2026-12-30), a mesma no cartão de compartilhamento e no JSON-LD.
  expect(artigo.image).toMatch(/\/og\/artigo-tail-spend-guia-em-portugues\.jpg\?v=/);
  expect(await page.locator('meta[property="og:image"]').getAttribute("content")).toBe(artigo.image);
  const trilha = blocos.find((b) => b["@type"] === "BreadcrumbList");
  expect(trilha.itemListElement.map((i: { name: string }) => i.name)).toEqual(["Início", "Artigos", "Tail spend: o guia em português"]);
});

/* CTR do tail spend (Prompt 4 de SEO, 2026-10-09): título de busca próprio, FAQ
   visível e FAQPage do mesmo objeto, e nenhum [VALIDAR] no ar. */
test("o artigo de tail spend tem título de busca, FAQ e nenhum placeholder", async ({ page }) => {
  await page.goto("/artigos/tail-spend-guia-em-portugues");
  await expect(page).toHaveTitle("Tail spend: benchmarks com fonte e como reduzir | IAgentics");
  await expect(page.getByRole("heading", { name: "Perguntas frequentes" })).toBeVisible();
  const faq = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j)).find((b) => b["@type"] === "FAQPage");
  expect(faq.mainEntity).toHaveLength(4);
  for (const q of faq.mainEntity) await expect(page.getByRole("heading", { name: q.name })).toBeVisible();
  await expect(page.locator("main")).not.toContainText("[VALIDAR]");
});
