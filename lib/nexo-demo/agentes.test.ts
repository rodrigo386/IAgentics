import { describe, expect, it } from "vitest";
import { CENTROS, COMPRAS_AGENTE, FORNECEDORES, SPEND } from "./dados";
import { gerarRelatorio, pendentesDoAgente, situacaoDe } from "./agentes";
import { lerCentro, lerData, lerItens, lerUrgencia, turno, type Conversa, type Turno } from "./conversa";
import { ESTADO_INICIAL, estadoGuardado, faseDe, itemDoCatalogo, reais, reduzir } from "./regras";
import { CAUDA, lider, recortar } from "./spend";
import { nexoDemo } from "./textos";

/** Terça-feira. */
const HOJE = new Date("2026-12-22T12:00:00-03:00");
const c = nexoDemo.conversa;
const falar = (textos: string[]) => {
  let conversa: Conversa | null = null;
  let t: Turno | null = null;
  for (const x of textos) {
    t = turno(x, ESTADO_INICIAL, conversa, HOJE);
    conversa = t.conversa;
  }
  return t!;
};

describe("Nexo Demo: a MIA abre a requisição conversando", () => {
  it("lê data do dia a dia, e o número da data não vira quantidade", () => {
    const iso = (x: string) => lerData(x, HOJE).iso;
    expect(iso("semana que vem")).toBe("2026-12-29");
    expect(iso("até sexta")).toBe("2026-12-25");
    expect(iso("na próxima terça-feira")).toBe("2026-12-29");
    expect(iso("em 10 dias")).toBe("2027-01-01");
    expect(iso("para 15/01")).toBe("2027-01-15");
    expect(iso("28/12")).toBe("2026-12-28");
    expect(iso("15/01/2026")).toBe("2026-01-15");
    expect(iso("fim do mês")).toBe("2026-12-31");
    expect(iso("amanhã")).toBe("2026-12-23");
    expect(iso("31/02")).toBeNull();
    expect(iso("10 notebooks")).toBeNull();
    expect(lerItens(lerData("cadeiras até 15/01", HOJE).resto)).toEqual([{ texto: "Cadeira ergonômica com apoio lombar", qtd: 1 }]);
  });

  it("lê vários itens, urgência e centro de custo", () => {
    expect(lerItens("10 notebooks e 5 monitores").map((l) => l.qtd)).toEqual([10, 5]);
    expect(lerItens("12 meses de limpeza predial")).toEqual([{ texto: "Limpeza e conservação predial, contrato mensal", qtd: 12 }]);
    expect(lerItens("coisas para o setor")).toEqual([]);
    expect(lerUrgencia("é urgente!")).toBe("Alta");
    expect(lerUrgencia("urgência crítica")).toBe("Crítica");
    expect(lerCentro("é do facilities")).toBe("FAC-030 · Facilities");
    for (const x of CENTROS) expect(lerCentro(x)).toBe(x);
  });

  it("pergunta só o que falta, uma coisa por vez, e só abre com o pode abrir", () => {
    const um = falar(["Preciso de 10 notebooks e 10 monitores"]);
    expect(um.resposta.texto).toContain(c.urgencia);
    const tres = falar(["Preciso de 10 notebooks e 10 monitores", "Alta", "semana que vem"]);
    expect(tres.resposta).toMatchObject({ texto: c.centro, opcoes: CENTROS });
    const pronta = falar(["Preciso de 10 notebooks e 10 monitores", "Alta", "semana que vem", "TI-001 · Tecnologia"]);
    expect(pronta.abrir).toBeUndefined();
    expect(pronta.resposta.requisicao?.linhas).toHaveLength(2);
    const abriu = falar(["Preciso de 10 notebooks e 10 monitores", "Alta", "semana que vem", "TI-001 · Tecnologia", c.podeAbrir]);
    expect(abriu.conversa).toBeNull();
    const e = reduzir(ESTADO_INICIAL, { tipo: "abrirRc", form: abriu.abrir! });
    expect(e.rc).toMatchObject({ itens: [{ item: "notebook", qtd: 10 }, { item: "monitor", qtd: 10 }], urgencia: "Alta", necessarioAte: "2026-12-29", centro: "TI-001 · Tecnologia" });
  });

  it("quem diz tudo de uma vez vai direto à confirmação, e ainda pode mudar", () => {
    const tudo = "20 cadeiras para sexta, urgente, no centro de custo Facilities";
    const t = falar([tudo]);
    expect(t.conversa?.pergunta).toBe("confirmar");
    const mudou = falar([tudo, "muda a urgência para baixa"]);
    expect(mudou.resposta.requisicao?.urgencia).toBe("Baixa");
    expect(mudou.abrir).toBeUndefined();
    expect(falar([tudo, "30 cadeiras"]).resposta.requisicao?.linhas[0].qtd).toBe(30);
    expect(falar([tudo, "hum"]).conversa?.pergunta).toBe("confirmar");
    expect(falar([tudo, c.ajustar])).toMatchObject({ conversa: null, resposta: { ir: "abrir" }, formulario: { urgencia: "Alta", centro: "FAC-030 · Facilities" } });
    expect(falar([tudo, c.cancelar])).toMatchObject({ conversa: null, resposta: { texto: c.cancelada } });
  });

  it("item fora do catálogo, data passada e resposta sem sentido voltam com opções", () => {
    expect(falar(["quero comprar um bebedouro"]).resposta.opcoes).toEqual(c.oQueOpcoes);
    expect(falar(["quero comprar um bebedouro", "20 cadeiras"]).conversa?.linhas[0].qtd).toBe(20);
    expect(falar(["20 cadeiras urgente", "10/01/2020"]).resposta.texto).toContain(c.dataPassada);
    expect(falar(["20 cadeiras urgente", "sei lá"]).resposta).toMatchObject({ texto: c.dataInvalida, opcoes: c.dataOpcoes });
  });

  it("comando com barra não perde a conversa, e toda opção pronta é entendida", () => {
    const t = falar(["20 cadeiras", "/spend"]);
    expect(t.resposta.bloco).toBe("grafico");
    expect(t.conversa?.linhas).toHaveLength(1);
    for (const o of c.oQueOpcoes) expect(falar([o]).conversa?.linhas.length).toBeGreaterThan(0);
    for (const o of c.dataOpcoes) expect(lerData(o, HOJE).iso).toBeTruthy();
    expect(turno("/abrir 20 cadeiras", ESTADO_INICIAL, null, HOJE).resposta).toMatchObject({ ir: "abrir" });
    expect(turno("Gráfico do gasto por categoria", ESTADO_INICIAL, null, HOJE).conversa).toBeNull();
  });
});

describe("Nexo Demo: Agente Autônomo", () => {
  it("as compras são coerentes: o texto cita os preços dos dados, e só devolve acima do máximo", () => {
    for (const x of COMPRAS_AGENTE) {
      const passos = x.passos.map((p) => p.texto).join(" ").replace(/\s/g, " ");
      expect(itemDoCatalogo(x.item)?.fornecedores[x.fornecedor]).toBeTruthy();
      expect(FORNECEDORES.some((f) => f.id === x.fornecedor)).toBe(true);
      expect(passos).toContain(reais(x.precoCentavos).replace(/\s/g, " "));
      expect(x.precoCentavos > x.maximoCentavos).toBe(x.situacao === "devolvida");
      expect(passos).not.toMatch(/—|–/);
    }
  });

  it("a decisão é da pessoa, vale uma vez e sobrevive à requisição e ao recarregar", () => {
    expect(pendentesDoAgente(ESTADO_INICIAL).map((x) => x.id)).toEqual(["toner", "manutencao"]);
    const e = reduzir(ESTADO_INICIAL, { tipo: "decidirAgente", compra: "toner", decisao: "aprovada" });
    expect(situacaoDe(COMPRAS_AGENTE[0], e)).toBe("aprovada");
    expect(faseDe(e)).toBe("inicio");
    expect(reduzir(e, { tipo: "decidirAgente", compra: "toner", decisao: "reprovada" })).toBe(e);
    expect(reduzir(e, { tipo: "decidirAgente", compra: "luva", decisao: "aprovada" })).toBe(e);
    /* O "Desfazer" devolve só aquela compra à fila. */
    const duas = reduzir(e, { tipo: "decidirAgente", compra: "manutencao", decisao: "reprovada" });
    expect(reduzir(duas, { tipo: "desfazerAgente", compra: "manutencao" }).agente).toEqual({ toner: "aprovada" });
    const comRc = reduzir(e, { tipo: "abrirRc", form: { linhas: [{ texto: "luva", qtd: 5 }], urgencia: "Alta", necessarioAte: "2027-01-10", centro: CENTROS[0], justificativa: "" } });
    expect(comRc.agente).toEqual({ toner: "aprovada" });
    for (const x of [e, comRc]) expect(estadoGuardado(JSON.parse(JSON.stringify(x)))).toEqual(x);
    expect(estadoGuardado({ agente: { toner: "x", luva: "aprovada", manutencao: "reprovada" } }).agente).toEqual({ manutencao: "reprovada" });
  });
});

describe("Nexo Demo: o cubo do gasto e os relatórios", () => {
  const soma = (xs: readonly { centavos: number }[]) => xs.reduce((s, x) => s + x.centavos, 0);

  it("todas as listas de SPEND fecham no mesmo total, e o cubo respeita cada uma", () => {
    const total = soma(SPEND.categorias);
    expect([soma(SPEND.unidades), soma(SPEND.fornecedores), SPEND.meses.reduce((s, [, v]) => s + v, 0)]).toEqual([total, total, total]);
    const r = recortar();
    expect(r.total / total).toBeCloseTo(1, 6);
    expect(r.semCotacao / r.total).toBeCloseTo(SPEND.maverick, 3);
    for (const [d, lista] of [["categoria", SPEND.categorias], ["unidade", SPEND.unidades], ["fornecedor", SPEND.fornecedores]] as const) for (const x of lista) expect(r.por[d].find((f) => f.nome === x.nome)!.centavos / x.centavos).toBeCloseTo(1, 4);
    for (const [mes, v] of SPEND.meses) expect(r.por.mes.find((f) => f.nome === mes)!.centavos / v).toBeCloseTo(1, 4);
  });

  it("o filtro recorta os outros gráficos e deixa o próprio inteiro", () => {
    const r = recortar({ categoria: "Fretes" });
    expect(r.total / 28_610_000).toBeCloseTo(1, 4);
    expect(r.por.categoria).toHaveLength(SPEND.categorias.length);
    expect(soma(r.por.fornecedor) / r.total).toBeCloseTo(1, 6);
    expect(lider(r, "categoria", { categoria: "Fretes" }).nome).toBe("Fretes");
    expect(lider(recortar(), "fornecedor").nome).not.toBe(CAUDA);
  });

  it("o relatório entende recorte, formato e o que mostrar", () => {
    const s = nexoDemo.relatorios.sugestoes;
    const [exec, slides, ti, quem, manut] = s.map((x) => gerarRelatorio(x));
    expect(exec).toMatchObject({ formato: "painel", recorte: null });
    expect(slides.formato).toBe("slides");
    expect(slides.blocos).toHaveLength(4);
    expect(ti.recorte).toBe("TI e Equipamentos");
    expect(quem.blocos[0].titulo).toContain("Marina Prado");
    expect(manut).toMatchObject({ recorte: "Manutenção", blocos: [{ tipo: "numeros" }, { tipo: "barras" }, { tipo: "colunas" }] });
    expect(gerarRelatorio("gasto por mês", "slides").formato).toBe("slides");
    expect(gerarRelatorio("blá").blocos.length).toBeGreaterThan(1);
  });
});
