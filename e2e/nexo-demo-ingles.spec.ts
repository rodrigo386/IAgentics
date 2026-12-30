import { expect, test, type Page } from "@playwright/test";

/* O Nexo Demo em inglês (2026-12-30): a mesma demonstração, com textos, dados
   e números no idioma da página. O português fica como código no navegador. */
const ROTA = "/en/nexo/demo";
const janela = (page: Page) => page.getByRole("dialog");
const guia = (page: Page) => page.locator("[data-guia]");

async function entrar(page: Page) {
  await page.goto(ROTA);
  await page.getByRole("button", { name: "Start the demo" }).click();
  await expect(page.getByText("Step 1 of 8")).toBeVisible();
}

/** Nada de português na tela, nem nos nomes lidos em voz alta. Nome de empresa, pessoa e cidade fica; o rodapé do site tem o endereço. */
async function semPortugues(page: Page, onde: string) {
  const texto = await page.evaluate(() =>
    [document.body.innerText.split(document.querySelector("footer")?.innerText ?? "\0")[0], ...[...document.querySelectorAll(":not(footer *):is([aria-label],[placeholder],[title],[alt])")].flatMap((e) => ["aria-label", "placeholder", "title", "alt"].map((a) => e.getAttribute(a) ?? ""))].join("\n"),
  );
  const limpo = texto.replace(/Ler esta página em português|São Paulo|Jundiaí|Comércio e Serviços|Vértice Distribuição|Lívia|Otávio|Brandão|Agência Inova|Campinas|Contagem/gi, "");
  const achados = limpo.split("\n").filter((l) => /[ãõçáéíóúâêôà]|\b(de|da|para|uma|dias|hoje|ontem|gestor|fornecedor(es)?|cotad[ao]s?|aprovad[ao]s?|pedido|ordem|valor|prazo|unidade|item de|RC|RCs|OC|OCs|Desfazer|mi)\b/i.test(l));
  expect.soft(achados, onde).toEqual([]);
}

test("a entrada em inglês é página pública, ligada à portuguesa", async ({ page, request }) => {
  await page.goto(ROTA);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://iagentics.com.br/en/nexo/demo");
  await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveAttribute("href", "https://iagentics.com.br/nexo/demo");
  /* Na própria demo, o menu não oferece a demo. */
  await expect(page.locator('header a[href$="/nexo/demo"]')).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Ler esta página em português" })).toHaveAttribute("href", "/nexo/demo");
  await semPortugues(page, "entrada");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://iagentics.com.br/en/nexo/demo</loc>");
});

test("o processo inteiro em inglês, da requisição às ordens de compra, e o cadastro leva o idioma", async ({ page }) => {
  await entrar(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hello! I'm MIA.");
  await semPortugues(page, "início");
  await page.getByPlaceholder(/Ask MIA/).fill("/open 20 chairs");
  await page.getByPlaceholder(/Ask MIA/).press("Enter");
  await expect(page.getByLabel("Item or service 1")).toHaveValue("Ergonomic chair with lumbar support");
  await expect(page.getByLabel("Qty 1")).toHaveValue("20");
  await page.getByRole("button", { name: "Fill in with MIA" }).click();
  await expect(page.getByLabel("Requisition summary")).toContainText("R$85,470.00");
  await semPortugues(page, "requisição preenchida");
  await page.getByRole("button", { name: "Open requisition" }).click();

  const filmeRc = page.getByRole("region", { name: "Department manager approves the requisition" });
  await expect(filmeRc.getByText("PR-0142 is waiting for your approval")).toBeVisible();
  await expect(filmeRc.getByText("PR-0142 became quotation RFQ-0142.")).toBeVisible({ timeout: 20000 });
  await semPortugues(page, "filme da aprovação");
  const j = janela(page);
  await expect(j.getByRole("heading", { name: "RFQ-0142" })).toBeVisible({ timeout: 14000 });
  await j.getByText("Invitation preview").click();
  await j.getByRole("button", { name: "Add all" }).click();
  await semPortugues(page, "convites");
  await j.getByRole("button", { name: "Send 4 invitations" }).click();
  const filme = j.getByRole("region", { name: "Alfa Suprimentos Ltda answers the invitation" });
  await expect(filme.getByText("Invitation to quote RFQ-0142")).toBeVisible();
  await semPortugues(page, "filme do fornecedor");
  await filme.getByRole("button", { name: "Skip the animation" }).click();
  await expect(j.locator("[data-proposta]")).toHaveCount(3);
  await j.getByRole("button", { name: "Reply through the Supplier Portal: Norte Sul Atacado" }).click();
  /* A vírgula é de milhar em inglês. */
  await j.getByLabel(/Unit price of 14-inch laptop/).fill("7,000.00");
  await j.getByLabel(/Unit price of 27-inch LED monitor/).fill("1,150");
  await j.getByLabel("Lead time (days)").fill("9");
  await semPortugues(page, "portal");
  await j.getByRole("button", { name: "Send bid" }).click();
  await expect(j.locator('[data-proposta="nortesul"]')).toContainText("R$81,500.00");
  await j.getByRole("button", { name: "See history: Norte Sul Atacado" }).click();
  await semPortugues(page, "propostas");

  await j.getByRole("button", { name: "Create bid comparison (AI)" }).click();
  await expect(j.locator('[data-celula="notebook:horizonte"]')).toContainText("R$6,782.40");
  await expect(j.locator('[data-celula="monitor:prisma"]')).toHaveText("did not quote");
  const [csv] = await Promise.all([page.waitForEvent("download"), j.getByRole("button", { name: "Export CSV" }).click()]);
  expect(csv.suggestedFilename()).toMatch(/comparison/);
  await j.getByRole("button", { name: "Negotiate by email with all (4)" }).click();
  await semPortugues(page, "mapa");
  await j.getByRole("tab", { name: "Negotiation" }).click();
  await semPortugues(page, "rodada");
  await j.getByRole("tab", { name: "Selection" }).click();
  await j.getByRole("button", { name: "Apply MIA's suggestion" }).click();
  await expect(j.getByText("R$7,847.50 (9.2%)")).toBeVisible();
  await semPortugues(page, "seleção");
  await j.getByRole("button", { name: "Finish (send for approval)" }).click();
  await j.getByRole("button", { name: "Go to My approvals" }).click();
  await expect(page.getByText(/falls in the range from R\$10,000\.01 to R\$100,000\.00, approved by the Procurement manager/)).toBeVisible();
  await semPortugues(page, "alçada");
  await page.getByRole("button", { name: "Approve and create the PO" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("From requisition to purchase order, without leaving Nexo.", { timeout: 30000 });
  await expect(page.getByRole("article", { name: "Purchase order PO-0142-1" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Send a message" })).toHaveAttribute("href", "/en#contato");
  await expect(page.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/en/privacy");
  await semPortugues(page, "fecho");

  await page.getByLabel("Name", { exact: true }).fill("Ana Teste Souza");
  await page.getByLabel("Work email").fill(`demo-en-${Date.now()}@exemplo-teste.com`);
  await page.getByLabel("Company", { exact: true }).fill("Test Company");
  await page.getByLabel(/Mobile number/).fill("+1 415 555 0100");
  await page.getByRole("checkbox", { name: /I understand/ }).check();
  const [pedido] = await Promise.all([page.waitForRequest((r) => r.url().endsWith("/api/nexo-demo") && r.method() === "POST"), page.getByRole("button", { name: "Send my details" }).click()]);
  expect(pedido.postDataJSON()).toMatchObject({ lingua: "en" });
  await expect(page.getByRole("heading", { name: "We received your details" })).toBeVisible();

  /* Quem troca de idioma no meio continua do mesmo ponto. */
  await page.goto("/nexo/demo");
  await expect(page.getByText("Passo 8 de 8")).toBeVisible();
  await expect(page.getByRole("article", { name: "Ordem de compra OC-0142-1" })).toBeVisible();
});

test("a MIA conversa em inglês, e a requisição vaga volta com o motivo e o Undo", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: "I need 10 laptops and 10 monitors" }).click();
  await page.getByRole("button", { name: "High", exact: true }).click();
  await page.getByPlaceholder(/Ask MIA/).fill("by next week");
  await page.getByPlaceholder(/Ask MIA/).press("Enter");
  await page.getByRole("button", { name: "IT-001 · Technology" }).click();
  await expect(page.getByRole("log")).toContainText("R$85,470.00");
  await semPortugues(page, "conversa");
  await page.getByRole("button", { name: "Open a requisition" }).first().click();
  await page.getByLabel("Item or service 1").fill("Supplies for the department");
  await page.getByText("Medium", { exact: true }).click();
  await page.getByLabel("Needed by").fill("2027-03-15");
  await page.getByLabel("Cost center").selectOption({ label: "FAC-030 · Facilities" });
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByLabel("Item or service 1")).toHaveValue("Supplies for the department");
  await page.getByRole("button", { name: "Open requisition" }).click();
  await expect(page.getByRole("heading", { name: "MIA returned the requisition" })).toBeVisible();
  await semPortugues(page, "devolvida");
});

test("as telas da operação estão em inglês e cabem no celular", async ({ page }) => {
  await entrar(page);
  const menu = page.getByRole("navigation", { name: "Nexo" });
  for (const papel of ["As requester", "As approver", "As manager", "As buyer"]) {
    await page.getByRole("button", { name: papel }).click();
    await semPortugues(page, papel);
  }
  for (const tela of ["My requisitions", "My approvals", "Requisitions (PRs)", "Quotations and negotiation", "Suppliers", /^Autonomous Agent/, "Spend Analysis", "Reports Agent", "Overview and dashboards", "Approval limits"]) {
    await menu.getByRole("button", { name: tela }).click();
    await semPortugues(page, String(tela));
  }
  await menu.getByRole("button", { name: "Requisitions (PRs)" }).click();
  await page.getByRole("button", { name: "See review: PR-0139" }).click();
  await semPortugues(page, "análise da devolvida");
  await janela(page).getByRole("button", { name: "Close" }).click();
  await menu.getByRole("button", { name: "Quotations and negotiation" }).click();
  for (const visao of ["Cards", "Kanban"]) {
    await page.getByRole("button", { name: visao }).click();
    await semPortugues(page, visao);
  }
  await page.getByRole("button", { name: "Open RFQ-0128" }).click();
  await semPortugues(page, "cotação de exemplo");
  await janela(page).getByRole("button", { name: "Close" }).click();
  await menu.getByRole("button", { name: "Spend Analysis" }).click();
  await page.getByRole("button", { name: /^Maintenance/ }).click();
  await semPortugues(page, "spend filtrado");
  await menu.getByRole("button", { name: "Reports Agent" }).click();
  await page.locator("main").getByRole("button", { name: /Maintenance/ }).first().click();
  await expect(page.getByRole("heading", { name: /Maintenance/ }).first()).toBeVisible();
  await semPortugues(page, "relatório");

  await page.setViewportSize({ width: 360, height: 740 });
  for (const tela of ["Home · MIA", "Quotations and negotiation", "Spend Analysis", /^Autonomous Agent/, "Overview and dashboards", "Suppliers"]) {
    await page.getByRole("navigation", { name: "Nexo" }).filter({ visible: true }).getByRole("button", { name: tela }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), String(tela)).toBe(true);
  }
  await page.getByRole("button", { name: "Leave the demo" }).click();
  await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
});
