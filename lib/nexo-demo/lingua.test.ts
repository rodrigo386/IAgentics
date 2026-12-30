import { describe, expect, it } from "vitest";
import { gerarRelatorio } from "./agentes";
import { turno, lerData, lerItens, lerUrgencia, lerCentro, type Conversa, type Turno } from "./conversa";
import * as dados from "./dados";
import { DADOS_EN, CHAVES_EN } from "./ingles";
import { dadoEm, dataCurta, numeroEm, reais, textosDemo } from "./lingua";
import { responder } from "./mia";
import { ESTADO_INICIAL, classificar, reduzir } from "./regras";

/** Terça-feira. */
const HOJE = new Date("2026-12-22T12:00:00-03:00");
const en = textosDemo("en");
const falar = (textos: string[]) => {
  let conversa: Conversa | null = null;
  let t: Turno | null = null;
  for (const x of textos) {
    t = turno(x, ESTADO_INICIAL, conversa, HOJE, "en");
    conversa = t.conversa;
  }
  return t!;
};

/** Campos que não são texto de tela, ou são nome próprio. */
const CODIGOS = new Set(["id", "email", "naoResponde", "chaves", "fornecedores", "item", "numero", "situacao", "ate", "solicitante", "comprador", "fornecedor", "modo"]);
const PESSOAS_E_EMPRESAS = /^(Alfa|Distribuidora Horizonte|Prisma|Norte Sul|Marina|Caio|Helena|Rafael|Bianca|Lívia|Otávio|Sueli|Vértice|Lume)\b/;

function textosDe(valor: unknown, achados = new Set<string>()): Set<string> {
  if (typeof valor === "string") achados.add(valor);
  else if (Array.isArray(valor)) valor.forEach((v) => textosDe(v, achados));
  else if (valor && typeof valor === "object") for (const [k, v] of Object.entries(valor)) if (!CODIGOS.has(k)) textosDe(v, achados);
  return achados;
}

describe("Nexo Demo em inglês: os dados", () => {
  it("todo texto de dados.ts tem tradução", () => {
    const faltando = [...textosDe({ ...dados })].filter((v) => !(v in DADOS_EN) && dadoEm("en", v) === v && /[A-Za-zÀ-ú]{2}/.test(v) && !PESSOAS_E_EMPRESAS.test(v));
    expect(faltando).toEqual([]);
    for (const c of dados.CATALOGO) expect(CHAVES_EN[c.id], c.id).toBeTruthy();
  });

  it("o português mostra o dado como ele é, e o inglês escreve número e data do jeito dele", () => {
    expect(dadoEm("pt", "TI-001 · Tecnologia")).toBe("TI-001 · Tecnologia");
    expect(["RC-0142", "OC-0142-1", "RFQ-0142", "28 dias"].map((v) => dadoEm("en", v))).toEqual(["PR-0142", "PO-0142-1", "RFQ-0142", "28 days"]);
    expect(reais(720_000, "en")).toBe("R$7,200.00");
    expect(dataCurta("2027-01-15", "en")).toBe("Jan 15, 2027");
    expect([numeroEm("en", "1,300"), numeroEm("en", "6,782.40"), numeroEm("en", "7000.00"), numeroEm("pt", "1.300")]).toEqual([1300, 6782.4, 7000, 1300]);
  });

  it("reconhece todo item pelo nome inteiro em inglês e pelas palavras", () => {
    for (const c of dados.CATALOGO) {
      expect(classificar(dadoEm("en", c.nome), "en"), c.nome).toMatchObject({ item: c.id });
      for (const k of CHAVES_EN[c.id]) expect(classificar(k, "en"), k).toMatchObject({ item: c.id });
    }
    expect(classificar("Supplies for the department", "en")).toHaveProperty("motivo");
  });
});

describe("Nexo Demo em inglês: a MIA", () => {
  it("lê data, urgência, centro e itens", () => {
    const iso = (x: string) => lerData(x, HOJE, "en").iso;
    expect(["next week", "by Friday", "in 10 days", "by Jan 15", "January 15th, 2027", "15 January", "1/15", "15/1", "tomorrow", "end of the month", "by the 31st of Feb", "10 laptops"].map(iso)).toEqual([
      "2026-12-29", "2026-12-25", "2027-01-01", "2027-01-15", "2027-01-15", "2027-01-15", "2027-01-15", "2027-01-15", "2026-12-23", "2026-12-31", null, null,
    ]);
    expect(lerItens("10 laptops and 5 monitors", "en").map((x) => x.qtd)).toEqual([10, 5]);
    expect(lerItens(lerData("chairs by Jan 15", HOJE, "en").resto, "en")).toEqual([{ texto: "Ergonomic chair with lumbar support", qtd: 1 }]);
    expect([lerUrgencia("critical", "en"), lerUrgencia("it's urgent", "en")]).toEqual(["Crítica", "Alta"]);
    for (const c of dados.CENTROS) expect(lerCentro(dadoEm("en", c), "en")).toBe(c);
  });

  it("abre a requisição conversando, e o estado guardado é o mesmo do português", () => {
    expect(falar(["I need 10 laptops and 10 monitors"]).resposta).toMatchObject({ opcoes: ["Low", "Medium", "High", "Critical"] });
    const abriu = falar(["I need 10 laptops and 10 monitors", "High", "next week", "IT-001 · Technology", en.conversa.podeAbrir]);
    expect(reduzir(ESTADO_INICIAL, { tipo: "abrirRc", form: abriu.abrir!, lingua: "en" }).rc).toMatchObject({
      itens: [{ item: "notebook", qtd: 10 }, { item: "monitor", qtd: 10 }], urgencia: "Alta", necessarioAte: "2026-12-29", centro: "TI-001 · Tecnologia",
    });
    expect(falar(["I need 3 chairs", "never mind"]).resposta.texto).toBe(en.conversa.cancelada);
  });

  it("entende os atalhos e todo comando que ela mesma sugere", () => {
    const de = (x: string) => responder(x, ESTADO_INICIAL, "en");
    for (const { cmd } of en.mia.comandos) expect(de(cmd).texto, cmd).not.toBe(en.mia.r.naoEntendi);
    expect(de("/open 20 chairs")).toMatchObject({ ir: "abrir", preencher: [{ texto: "Ergonomic chair with lumbar support", qtd: 20 }] });
    expect(de("/report spend by month")).toMatchObject({ ir: "relatorios", relatorio: "spend by month" });
    expect(de("/go quotations").ir).toBe("cotacoes");
    expect(de("Chart of spend by category").bloco).toBe("grafico");
    expect(de("what is the weather").texto).toBe(en.mia.r.naoEntendi);
  });

  it("o relatório filtra em inglês e sai inteiro em inglês", () => {
    expect(gerarRelatorio("IT spend by month", "auto", "en")).toMatchObject({ recorte: "IT and Equipment" });
    expect(gerarRelatorio("show it by month", "auto", "en").recorte).toBeNull();
    for (const p of [...en.relatorios.sugestoes, "spend by supplier and site", "buyers"]) {
      expect(JSON.stringify(gerarRelatorio(p, "auto", "en")).replace(/São Paulo|Jundiaí|Comércio e Serviços/g, ""), p).not.toMatch(/[ãõçáéíóúâê]|\bmi\b/i);
    }
  });
});
