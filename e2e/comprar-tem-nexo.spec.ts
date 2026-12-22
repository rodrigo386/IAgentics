import { test, expect, type Page } from "@playwright/test";

/* Prévia "Comprar tem Nexo" (2026-12-22). Trava o que a página promete:
   fechar a planilha e o e-mail leva para dentro do Nexo, e a compra que a
   pessoa pede atravessa as cinco etapas até a ordem, só com a assinatura dela.
   As classes são de CSS Modules (mudam a cada build): os seletores usam papel,
   id e atributo. */

const ROTA = "/preview/comprar-tem-nexo";
const aberto = (page: Page) => page.evaluate(() => Number(document.querySelector<HTMLElement>("main section > div")!.style.getPropertyValue("--p")));
const etapa = (page: Page, id: string) => page.locator(`#${id}`);

test("é prévia: noindex, sem canonical, fora do sitemap e sem link no site", async ({ page, request }) => {
  await page.goto(ROTA);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await request.get(new URL(og!).pathname)).headers()["content-type"]).toContain("image/png");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/preview/");
  for (const rota of ["/", "/nexo/compras"]) {
    await page.goto(rota);
    await expect(page.locator(`a[href*="comprar-tem-nexo"]`)).toHaveCount(0);
  }
});

test("fechar a planilha e o e-mail leva para dentro do Nexo, e voltar abre tudo de novo", async ({ page }) => {
  await page.goto(ROTA);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Comprar por planilha e por e-mail não tem nexo.");
  expect(await aberto(page)).toBe(0);

  /* O × da janela da planilha fecha só a planilha. */
  await page.locator("h1 i").first().click();
  await expect.poll(() => aberto(page)).toBeCloseTo(0.36, 2);

  /* O botão fecha o resto, e o cursor cai no campo do pedido. */
  await page.getByRole("link", { name: "Fechar a planilha e o e-mail" }).click();
  await expect.poll(() => aberto(page)).toBe(1);
  await expect(page.getByLabel("Do que você precisa?")).toBeFocused();

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => aberto(page)).toBe(0);
});

test("a frase de fora pousa em cima da de dentro, e a abertura fica presa nas telas comuns", async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1366, 625], [1280, 720], [768, 1024], [390, 664]]) {
    await page.setViewportSize({ width, height });
    await page.goto(ROTA);
    await page.evaluate(async () => {
      await document.fonts.ready;
      const secao = document.querySelector<HTMLElement>("main section")!;
      scrollTo(0, secao.offsetHeight - (secao.firstElementChild as HTMLElement).offsetHeight);
    });
    await expect.poll(() => aberto(page), `presa a ${width}x${height}`).toBe(1);
    const distancia = await page.evaluate(() => Math.max(...["comprar", "tem"].map((nome) => {
      const [fora, dentro] = [...document.querySelectorAll(`[data-peca="${nome}"]`)].map((e) => e.getBoundingClientRect());
      return Math.max(Math.abs(fora.left - dentro.left), Math.abs(fora.top - dentro.top), Math.abs(fora.width - dentro.width));
    })));
    expect(distancia, `${width}x${height}`).toBeLessThan(1.5);
  }
});

test("o pedido recusado diz o que faltou; o aceito vai do pedido à ordem de compra", async ({ page }) => {
  await page.goto(ROTA);
  const campo = page.getByLabel("Do que você precisa?");
  const pedir = page.getByRole("button", { name: "Pedir" });
  await campo.focus();
  await campo.fill("cimento para a obra");
  await pedir.click();
  await expect(page.locator("#pedido-aviso")).toHaveText("A MIA não reconheceu o item. Tente um dos exemplos abaixo.");
  await campo.fill("cadeiras para a sala nova");
  await campo.press("Enter");
  await expect(page.locator("#pedido-aviso")).toHaveText("Faltou a quantidade. Escreva quantos, junto do item.");
  await expect(etapa(page, "triar")).toContainText("40 notebooks"); // a compra anterior continua

  await campo.fill("20 cadeiras para a sala nova, até sexta");
  await campo.press("Enter");
  await expect(etapa(page, "triar")).toBeInViewport({ ratio: 0.5 });
  await expect(etapa(page, "triar").locator("dl")).toContainText("Cadeira ergonômica com apoio lombar");
  await expect(etapa(page, "triar").locator("dl")).toContainText("sala nova");
  await expect(etapa(page, "triar").locator("dl")).toContainText("sexta");

  /* Comparar: sem escolha, vale o menor preço; a pessoa escolhe outra. */
  const comparar = etapa(page, "comparar");
  await comparar.scrollIntoViewIfNeeded();
  const sugerida = comparar.getByRole("button", { name: /^Escolher / }).and(comparar.locator('[aria-pressed="true"]'));
  await expect(sugerida).toHaveText("Sugerida");
  await comparar.getByRole("button", { name: "Entrega", exact: true }).click();
  await expect(comparar.getByRole("button", { name: "Entrega", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(comparar.getByRole("status")).toHaveText(/^Entrega: .+ na frente\.$/);
  const outra = comparar.getByRole("button", { name: /^Escolher / }).and(comparar.locator('[aria-pressed="false"]')).first();
  const nome = (await outra.getAttribute("aria-label"))!.replace("Escolher ", "");
  /* A caneta só circula o que a pessoa escolheu, nunca a sugestão da IA. */
  await expect(comparar.locator("li svg")).toHaveCount(0);
  await outra.click();
  await expect(comparar.getByRole("button", { name: `Escolher ${nome}` })).toHaveText("Sua escolha");
  await expect(comparar.locator("li", { hasText: "Sua escolha" }).locator("svg")).toHaveCount(1);
  await expect(comparar.locator("li svg")).toHaveCount(1);

  /* Aprovar: sem nome não assina, e sem assinatura não há ordem. */
  const aprovar = etapa(page, "aprovar");
  const comprar = etapa(page, "comprar");
  await expect(aprovar).toContainText(`na ${nome}.`);
  await expect(comprar).toContainText("Falta a sua assinatura.");
  await expect(comprar).not.toContainText("OC-0142");
  await expect(page.getByRole("heading", { name: "Uma compra inteira, sem abrir planilha nem e-mail." })).toBeAttached();
  await aprovar.getByRole("button", { name: "Aprovar" }).click();
  await expect(aprovar.getByRole("status")).toHaveText("Escreva o seu nome para assinar.");
  await aprovar.getByLabel("Assine com o seu nome").fill("Ana Prado");
  await aprovar.getByLabel("Assine com o seu nome").press("Enter");
  await expect(aprovar.getByRole("status")).toContainText(/Aprovado às \d{2}:\d{2}\./);
  await expect(comprar).toContainText("OC-0142");
  await expect(comprar.locator("dl")).toContainText("Ana Prado");
  await expect(page.getByRole("heading", { name: "Você comprou 20 cadeiras sem abrir planilha nem e-mail." })).toBeAttached();
  await expect(etapa(page, "conversar").getByLabel("Nome")).toHaveValue("Ana Prado");

  /* Trocar de proposta depois de assinar desfaz a assinatura. */
  await comparar.getByRole("button", { name: /^Escolher / }).and(comparar.locator('[aria-pressed="false"]')).first().click();
  await expect(comprar).toContainText("Falta a sua assinatura.");
});

test("a foto dos sócios carrega, e cada nome fica com a pessoa certa", async ({ page }) => {
  /* A ordem é a da foto (legenda dos decks comerciais). Trocou uma, confira a outra. */
  const nomes = ["Rodrigo Costa", "Ronaldo Bueno", "Jesse Guimarães"];
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(ROTA);
  const foto = page.getByRole("img", { name: /Da esquerda para a direita: Rodrigo Costa, Ronaldo Bueno e Jesse Guimarães\.$/ });
  await foto.scrollIntoViewIfNeeded();
  await expect.poll(() => foto.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  for (const [width, height] of [[1440, 900], [768, 1024]]) {
    await page.setViewportSize({ width, height });
    const f = (await foto.boundingBox())!;
    for (const [i, nome] of nomes.entries()) {
      const n = (await page.getByRole("heading", { level: 3, name: nome }).boundingBox())!;
      expect(n.y, `${nome} abaixo da foto a ${width}px`).toBeGreaterThan(f.y + f.height);
      expect(Math.floor(((n.x + 1 - f.x) / f.width) * 3), `coluna de ${nome} a ${width}px`).toBe(i);
    }
  }
  /* No celular a lista empilha: o primeiro nome aparece embaixo de cada rosto. */
  await page.setViewportSize({ width: 390, height: 664 });
  const xs = await Promise.all(nomes.map(async (n) => (await page.getByText(n.split(" ")[0], { exact: true }).boundingBox())!.x));
  expect(xs).toEqual([...xs].sort((a, b) => a - b));
});

test("salvar cria mais uma versão; não salvar limpa a mesa e leva à conversa", async ({ page }) => {
  await page.goto(ROTA);
  const janela = page.getByRole("group", { name: /Deseja salvar as alterações/ });
  await janela.scrollIntoViewIfNeeded();
  await janela.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(janela).toContainText("Agora são 2 versões. Qual delas vale?");
  for (let i = 0; i < 4; i++) await janela.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(janela.getByRole("button", { name: "Salvar", exact: true })).toHaveCount(0);
  await expect(janela.getByRole("button", { name: "Não salvar" })).toBeFocused();
  await janela.getByRole("button", { name: "Não salvar" }).click();
  await expect(page.getByRole("heading", { name: "Mesa limpa." })).toBeVisible();
  await expect(etapa(page, "conversar")).toBeInViewport({ ratio: 0.5 });
});

test("o contato confere os campos e envia para a rota do site", async ({ page }) => {
  let corpo: unknown = null;
  let resposta = 500;
  await page.route("**/api/contato", (r) => { corpo = r.request().postDataJSON(); return r.fulfill({ status: resposta, json: {} }); });
  await page.goto(ROTA);
  const f = etapa(page, "conversar");
  const enviar = f.getByRole("button", { name: "Vamos conversar" });
  await enviar.click();
  await expect(f.getByRole("alert")).toHaveText(["Informe seu nome.", "Informe um e-mail válido.", "Conte em uma frase onde o time perde tempo hoje."]);
  await expect(f.getByLabel("Nome")).toBeFocused();
  expect(corpo).toBeNull();

  await f.getByLabel("Nome").fill("Ana Prado");
  await f.getByLabel("E-mail corporativo").fill("ana@exemplo.com.br");
  await f.getByLabel("Onde o time perde mais tempo").fill("Cotação por e-mail.");
  await enviar.click();
  await expect(f.getByRole("alert")).toContainText("Não foi possível enviar agora.");
  await expect(f.getByLabel("Nome")).toHaveValue("Ana Prado"); // falhou: nada se perde
  resposta = 200;
  await enviar.click();
  await expect(f.getByRole("status")).toHaveText("Mensagem recebida. Retornamos em até um dia útil.");
  expect(corpo).toEqual({ name: "Ana Prado", email: "ana@exemplo.com.br", message: "Cotação por e-mail." });
});

test("cabe em qualquer tela, sem erro, e os links levam a páginas que existem", async ({ page, request }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  for (const [width, height] of [[360, 740], [768, 1024], [1024, 768], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto(ROTA);
    for (const id of ["triar", "comparar", "comprar", "dentro", "conversar"]) {
      await etapa(page, id).evaluate((e) => e.scrollIntoView());
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${id} a ${width}px`).toBe(width);
    }
  }
  expect(erros).toEqual([]);
  const internos = await page.locator('a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  expect(internos).toContain("/nexo/demo");
  for (const href of internos) expect((await request.get(href)).status(), href).toBe(200);
});

test.describe("sem animação", () => {
  const inteira = async (page: Page) => {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Comprar por planilha e por e-mail não tem nexo.");
    /* As duas camadas da abertura ficam uma embaixo da outra. */
    const fora = (await page.getByRole("link", { name: "Testar o Nexo Demo" }).first().boundingBox())!;
    const dentro = (await page.locator("#pedir").boundingBox())!;
    expect(dentro.y).toBeGreaterThanOrEqual(fora.y + fora.height);
    /* Nada espera a rolagem para aparecer. */
    for (const texto of ["TI e Equipamentos", "R$ 7.452", "70%", "gastos_por_categoria_2026.xlsx"]) {
      const alvo = page.locator("main").getByText(texto, { exact: true }).first();
      expect(await alvo.evaluate((e) => { const c = getComputedStyle(e); return c.clipPath === "none" || !/100%/.test(c.clipPath); }), texto).toBe(true);
      expect((await alvo.boundingBox())!.width, texto).toBeGreaterThan(20);
    }
  };

  test("com movimento reduzido a página já aparece inteira", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(ROTA);
    await inteira(page);
    await ctx.close();
  });

  test("sem JavaScript a página já aparece inteira", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(ROTA);
    await inteira(page);
    await ctx.close();
  });
});
