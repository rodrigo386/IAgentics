import { describe, expect, it } from "vitest";
import { numeroBr } from "@/lib/numero";
import { aliquotasDoAno } from "@/lib/reforma";
import { acharColunas, analisar, chaveFornecedor, lerLinhas, lerTabela } from "./gasto";
import { calcularIcms, entradaValida } from "./icms";
import { RFQ_VAZIO, dataBr, montarRfq, validarRfq } from "./rfq";
import { ferramentas } from "./textos";

describe("numeroBr", () => {
  it("lê o jeito brasileiro e o americano", () => {
    expect(numeroBr("R$ 1.234,56")).toBe(1234.56);
    expect(numeroBr("1.234,56")).toBe(1234.56);
    expect(numeroBr("1,234.56")).toBe(1234.56);
    expect(numeroBr("1234.56")).toBe(1234.56);
    expect(numeroBr("12,5")).toBe(12.5);
  });
  it("ponto sozinho: milhar quando são três dígitos, decimal nos outros casos", () => {
    expect(numeroBr("1.300")).toBe(1300);
    expect(numeroBr("12.345.678")).toBe(12345678);
    expect(numeroBr("1300.50")).toBe(1300.5);
    expect(numeroBr("0.5")).toBe(0.5);
  });
  it("aceita espaço, porcento e o que a pessoa colar junto", () => {
    expect(numeroBr(" R$ 1 300,50 ")).toBe(1300.5);
    expect(numeroBr("R$\u00a01.300")).toBe(1300);
    expect(numeroBr("12%")).toBe(12);
    expect(numeroBr("4,5 %")).toBe(4.5);
    expect(numeroBr("0.125")).toBe(0.125);
    expect(numeroBr("+7")).toBe(7);
  });
  it("negativo e lixo", () => {
    expect(numeroBr("-50,00")).toBe(-50);
    expect(numeroBr("(50,00)")).toBe(-50);
    expect(numeroBr("abc")).toBeNull();
    expect(numeroBr("")).toBeNull();
    expect(numeroBr("R$")).toBeNull();
    expect(numeroBr("1,2,3")).toBeNull();
    expect(numeroBr(",")).toBeNull();
  });
});

describe("leitura da tabela", () => {
  it("escolhe o separador pelo cabeçalho e respeita aspas", () => {
    expect(lerTabela("a\tb\n1\t2")).toEqual([["a", "b"], ["1", "2"]]);
    expect(lerTabela('a;b\n"x;y";2')).toEqual([["a", "b"], ["x;y", "2"]]);
    expect(lerTabela('a,b\n"1.234,56",2')).toEqual([["a", "b"], ["1.234,56", "2"]]);
  });
  it("acha as colunas pelo título e prefere o total ao unitário", () => {
    const c = acharColunas(["Razão Social", "Descrição do material", "Qtde", "Valor unitário", "Valor Total"]);
    expect(c).toEqual({ fornecedor: 0, item: 1, quantidade: 2, valor: 4 });
  });
  it("avisa o que falta", () => {
    expect(lerLinhas("Descrição;Qtd\nA;1")).toMatchObject({ ok: false, erro: "colunas", faltam: ["fornecedor", "valor"] });
    expect(lerLinhas("")).toMatchObject({ ok: false, erro: "vazio" });
    expect(lerLinhas("Fornecedor;Valor\nA;0\nB;-3")).toMatchObject({ ok: false, erro: "sem_valor" });
  });
  it("deixa de fora linha sem valor positivo e conta", () => {
    const r = lerLinhas("Fornecedor;Valor\nA;100,00\nB;-20,00\n;50,00\nC;abc");
    expect(r.ok && r.linhas.length).toBe(1);
    expect(r.ok && r.descartadas).toBe(3);
  });
});

describe("curva ABC", () => {
  const texto = ["Fornecedor;Descrição;Quantidade;Valor", "Alfa Ltda.;Papel;10;600,00", "ALFA;Caneta;5;200,00", "Beta S/A;Papel;10;100,00", "Gama;Clipe;1;60,00", "Delta;Fita;1;40,00"].join("\n");
  const leitura = lerLinhas(texto);
  const a = analisar(leitura.ok ? leitura.linhas : []);

  it("soma, une nomes e classifica", () => {
    expect(a.total).toBe(1000);
    expect(chaveFornecedor("Alfa Ltda.")).toBe(chaveFornecedor("ALFA"));
    expect(a.fornecedores.map((g) => g.nome)).toEqual(["Alfa Ltda.", "Beta S/A", "Gama", "Delta"]);
    expect(a.fornecedoresMesclados).toBe(1);
    expect(a.fornecedores.map((g) => g.classe)).toEqual(["A", "B", "B", "C"]);
  });
  it("o primeiro é sempre A e as classes somam o total", () => {
    const soma = a.porClasseFornecedor.A.valor + a.porClasseFornecedor.B.valor + a.porClasseFornecedor.C.valor;
    expect(soma).toBe(1000);
    expect(a.fornecedores[0].acumulado).toBeCloseTo(0.8);
  });
  it("cauda é a classe C", () => {
    expect(a.cauda.quantidade).toBe(1);
    expect(a.cauda.parte).toBeCloseTo(0.04);
  });
  it("preço unitário por fornecedor e diferença até o menor", () => {
    const papel = a.itensEmVariosFornecedores[0];
    expect(papel.item).toBe("Papel");
    expect(papel.fornecedores.map((f) => f.precoUnitario)).toEqual([60, 10]);
    // Alfa paga 60 por unidade; o menor é 10: (60 − 10) × 10 = 500.
    expect(papel.diferenca).toBe(500);
  });
  it("sem quantidade completa, não inventa diferença", () => {
    const r = lerLinhas("Fornecedor;Descrição;Valor\nA;Papel;100\nB;Papel;80");
    const x = analisar(r.ok ? r.linhas : []);
    expect(x.itensEmVariosFornecedores[0].diferenca).toBeNull();
  });
  it("os exemplos da tela leem sem erro", () => {
    for (const t of Object.values(ferramentas.raioX.exemplos)) {
      const r = lerLinhas(t);
      expect(r.ok).toBe(true);
      expect(r.ok && r.descartadas).toBe(0);
    }
  });
});

describe("ICMS com IBS e CBS na base", () => {
  it("R$ 1.000 a 18%, CBS 8,7% e IBS 0,1%", () => {
    const r = calcularIcms({ valor: 1000, icms: 18, cbs: 8.7, ibs: 0.1 });
    expect(r.icmsSem).toBe(219.51);
    expect(r.icmsCom).toBe(238.83);
    expect(r.diferenca).toBe(19.32);
    expect(r.diferencaPct).toBeCloseTo(0.088, 3);
    expect(r.cbs).toBe(87);
    expect(r.ibs).toBe(1);
    expect(r.totalCom - r.totalSem).toBeCloseTo(r.diferenca, 2);
  });
  it("o exemplo da FAQ é o que a calculadora dá em 2027", () => {
    const { cbs, ibs } = aliquotasDoAno(2027);
    const r = calcularIcms({ valor: 1000, icms: 18, cbs, ibs });
    const { resposta } = ferramentas.icms.faq.itens.find((i) => i.pergunta.startsWith("Como fica um exemplo"))!;
    for (const n of [r.icmsSem, 1000 + r.icmsSem, r.icmsCom, r.diferenca]) expect(resposta).toContain(n.toLocaleString("pt-BR", { minimumFractionDigits: 2 }));
    expect(resposta).toContain(`CBS de ${cbs.toLocaleString("pt-BR")}% e o IBS de ${ibs.toLocaleString("pt-BR")}%`);
  });
  it("sem IBS e CBS as duas regras coincidem", () => {
    const r = calcularIcms({ valor: 500, icms: 12, cbs: 0, ibs: 0 });
    expect(r.icmsCom).toBe(r.icmsSem);
    expect(r.diferenca).toBe(0);
  });
  it("recusa entrada impossível", () => {
    expect(entradaValida({ valor: 0, icms: 18, cbs: 1, ibs: 1 })).toBe(false);
    expect(entradaValida({ valor: 10, icms: 100, cbs: 1, ibs: 1 })).toBe(false);
    expect(entradaValida({ valor: 10, icms: 18, cbs: NaN, ibs: 1 })).toBe(false);
    expect(entradaValida({ valor: 10, icms: 18, cbs: 8.7, ibs: 0.1 })).toBe(true);
  });
});

describe("pedido de cotação", () => {
  it("exige a necessidade", () => {
    expect(validarRfq(RFQ_VAZIO)).toBe("necessidade");
    expect(validarRfq({ ...RFQ_VAZIO, necessidade: "Notebooks" })).toBeNull();
  });
  it("monta o pedido com os critérios na ordem marcada e a lista do tipo", () => {
    const p = montarRfq({ ...ferramentas.rfq.exemplos.produto, criterios: ["prazo", "preco"] } as never);
    expect(p.assunto).toContain("Pedido de cotação: 40 notebooks");
    expect(p.corpo).toContain("1. Prazo de entrega\n2. Menor preço");
    expect(p.corpo).toContain("código NCM");
    expect(p.corpo).not.toContain("NBS");
  });
  it("serviço pede NBS e ISS; campo vazio vira 'A combinar'", () => {
    const p = montarRfq({ ...RFQ_VAZIO, tipo: "servico", necessidade: "Limpeza predial" });
    expect(p.corpo).toContain("NBS");
    expect(p.corpo).toContain("ISS");
    expect(p.corpo).toContain("Quantidade ou volume: A combinar");
  });
  it("data em formato brasileiro e assunto curto", () => {
    expect(dataBr("2026-12-10")).toBe("10/12/2026");
    const p = montarRfq({ ...RFQ_VAZIO, necessidade: "x".repeat(200), prazoProposta: "2026-12-10" });
    expect(p.assunto.length).toBeLessThan(100);
    expect(p.corpo).toContain("10/12/2026");
  });
});

describe("regras de texto do Rodrigo", () => {
  const todo = JSON.stringify(ferramentas, (_k, v) => (typeof v === "function" ? v(1, 2, "x", "y") : v));
  it("sem travessão nem os termos proibidos", () => {
    expect(todo).not.toMatch(/—|–/);
    for (const t of ["alavancar", "robusto", "de ponta", "divisor de águas", "vale ressaltar", "nesse sentido", "em um mundo cada vez mais"]) expect(todo.toLowerCase()).not.toContain(t);
  });
});
