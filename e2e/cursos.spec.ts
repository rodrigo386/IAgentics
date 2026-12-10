import { test, expect } from "@playwright/test";

/* /cursos deixou de ser a landing da plataforma própria em 2026-08-28: virou o
   aviso de "em breve" da parceria com o Pecege. A URL foi preservada porque
   tinha acabado de ser indexada — este spec existe para garantir que ela
   continua respondendo e que nada do funil antigo sobreviveu por engano. */

test("/planos continua redirecionando permanente para /cursos", async ({ page }) => {
  await page.goto("/planos");
  await expect(page).toHaveURL("/cursos");
});

test("/cursos abre com as três marcas e a assinatura, sem resto da plataforma antiga", async ({ page }) => {
  await page.goto("/cursos");

  /* Desde 2026-10-14 a página vende a assinatura da Solution (o "em breve"
     saiu); o preço e o formulário são cobertos por e2e/assinatura.spec.ts. */
  await expect(page.getByRole("heading", { level: 1, name: /IA aplicada aos negócios/ })).toBeVisible();
  /* Ancorado no <main>: o lockup da IAgentics aparece também no Nav e no
     rodapé, então contar ocorrências na página inteira seria frágil — quebraria
     a cada mudança de layout sem que a hero tivesse problema nenhum. O que
     importa aqui é que as TRÊS marcas dividem o hero.

     IAgentics e Solution são inline (role=img + aria-label), não <img alt>:
     seus arquivos têm o texto em branco e sumiriam no tema claro. O do Pecege
     é colorido, continua <Image>, e por isso é buscado por alt. */
  const hero = page.locator("main");
  /* `exact` é obrigatório: sem ele o match é por substring, e qualquer
     imagem cujo nome contenha "IAgentics" casaria (a estante de capas que
     ficava aqui até 2026-10-14 casava). */
  await expect(hero.getByRole("img", { name: "IAgentics", exact: true })).toHaveCount(1);
  await expect(hero.getByAltText("Pecege")).toBeVisible();
  await expect(hero.getByRole("img", { name: "Solution", exact: true })).toBeVisible();

  /* O funil da plataforma própria (desligada em 2026-08-28) não volta: preço
     antigo, login de aluno e links para /app. */
  await expect(page.getByText("R$ 39,90")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Assinar agora" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Já sou aluno" })).toHaveCount(0);
  await expect(page.locator('a[href^="/app"]')).toHaveCount(0);
});

test("as rotas da plataforma desligada não respondem mais", async ({ page }) => {
  /* /admin saiu desta lista em 2026-08-31: voltou como painel de visitas e
     lista de espera, e responde 401 atrás do Basic Auth — quem cobre isso é
     e2e/admin.spec.ts. As demais continuam mortas. */
  for (const rota of ["/app", "/app/entrar", "/certificados/QUALQUER"]) {
    const resposta = await page.goto(rota);
    expect(resposta?.status(), `${rota} deveria ser 404`).toBe(404);
  }
});

/* /cursos lista as formações (Prompt 4 de SEO, 2026-10-09): só o que está
   preenchido aparece, e Course no JSON-LD só para formação com descrição.
   Desde 2026-10-14 nenhuma tem descrição na página (pedido do Rodrigo), então
   não há Course nenhum. */
test("a /cursos lista as formações e só anuncia curso que descreve", async ({ page }) => {
  await page.goto("/cursos");
  const sec = page.getByRole("region", { name: "As formações IAgentics" });
  await expect(sec.getByRole("heading", { level: 3 })).toHaveText(["Fundamentos de IA para Negócios"]);
  await expect(sec).not.toContainText("Carga horária");
  await expect(sec).not.toContainText("Base sólida");
  const blocos = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((j) => JSON.parse(j));
  expect(blocos.some((b) => b["@type"] === "ItemList")).toBe(false);
});

/* O filme da hero (2026-10-14, conceito 4 aprovado pelo Rodrigo) no lugar da
   estante de capas; a prévia dos quatro conceitos saiu com a aprovação. */
test("a hero da /cursos traz o filme aprovado, com pausa, e a prévia saiu", async ({ page }) => {
  await page.goto("/cursos");
  const video = page.locator("video");
  await expect(video).toHaveAttribute("src", "/cursos-hero/misto-v8.mp4");
  await expect(video).toHaveAttribute("poster", "/cursos-hero/misto-v8.jpg");
  await expect(video).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("button", { name: /o filme$/ })).toBeVisible();
  expect((await page.request.get("/cursos-hero/misto-v8.mp4")).status()).toBe(200);
  expect((await page.request.get("/preview/cursos")).status()).toBe(404);
});

/* Item 5 da análise de performance (2026-10-29): a garantia de 7 dias está
   escrita onde a pessoa decide. */
test("a /cursos mostra a garantia de 7 dias no topo, no preço, no botão e no FAQ", async ({ page }) => {
  await page.goto("/cursos");
  await expect(page.locator("main")).toContainText("Garantia de 7 dias e cancelamento quando quiser.");
  await expect(page.locator("#assinar").getByText("Garantia de 7 dias: se desistir nesse prazo, devolvemos 100% do valor.")).toHaveCount(2);
  await expect(page.getByText("E se eu não gostar?")).toBeVisible();
});

/* Item 2: o site leva para a /cursos pela /academy, pela home e pelos artigos. */
test("academy, home e artigos levam para a assinatura", async ({ page }) => {
  await page.goto("/academy");
  await expect(page.getByRole("link", { name: "Conhecer as trilhas" }).first()).toHaveAttribute("href", "/cursos");
  await expect(page.getByRole("link", { name: "Ver as trilhas e assinar" })).toHaveAttribute("href", "/cursos");
  await expect(page.getByText(/Em construção com o Pecege/)).toHaveCount(0);

  await page.goto("/");
  await expect(page.locator("#solucoes").getByRole("link", { name: /Assinar por R\$\s49,90 por mês/ })).toHaveAttribute("href", "/cursos");

  await page.goto("/artigos");
  const artigo = await page.locator('main a[href^="/artigos/"]').first().getAttribute("href");
  await page.goto(artigo!);
  await expect(page.getByRole("heading", { name: "Leve isso para o seu dia a dia" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Conhecer as trilhas" })).toHaveAttribute("href", "/cursos");
  // Divulgação do pacote de e-books no fim de todo artigo (2026-12-09).
  await expect(page.getByRole("heading", { name: "Pacote com 3 e-books de IA em Compras" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Conhecer o pacote" })).toHaveAttribute("href", "https://rgoalves.hotmart.host/pacote-3-ebooks-ia-compras");
});

/* Item 1: os eventos da página chegam ao banco, só os da lista fechada. */
test("a rota de eventos aceita só a lista fechada e sempre responde 204", async ({ request }) => {
  expect((await request.post("/api/eventos", { data: { evento: "cta_topo" } })).status()).toBe(204);
  expect((await request.post("/api/eventos", { data: { evento: "inventado" } })).status()).toBe(204);
  expect((await request.post("/api/eventos", { data: "lixo" })).status()).toBe(204);
});

test("o depoimento da Denise aparece na /cursos e na /bolsas", async ({ page }) => {
  for (const rota of ["/cursos", "/bolsas"]) {
    await page.goto(rota);
    const depoimento = page.getByRole("region", { name: /Denise Garcia, Compradora no Grupo Santa Helena/ });
    await expect(depoimento.locator("blockquote")).toContainText("Inteligência Artificial na Prática");
    await expect(depoimento.locator("figcaption")).toContainText("Grupo Santa Helena");
    await expect(depoimento.getByRole("img", { name: "Denise Garcia" })).toBeVisible();
    await expect(depoimento.locator("figcaption")).toContainText("Fundamentos de IA para Negócios");
  }
});
