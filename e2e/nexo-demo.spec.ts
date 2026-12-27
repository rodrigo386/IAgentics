import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { SEMENTES } from "../lib/nexo-demo/dados";
import { estadoDaSemente } from "../lib/nexo-demo/regras";

/* Nexo Demo (prévia, 2026-11-27). O e2e sobe com RESEND_API_KEY vazio e
   NEXO_DEMO_LIMITE alto (playwright.config.ts): nenhum e-mail sai. */

const ROTA = "/nexo/demo";

const cred = (() => {
  try {
    const env = readFileSync(".env.local", "utf8");
    const usuario = env.match(/^ADMIN_USUARIO=(.*)$/m)?.[1]?.trim();
    const senha = env.match(/^ADMIN_SENHA=(.*)$/m)?.[1]?.trim();
    return usuario && senha ? { usuario, senha } : null;
  } catch {
    return null;
  }
})();

/** A demo abre sem cadastro desde 2026-12-22. */
async function entrar(page: Page) {
  await page.goto(ROTA);
  await page.getByRole("button", { name: "Começar a demonstração" }).click();
  await expect(page.getByText("Passo 1 de 8")).toBeVisible();
}

/** O cadastro opcional, no fecho. */
async function preencherCadastro(page: Page, empresa: string) {
  await page.getByLabel("Nome", { exact: true }).fill("Ana Teste Souza");
  await page.getByLabel("E-mail corporativo").fill(`demo-${Date.now()}@exemplo-teste.com`);
  await page.getByLabel("Empresa", { exact: true }).fill(empresa);
  await page.getByLabel("Celular, com DDD").fill("(11) 98888-7777");
  await page.getByRole("checkbox", { name: /Estou ciente/ }).check();
}

/** Uma demonstração já no fim, como o navegador a guarda: a cotação de exemplo com a OC gerada. */
const ESTADO_NO_FIM = estadoDaSemente(SEMENTES.find((x) => x.numero === "0128")!, new Date());

const guia = (page: Page) => page.locator("[data-guia]");

test("a entrada abre a demo sem pedir cadastro e é página pública, com canonical", async ({ page }) => {
  await page.goto(ROTA);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Teste o Nexo com as suas mãos.");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://iagentics.com.br/nexo/demo");
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.getByText("Já tem cadastro?")).toHaveCount(0);
  await page.getByRole("button", { name: "Começar a demonstração" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Olá! Eu sou a MIA.");
});

const janela = (page: Page) => page.getByRole("dialog");

async function abrirRcPelaMia(page: Page) {
  await guia(page).click();
  await page.getByRole("button", { name: "Preencher com a MIA" }).click();
  await page.getByRole("button", { name: "Abrir chamado" }).click();
  await expect(page.getByRole("region", { name: "Gestor da área aprova a requisição" })).toBeVisible();
}

test("o processo vai da requisição às ordens de compra, lembra onde parou e aparece no painel", async ({ page, browser }) => {
  const empresa = `Empresa Demo ${Date.now()}`;
  await entrar(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Olá! Eu sou a MIA.");

  /* Solicitante: a MIA entende o pedido escrito e preenche; depois o pedido padrão, com dois itens. */
  await page.getByPlaceholder(/Pergunte à MIA/).fill("/abrir 20 cadeiras");
  await page.getByPlaceholder(/Pergunte à MIA/).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nova requisição de compras");
  await expect(page.getByLabel("Item ou serviço 1")).toHaveValue("Cadeira ergonômica com apoio lombar");
  await expect(page.getByLabel("Qtd 1")).toHaveValue("20");
  await expect(page.getByRole("button", { name: "Abrir chamado" })).toBeDisabled();
  /* O guia: a trilha marca onde a pessoa está, "Agora" diz o clique e o botão da vez é o destacado. */
  const trilha = page.getByRole("region", { name: "Os passos da demonstração" });
  await expect(trilha.locator('[aria-current="step"]:visible')).toContainText("Requisição (você está aqui)");
  await expect(trilha).toContainText("Faltam 7 passos");
  await expect(trilha).toContainText("Agora: Preencha a requisição e clique em Abrir chamado.");
  await expect(page.locator(".nexo-demo-proximo:visible")).toHaveCount(0);
  await page.getByRole("button", { name: "Preencher com a MIA" }).click();
  await expect(page.getByLabel("Resumo da requisição")).toContainText("R$ 85.470,00");
  await expect(page.getByText("Preenchi a requisição com um pedido comum da operação", { exact: false })).toBeVisible();
  await expect(page.locator(".nexo-demo-proximo:visible")).toHaveText("Abrir chamado");
  await expect(page.getByRole("button", { name: "Abrir chamado" })).toBeFocused();
  await page.getByRole("button", { name: "Abrir chamado" }).click();
  /* Aberta a RC, a aprovação do gestor acontece sozinha e a animação já toca
     (2026-11-27): análise e aprovação não pedem clique. */
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Minhas aprovações");
  await expect(page.getByText("Passo 4 de 8")).toBeVisible();
  await expect(trilha.locator("li:visible").first()).toHaveText("Requisição (feito)");
  const filmeRc = page.getByRole("region", { name: "Gestor da área aprova a requisição" });
  await expect(filmeRc.getByText("RC-0142 aguarda a sua aprovação")).toBeVisible();
  await expect(filmeRc.getByText("por Visitante, Gestor da área, hoje às", { exact: false })).toBeVisible({ timeout: 10000 });
  /* No fim da animação a cotação abre sozinha: é o passo seguinte do comprador. */
  await expect(filmeRc.getByText("RC-0142 virou a cotação RFQ-0142.")).toBeVisible({ timeout: 14000 });
  await expect(janela(page).getByRole("heading", { name: "RFQ-0142" })).toBeVisible({ timeout: 14000 });

  /* A análise da MIA continua na fila de requisições, para quem quiser ver. */
  await janela(page).getByRole("button", { name: "Fechar" }).click();
  await page.getByRole("button", { name: "Requisições (RCs)" }).click();
  await page.getByRole("button", { name: "Ver análise: RC-0142" }).click();
  await expect(janela(page)).toContainText("Relatório de classificação");
  await janela(page).getByRole("button", { name: "Fechar" }).click();
  await page.getByRole("button", { name: "Minhas aprovações" }).click();
  await expect(page.getByRole("button", { name: "Rever a aprovação do gestor" })).toBeVisible();

  /* Comprador: o guia abre a cotação em janela. Busca com IA, convites, portal do fornecedor. */
  await guia(page).click();
  const j = janela(page);
  await expect(j.getByRole("heading", { name: "RFQ-0142" })).toBeVisible();
  await j.getByRole("button", { name: "Busca com IA" }).click();
  await j.getByRole("button", { name: "Buscar com a MIA" }).click();
  await expect(j.getByText("A MIA encontrou 2 fornecedores fora da base.")).toBeVisible();
  await j.getByRole("button", { name: "Cadastro", exact: true }).click();
  await expect(j.getByRole("button", { name: /Enviar 0 convites/ })).toBeDisabled();
  /* A janela cobre o guia da página: o "Agora" vai dentro dela, e o botão da vez pulsa. */
  await expect(j.getByText("Agora: Escolha pelo menos dois fornecedores.", { exact: false })).toBeVisible();
  await expect(j.locator(".nexo-demo-proximo")).toHaveText("Adicionar todos");
  await j.getByRole("button", { name: "Adicionar todos" }).click();
  await expect(j.locator(".nexo-demo-proximo")).toHaveText("Enviar 4 convites");
  await j.getByText("Prévia do convite").click();
  await expect(j.getByText("Convite para cotação RFQ-0142")).toBeVisible();
  await j.getByRole("button", { name: "Enviar 4 convites" }).click();
  /* O outro lado: o fornecedor recebe o e-mail com o link único, preenche o portal e envia; só então as propostas chegam. */
  const filme = j.getByRole("region", { name: "Alfa Suprimentos Ltda responde ao convite" });
  await expect(filme).toContainText("Recebe o e-mail");
  await expect(filme.getByText("Convite para cotação RFQ-0142")).toBeVisible();
  await expect(filme.getByText("Abrir o Portal do Fornecedor")).toBeVisible();
  await expect(j.locator("[data-proposta]")).toHaveCount(0);
  await expect(filme.getByText("O link abre o Portal do Fornecedor.", { exact: false })).toBeVisible();
  await filme.getByRole("button", { name: "Pular a animação" }).click();
  await expect(j.locator("[data-proposta]")).toHaveCount(3);
  await j.getByRole("button", { name: "Rever o fornecedor respondendo" }).click();
  await expect(j.getByRole("region", { name: "Alfa Suprimentos Ltda responde ao convite" })).toBeVisible();
  await j.getByRole("button", { name: "Fechar a animação" }).click();
  await j.getByRole("button", { name: "Responder pelo Portal do Fornecedor: Norte Sul Atacado" }).click();
  await expect(j.getByRole("heading", { name: "Portal do Fornecedor" })).toBeVisible();
  await j.getByLabel(/Preço unitário de Notebook/).fill("7000.00");
  await j.getByLabel(/Preço unitário de Monitor/).fill("1.150,00");
  await j.getByLabel("Prazo de entrega (dias)").fill("9");
  await j.getByRole("button", { name: "Enviar proposta" }).click();
  await expect(j.locator("[data-proposta]")).toHaveCount(4);
  await expect(j.locator('[data-proposta="nortesul"]')).toContainText("pelo portal");
  await expect(j.locator('[data-proposta="nortesul"]')).toContainText("R$ 81.500,00");
  await j.getByRole("button", { name: "Ver histórico: Norte Sul Atacado" }).click();
  await expect(j.getByText(/Proposta preenchida pelo Portal do Fornecedor/)).toBeVisible();

  /* Mapa com insights, negociação por e-mail e seleção por linha, com o pedido dividido. */
  await j.getByRole("button", { name: "Gerar mapa comparativo (IA)" }).click();
  await expect(j.getByRole("heading", { name: "Insights da MIA" })).toBeVisible();
  await expect(j.locator('[data-celula="notebook:horizonte"]')).toContainText("R$ 6.782,40");
  await expect(j.locator('[data-celula="notebook:horizonte"]')).toContainText("melhor preço");
  await expect(j.locator('[data-celula="monitor:prisma"]')).toHaveText("não cotou");
  await j.getByRole("button", { name: "Negociar por e-mail com todos (4)" }).click();
  await expect(j.locator('[data-celula="notebook:horizonte"]')).toContainText("R$ 6.646,75");
  await expect(j.locator('[data-celula="monitor:nortesul"]')).toContainText("R$ 1.115,50");
  await expect(j.getByText("Agora: Na aba Seleção, escolha o vencedor de cada item.", { exact: false })).toBeVisible();
  await j.getByRole("button", { name: "Ir para a aba Seleção" }).click();
  await expect(j.getByRole("button", { name: "Concluir (enviar para aprovação)" })).toBeDisabled();
  await j.getByRole("button", { name: "Aplicar a sugestão da MIA" }).click();
  await expect(j.getByText("R$ 7.847,50 (9,2%)")).toBeVisible();
  await expect(j.getByText("Pedido dividido entre 2 fornecedores")).toBeVisible();
  await j.getByLabel(/% desc\. Notebook/).fill("abc");
  await j.locator('[data-linha="notebook"]').getByRole("button", { name: "Solicitar ajuste ao fornecedor" }).click();
  await expect(j.getByText("Informe o desconto em %, maior que zero.")).toBeVisible();
  await j.getByLabel(/% desc\. Notebook/).fill("50");
  await j.locator('[data-linha="notebook"]').getByRole("button", { name: "Solicitar ajuste ao fornecedor" }).click();
  await expect(j.getByText("Distribuidora Horizonte não chega ao que você pediu: o máximo dele é 2,0%, já aplicado.")).toBeVisible();
  await expect(j.getByText("R$ 9.176,80 (10,7%)")).toBeVisible();
  await j.getByRole("button", { name: "Concluir (enviar para aprovação)" }).click();
  await expect(j.getByText("Total: R$ 76.293,20. Aguardando aprovação por alçada: Gerente de Compras.", { exact: false })).toBeVisible();
  /* O passo seguinte é fora da janela: o guia de dentro leva até lá. */
  await j.getByRole("button", { name: "Ir para Minhas aprovações" }).click();
  await expect(j).toHaveCount(0);
  await expect(page.getByText("Passo 7 de 8")).toBeVisible();
  await expect(page.getByText("Falta 1 passo")).toBeVisible();

  /* Alçada: a tela diz por que a aprovação é sua; aprovada, saem duas OCs. */
  await expect(page.getByText("Por que você: o total de R$ 76.293,20 cai na faixa de R$ 10.000,01 a R$ 100.000,00, aprovada por Gerente de Compras.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Aprovar e gerar a OC" }).click();
  /* A alçada vista de fora: recebe a seleção, aprova e as OCs saem; o fim da animação leva ao resumo. */
  const filmeOc = page.getByRole("region", { name: "Gerente de Compras aprova e a ordem de compra sai" });
  await expect(filmeOc.getByText("Seleção da RFQ-0142 aguarda a sua aprovação")).toBeVisible();
  await expect(filmeOc.getByText("OC-0142-1 gerada para Distribuidora Horizonte", { exact: false })).toBeVisible({ timeout: 14000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Da requisição à ordem de compra, sem sair do Nexo.", { timeout: 14000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Da requisição à ordem de compra, sem sair do Nexo.");
  await expect(page.getByRole("article", { name: "Ordem de compra OC-0142-1" })).toContainText("Distribuidora Horizonte");
  await expect(page.getByRole("article", { name: "Ordem de compra OC-0142-2" })).toContainText("R$ 11.155,00");
  await expect(page.getByRole("link", { name: "Conversar no WhatsApp" })).toHaveAttribute("href", /wa\.me\/5515998714091/);
  await expect(page.getByRole("link", { name: "Enviar uma mensagem" })).toHaveAttribute("href", "/#contato");

  /* Voltou depois: continua dentro, no fim do processo. */
  await page.reload();
  await expect(page.getByText("Passo 8 de 8")).toBeVisible();
  await expect(page.getByRole("article", { name: "Ordem de compra OC-0142-1" })).toBeVisible();

  /* O cadastro é opcional e vem no fim: feito, a demonstração continua onde estava. */
  await expect(page.getByRole("heading", { name: "Quer receber o link da demo e falar com o time?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Política de Privacidade" })).toHaveAttribute("href", "/privacidade");
  await preencherCadastro(page, empresa);
  await page.getByRole("button", { name: "Enviar os meus dados" }).click();
  await expect(page.getByRole("heading", { name: "Recebemos os seus dados" })).toBeVisible();
  await expect(page.getByText("Passo 8 de 8")).toBeVisible();
  await expect(page.getByRole("article", { name: "Ordem de compra OC-0142-1" })).toContainText("Ana");
  await page.reload();
  await expect(page.getByRole("article", { name: "Ordem de compra OC-0142-1" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar os meus dados" })).toHaveCount(0);

  /* O painel mostra o cadastro já com o passo final. */
  test.skip(!cred, "sem ADMIN_USUARIO/ADMIN_SENHA no .env.local");
  const contexto = await browser.newContext({ httpCredentials: { username: cred!.usuario, password: cred!.senha } });
  const painel = await contexto.newPage();
  await expect
    .poll(async () => {
      await painel.goto("/admin/nexo-demo");
      return painel.getByRole("row", { name: new RegExp(empresa) }).innerText();
    })
    .toContain("8/8 · Gerou a OC (concluiu)");
  const csv = await contexto.request.get("/admin/nexo-demo.csv");
  expect(await csv.text()).toContain(empresa);
  await contexto.close();
});

test("serviço também se cota: a MIA reconhece o pedido e o tipo filtra o catálogo", async ({ page }) => {
  await entrar(page);
  await page.getByPlaceholder(/Pergunte à MIA/).fill("/abrir 12 meses de limpeza predial");
  await page.getByPlaceholder(/Pergunte à MIA/).press("Enter");
  await expect(page.getByLabel("Item ou serviço 1")).toHaveValue("Limpeza e conservação predial, contrato mensal");
  await expect(page.getByLabel("Qtd 1")).toHaveValue("12");
  await expect(page.getByText("Reconhecido pela MIA: Facilities e Serviços · Serviço")).toBeVisible();
  await expect(page.getByLabel("Resumo da requisição")).toContainText("R$ 222.000,00");
  await page.getByText("+ Adicionar item").click();
  await page.getByText("Serviço", { exact: true }).click();
  await page.getByLabel("Item ou serviço 2").focus();
  for (const nome of ["Vigilância patrimonial desarmada, posto 24 horas", "Consultoria em segurança da informação (hora)", "Treinamento de trabalho em altura (NR-35), turma de 20"]) await expect(page.getByRole("button", { name: nome })).toBeVisible();
  await expect(page.getByRole("button", { name: "Monitor LED 27 polegadas" })).toHaveCount(0);
});

test("a MIA devolve a requisição vaga, e o rascunho volta para corrigir", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: "Abrir RC" }).click();
  await page.getByLabel("Item ou serviço 1").fill("Material para o setor");
  await expect(page.getByText(/A MIA ainda não reconhece este texto/)).toBeVisible();
  await page.getByText("Média", { exact: true }).click();
  /* Data que já passou não abre chamado (achado do teste de uso). */
  await page.getByLabel("Necessário até").fill("2020-01-01");
  /* O erro espera a pessoa sair do campo (2026-12-27). */
  await expect(page.getByText("A data necessária já passou")).toHaveCount(0);
  await page.getByLabel("Necessário até").blur();
  await expect(page.getByText("Escolha uma data a partir de amanhã.")).toBeVisible();
  await page.getByLabel("Centro de custo").selectOption("FAC-030 · Facilities");
  await expect(page.getByText("A data necessária já passou")).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir chamado" })).toBeDisabled();
  await page.getByLabel("Necessário até").fill("2027-03-15");
  await page.getByRole("button", { name: "Abrir chamado" }).click();
  await expect(page.getByRole("heading", { name: "A MIA devolveu a requisição" })).toBeVisible();
  await expect(page.getByText("Inválida — devolvida ao solicitante")).toBeVisible();
  await expect(page.getByText(/"Material para o setor" não identifica qual item/)).toBeVisible();
  await expect(page.getByText("Passo 1 de 8")).toBeVisible();

  await page.getByRole("button", { name: "Corrigir no formulário" }).click();
  await expect(page.getByLabel("Item ou serviço 1")).toHaveValue("Material para o setor");
  await page.getByLabel("Item ou serviço 1").fill("cadeira");
  await page.getByRole("button", { name: "Cadeira ergonômica com apoio lombar" }).click();
  await expect(page.getByText("Reconhecido pela MIA: Administrativo e Escritório · Ativo")).toBeVisible();
  await page.getByRole("button", { name: "+ Adicionar item" }).click();
  await page.getByLabel("Item ou serviço 2").fill("resmas de papel sulfite");
  await page.getByLabel("Qtd 2").fill("12");
  await expect(page.getByLabel("Resumo da requisição")).toContainText("R$ 4.918,00");
  await page.getByRole("button", { name: "Abrir chamado" }).click();
  await expect(page.getByRole("region", { name: "Gestor da área aprova a requisição" })).toBeVisible();
  await expect(page.getByText("Passo 4 de 8")).toBeVisible();
});

test("a operação já existe: lista, Kanban, filtros, cotação de exemplo só para ler e os painéis", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: "Cotações e negociação" }).click();
  await expect(page.getByRole("list", { name: "Cotações (RFQs)" }).getByRole("listitem")).toHaveCount(6);
  await page.getByLabel("Todos os compradores").selectOption("Marina Prado");
  await expect(page.getByRole("list", { name: "Cotações (RFQs)" }).getByRole("listitem")).toHaveCount(2);
  await page.getByRole("button", { name: "Limpar" }).click();
  await page.getByRole("button", { name: /^Concluídas/ }).click();
  await expect(page.getByRole("list", { name: "Cotações (RFQs)" }).getByRole("listitem")).toHaveCount(2);
  await page.getByRole("button", { name: "Limpar" }).click();
  await page.getByRole("button", { name: /^Sem resposta de fornecedor/ }).click();
  await expect(page.getByRole("list", { name: "Cotações (RFQs)" }).getByRole("listitem")).toHaveCount(2);
  await page.getByRole("button", { name: "Limpar" }).click();
  await page.getByRole("button", { name: "Kanban" }).click();
  await expect(page.getByRole("region", { name: "OC gerada" }).getByRole("listitem")).toHaveCount(2);

  await page.getByRole("button", { name: "Abrir RFQ-0128" }).click();
  const j = janela(page);
  await expect(j).toContainText("somente leitura");
  await expect(j.getByRole("article", { name: "Ordem de compra OC-0128-1" })).toBeVisible();
  await j.getByRole("tab", { name: "Seleção" }).click();
  await expect(j.getByRole("button", { name: "Aplicar a sugestão da MIA" })).toBeDisabled();
  await j.getByRole("button", { name: "Fechar" }).click();

  await page.getByRole("button", { name: "Requisições (RCs)" }).click();
  await page.getByRole("button", { name: "Ver análise: RC-0139" }).click();
  await expect(janela(page)).toContainText("Inválida — devolvida ao solicitante");
  await janela(page).getByRole("button", { name: "Fechar" }).click();

  await page.getByRole("button", { name: "Spend Análise" }).click();
  await expect(page.getByText("Tail spend")).toBeVisible();
  await page.getByRole("button", { name: /^Manutenção/ }).click();
  await expect(page.getByText("Filtrando por")).toBeVisible();
  await expect(page.getByText("Tail spend")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Manutenção concentra 24,7% do gasto" })).toBeVisible();
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  /* A MIA acompanha as telas: o botão roxo abre a conversa e ela leva para outra tela. */
  await page.getByRole("button", { name: "Abrir a MIA" }).click();
  await page.getByPlaceholder(/Pergunte à MIA/).fill("quem aprova acima de 100 mil?");
  await page.getByPlaceholder(/Pergunte à MIA/).press("Enter");
  await expect(page.getByRole("log")).toContainText("Diretoria Financeira");
  await page.getByPlaceholder(/Pergunte à MIA/).fill("/ir sala de comando");
  await page.getByPlaceholder(/Pergunte à MIA/).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sala de comando");
  await page.getByRole("button", { name: "Alçada de compra" }).click();
  await expect(page.getByRole("rowheader", { name: "acima de R$ 100.000,00" })).toBeVisible();
  /* O botão voltar do navegador anda dentro da demo, e recarregar fica na mesma tela. */
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sala de comando");
  for (let i = 0; i < 4; i++) await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Olá! Eu sou a MIA.");
  for (let i = 0; i < 4; i++) await page.goForward();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sala de comando");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sala de comando");
  await page.getByRole("button", { name: "Alçada de compra" }).click();
  await page.getByRole("button", { name: "Fornecedores", exact: true }).click();
  await expect(page.getByRole("rowheader", { name: /Alfa Suprimentos Ltda/ })).toBeVisible();
});

/* Em notebook, a conversa aberta cobria o "Próximo passo" (2026-12-27). */
test("com a conversa da MIA aberta, o botão do guia e os do topo seguem à vista", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await entrar(page);
  await page.getByRole("button", { name: "Visão geral e dashboards" }).click();
  await page.getByRole("button", { name: "Abrir a MIA" }).click();
  const conversa = page.locator("[data-mia-aberta]");
  const caixa = (e: Element) => { const { left, right, top, bottom } = e.getBoundingClientRect(); return { left, right, top, bottom }; };
  for (const [width, height] of [[1280, 800], [1366, 641], [1440, 789], [1440, 900], [1024, 768], [768, 1024], [768, 800]]) {
    await page.setViewportSize({ width, height });
    for (const botao of [guia(page), page.getByRole("link", { name: "Falar com o time" })]) {
      await expect
        .poll(async () => {
          const [b, m] = [await botao.evaluate(caixa), await conversa.evaluate(caixa)];
          return b.right <= m.left || b.bottom <= m.top;
        }, { message: `${width}x${height}` })
        .toBe(true);
    }
  }
});

/* Telas do Nexo 1.8 (2026-12-22). */
test("a MIA abre a requisição conversando: pergunta o que falta e só abre com o pode abrir", async ({ page }) => {
  await entrar(page);
  await expect(page.getByRole("button", { name: "Como comprador" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Preciso de 10 notebooks e 10 monitores" }).click();
  const conversa = page.getByRole("log");
  await expect(conversa).toContainText("Qual é a urgência?");
  await page.getByRole("button", { name: "Alta", exact: true }).click();
  await page.getByPlaceholder(/Pergunte à MIA/).fill("semana que vem");
  await page.getByPlaceholder(/Pergunte à MIA/).press("Enter");
  await page.getByRole("button", { name: "TI-001 · Tecnologia" }).click();
  await expect(page.getByRole("region", { name: "Requisição montada pela MIA" })).toContainText("R$ 85.470,00");
  await expect(page.getByText("Passo 1 de 8")).toBeVisible();
  await page.getByRole("button", { name: "Pode abrir" }).click();
  await expect(page.getByRole("region", { name: "Gestor da área aprova a requisição" })).toBeVisible();
  await expect(page.getByText("Passo 4 de 8")).toBeVisible();
});

test("o Agente Autônomo para na decisão da pessoa, e o Agente de Relatórios monta painel e slides", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: /2 compras do agente esperam a sua decisão/ }).click();
  const compras = page.getByRole("list", { name: "Compras em andamento pelo agente" });
  await expect(compras.locator('[data-compra="manutencao"]')).toContainText("acima do máximo de R$ 1.800,00");
  await page.getByRole("button", { name: /Aprovar e gerar o pedido: Toner/ }).click();
  await expect(compras.locator('[data-compra="toner"]')).toContainText("Pedido OC-AG-0219 gerado.");
  await page.reload();
  await page.getByRole("button", { name: /^Agente Autônomo/ }).click();
  await expect(page.getByRole("row", { name: /Toner/ })).toContainText("Aprovada por você");

  await page.getByRole("button", { name: "Agente de Relatórios" }).click();
  await page.getByRole("button", { name: "Gasto de Manutenção por unidade e por mês" }).click();
  await expect(page.getByRole("heading", { name: "Gasto em Manutenção" })).toBeVisible();
  await page.getByRole("button", { name: "Slides", exact: true }).click();
  await expect(page.getByText("Slide 1 de 3")).toBeVisible();
  await page.getByRole("button", { name: "Próximo slide" }).click();
  await expect(page.getByText("Slide 2 de 3")).toBeVisible();
});

test("sair da demo volta à entrada, e o celular não ganha rolagem de lado", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await entrar(page);
  const semRolagem = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await semRolagem()).toBe(true);
  await abrirRcPelaMia(page);
  expect(await semRolagem()).toBe(true);
  /* A faixa de telas acompanha a aba, que o guia troca sozinho (2026-12-27). */
  await expect(page.locator("nav [data-aba][data-ativa]").filter({ visible: true })).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Cotações e negociação" }).click();
  await page.getByRole("button", { name: "Abrir RFQ-0137" }).click();
  await expect(janela(page).getByRole("heading", { name: "RFQ-0137" })).toBeVisible();
  await janela(page).getByRole("tab", { name: "Mapa" }).click();
  expect(await semRolagem()).toBe(true);
  await janela(page).getByRole("button", { name: "Fechar" }).click();
  await page.getByRole("button", { name: "Spend Análise" }).click();
  expect(await semRolagem()).toBe(true);
  for (const nome of [/^Agente Autônomo/, "Agente de Relatórios", "Visão geral e dashboards", /^Início/]) {
    await page.getByRole("button", { name: nome }).click();
    expect(await semRolagem()).toBe(true);
  }
  await page.getByRole("button", { name: "Sair da demo" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Teste o Nexo com as suas mãos.");
});

test("o servidor valida o cadastro, o link de acesso e protege o painel", async ({ request }) => {
  const dados = { nome: "Ana Souza", email: `x-${Date.now()}@exemplo-teste.com`, empresa: "Empresa", celular: "11988887777", linkedin: "ana-souza", ciencia: true };
  // LinkedIn opcional (2026-12-10): sem ele o cadastro entra.
  const semLinkedin = await request.post("/api/nexo-demo", { data: { ...dados, email: `sl-${Date.now()}@exemplo-teste.com`, linkedin: "" } });
  expect(semLinkedin.status()).toBe(200);
  expect((await (await request.post("/api/nexo-demo", { data: { ...dados, nome: "" } })).json()).error).toBe("nome");
  expect((await request.post("/api/nexo-demo", { data: { ...dados, ciencia: false } })).status()).toBe(422);

  const { token } = await (await request.post("/api/nexo-demo", { data: dados })).json();
  expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect((await request.post("/api/nexo-demo/passo", { data: { token, passo: 3 } })).status()).toBe(204);
  expect((await request.post("/api/nexo-demo/passo", { data: { token, passo: 1 } })).status()).toBe(204);
  const volta = await request.post("/api/nexo-demo/entrar", { data: { token } });
  expect(await volta.json()).toEqual({ nome: "Ana Souza", empresa: "Empresa", passo: 3 });
  expect((await request.post("/api/nexo-demo/entrar", { data: { token: "a".repeat(43) } })).status()).toBe(404);

  /* O cadastro do fecho traz o passo já alcançado; passo inventado vira 0. */
  for (const [passo, esperado] of [[7, 7], [99, 0]]) {
    const r = await (await request.post("/api/nexo-demo", { data: { ...dados, passo } })).json();
    expect((await (await request.post("/api/nexo-demo/entrar", { data: { token: r.token } })).json()).passo).toBe(esperado);
  }

  expect((await request.get("/admin/nexo-demo")).status()).toBe(401);
  expect((await request.get("/admin/nexo-demo.csv")).status()).toBe(401);
  /* Promovido em 2026-11-30: página pública, no sitemap, e o endereço da
     prévia (que está nos e-mails já enviados) leva à nova com o acesso. */
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://iagentics.com.br/nexo/demo");
  const antigo = await request.get("/preview/nexo-demo?acesso=abc", { maxRedirects: 0 });
  expect(antigo.status()).toBe(308);
  expect(antigo.headers().location).toContain("/nexo/demo?acesso=abc");
});

test("o link do e-mail leva de volta para dentro da demo e some do endereço", async ({ page, request }) => {
  const r = await request.post("/api/nexo-demo", { data: { nome: "Bruno Lima", email: `link-${Date.now()}@exemplo-teste.com`, empresa: "Empresa do Link", celular: "11988887777", linkedin: "ana-souza", ciencia: true } });
  const { token } = await r.json();
  await page.goto(`${ROTA}?acesso=${token}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Olá, Bruno. Eu sou a MIA.");
  expect(new URL(page.url()).search).toBe("");
  expect(page.url()).not.toContain("acesso");
  await page.context().clearCookies();
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${ROTA}?acesso=${"b".repeat(43)}`);
  await expect(page.getByText("Este link de acesso não vale mais.")).toBeVisible();
});

/* Medição da entrada (2026-12-03), como na /bolsas: o sendBeacon manda Blob,
   que o Playwright não expõe, então o teste troca o sendBeacon por um gravador. */
test("mede o começo da demo, a volta e o cadastro opcional do fim", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { eventos: string[] }).eventos = [];
    navigator.sendBeacon = (_url, dados) => {
      void (dados as Blob).text().then((t) => {
        const e = JSON.parse(t).evento;
        if (typeof e === "string") (window as unknown as { eventos: string[] }).eventos.push(e);
      });
      return true;
    };
  });
  const eventos = () => page.evaluate(() => (window as unknown as { eventos: string[] }).eventos);
  await page.goto(ROTA);
  await page.getByRole("button", { name: "Começar a demonstração" }).click();
  await expect.poll(async () => (await eventos()).includes("demo_comecou")).toBe(true);

  // Recarregar com o avanço guardado conta como retorno, e a demo no fim não conta a conclusão de novo.
  await page.evaluate((estado) => localStorage.setItem("nexo-demo-v1", JSON.stringify({ acesso: { token: null, nome: "", empresa: "" }, estado })), ESTADO_NO_FIM);
  await page.goto(`${ROTA}?volta=1`);
  await expect.poll(async () => (await eventos()).includes("demo_retorno")).toBe(true);
  expect(await eventos()).not.toContain("demo_concluiu");

  await page.getByLabel("Nome", { exact: true }).fill("Ana Teste Souza");
  await page.getByRole("button", { name: "Enviar os meus dados" }).click();
  await expect.poll(async () => (await eventos()).includes("demo_formulario_inicio")).toBe(true);
  await expect.poll(async () => (await eventos()).filter((e) => e.startsWith("demo_bloqueio_"))).toEqual(["demo_bloqueio_email"]);
  expect(await eventos()).not.toContain("demo_formulario_envio");
  await preencherCadastro(page, "Medição Teste");
  await page.getByRole("button", { name: "Enviar os meus dados" }).click();
  await expect(page.getByRole("heading", { name: "Recebemos os seus dados" })).toBeVisible();
  await expect.poll(eventos).toEqual(expect.arrayContaining(["demo_formulario_envio", "demo_formulario_ok"]));
});
