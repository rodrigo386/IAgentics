import { describe, expect, it } from "vitest";
import { comprarTemNexo as t, nexoPage } from "@/lib/content";
import { ALCADAS, CATALOGO } from "@/lib/nexo-demo/dados";
import { alcadaDe, CRITERIOS, ler, menorPreco, posicoes, reais, resumir, simular, type Simulacao } from "./motor";

const EXEMPLOS = [t.dentro.exemplo, ...t.dentro.exemplos];
const trechos = (texto: string) => Object.fromEntries(ler(texto).marcas.map((m) => [m.campo, texto.slice(m.ini, m.fim)]));
const cotar = (texto: string): Simulacao => {
  const r = simular(texto);
  if (!r.ok) throw new Error(`devia cotar: ${texto} (${r.falta})`);
  return r.simulacao;
};

describe("ler: a triagem do texto livre", () => {
  it("acha quantidade, item, para quem e prazo no pedido de exemplo", () => {
    expect(trechos("40 notebooks para o time de vendas, até dia 20")).toEqual({ quantidade: "40", item: "notebooks", para: "time de vendas", prazo: "dia 20" });
  });

  it("não confunde medida, data ou nome de produto com quantidade", () => {
    expect(ler("Notebook de 14 polegadas até dia 20").quantidade).toBeNull();
    expect(ler("30 notebooks de 14 polegadas com 32 GB").quantidade).toBe(30);
    expect(ler("60 caixas de papel A4").quantidade).toBe(60);
    expect(ler("Vigilância, posto 24 horas, por 12 meses").quantidade).toBe(12);
    expect(ler("2 turmas de treinamento NR-35").quantidade).toBe(2);
    expect(ler("1.200 pares de luva").quantidade).toBe(1200);
  });

  it("lê número por extenso junto do item, e só junto dele", () => {
    expect(ler("Preciso de duas cadeiras").quantidade).toBe(2);
    expect(ler("Cadeira para um colega").quantidade).toBeNull();
  });

  it("frete guarda origem e destino no item, e não como \"para quem\"", () => {
    expect(trechos("6 fretes de SP para MG, até sexta")).toEqual({ quantidade: "6", item: "fretes de SP para MG", prazo: "sexta" });
  });

  it("ignora acento e caixa, e as marcas apontam para o texto original", () => {
    expect(trechos("12 meses de MANUTENÇÃO de empilhadeira para a logística")).toMatchObject({ item: "MANUTENÇÃO de empilhadeira", para: "logística" });
  });

  it("as marcas saem em ordem e nunca se sobrepõem", () => {
    for (const texto of [...EXEMPLOS, "luva luva 10 até até", "para para 3 notebooks em 10 dias", ""]) {
      const { marcas } = ler(texto);
      marcas.forEach((m, i) => {
        expect(m.fim).toBeGreaterThan(m.ini);
        if (i) expect(m.ini).toBeGreaterThanOrEqual(marcas[i - 1].fim);
      });
    }
  });
});

describe("simular", () => {
  it("diz o que faltou quando não dá para cotar", () => {
    expect(simular("quero comprar uma coisa urgente")).toMatchObject({ ok: false, falta: "item" });
    expect(simular("notebooks para vendas")).toMatchObject({ ok: false, falta: "quantidade" });
    expect(simular("")).toMatchObject({ ok: false, falta: "item" });
  });

  it("todo exemplo da página é um pedido que dá para cotar", () => {
    for (const texto of EXEMPLOS) expect(simular(texto).ok, texto).toBe(true);
  });

  it("as contas batem ao centavo com o catálogo do Nexo Demo", () => {
    const { propostas, convidados } = cotar("40 notebooks");
    expect(convidados).toHaveLength(4);
    expect(propostas.map((p) => [p.curto, p.unitario])).toEqual([["Alfa", 696_960], ["Horizonte", 678_240], ["Prisma", 745_200]]);
    expect(menorPreco(propostas)).toMatchObject({ curto: "Horizonte", total: 27_129_600 });
  });

  it("qualquer item do catálogo recebe ao menos duas propostas, e quem não trabalha com ele não é convidado", () => {
    for (const item of CATALOGO) {
      const s = cotar(`5 ${item.chaves[0]}`);
      expect(s.item.id).toBe(item.id);
      expect(s.propostas.length, item.id).toBeGreaterThanOrEqual(2);
      expect(s.convidados.every((f) => item.fornecedores[f.id] && f.curto)).toBe(true);
      expect(s.propostas.some((p) => p.id === item.naoResponde)).toBe(false);
    }
  });
});

describe("posicoes: a largura do nome na comparação", () => {
  const { propostas } = cotar("40 notebooks");
  const frente = (c: (typeof CRITERIOS)[number]) => {
    const p = posicoes(propostas, c);
    return propostas.find((x) => p[x.id].lugar === 0)!.curto;
  };

  it("o critério muda quem fica na frente", () => {
    expect(CRITERIOS.map(frente)).toEqual(["Horizonte", "Prisma", "Prisma"]);
  });

  it("a melhor tem força 1, a pior tem 0, e cada uma ocupa um lugar", () => {
    for (const item of CATALOGO) {
      const s = cotar(`5 ${item.chaves[0]}`);
      for (const c of CRITERIOS) {
        const p = Object.values(posicoes(s.propostas, c)).sort((a, b) => a.lugar - b.lugar);
        expect(p.map((x) => x.lugar)).toEqual(p.map((_, i) => i));
        expect(p[0].forca).toBe(1);
        expect([0, 1]).toContain(p.at(-1)!.forca); // 1 só quando todas empatam
        for (let i = 1; i < p.length; i++) expect(p[i].forca).toBeLessThanOrEqual(p[i - 1].forca);
      }
    }
  });

  it("no empate, ganha o menor preço", () => {
    const caro = { ...propostas[0], id: "caro", total: propostas[0].total + 1 };
    const p = posicoes([caro, propostas[0]], "prazo");
    expect(p[propostas[0].id]).toEqual({ lugar: 0, forca: 1 });
    expect(p.caro).toEqual({ lugar: 1, forca: 1 });
  });
});

describe("valores e frases", () => {
  it("cada valor cai na alçada dele, inclusive na divisa", () => {
    expect([1_000_000, 1_000_001, 10_000_000, 10_000_001].map(alcadaDe)).toEqual([0, 1, 1, 2]);
    expect(t.aprovar.alcada).toHaveLength(ALCADAS.length);
  });

  it("reais sem centavos só em valor cheio", () => {
    expect(reais(27_129_600).replace(/\s/g, " ")).toBe("R$ 271.296");
    expect(reais(1_810).replace(/\s/g, " ")).toBe("R$ 18,10");
  });

  it("o resumo do pedido entra no meio de uma frase", () => {
    expect(EXEMPLOS.map((e) => resumir(cotar(e)))).toEqual(["40 notebooks", "400 pares de luva nitrílica", "limpeza predial por 12 meses", "6 fretes de SP para MG"]);
  });
});

describe("a copy da página", () => {
  /* Todos os textos, inclusive os que são montados por função. */
  const textos: string[] = [];
  const juntar = (v: unknown): void => {
    if (typeof v === "string") textos.push(v);
    else if (typeof v === "function") textos.push(String(v(2, 4)));
    else if (v && typeof v === "object") Object.values(v).forEach(juntar);
  };
  juntar(t);

  it("a mesma manchete conta as duas frases", () => {
    const { comprar, planilha, e, email, nao, tem, ne, o } = t.fora.partes;
    expect(`${comprar} ${planilha} ${e} ${email} ${nao} ${tem} ${ne}x${o}`).toBe(t.fora.titulo);
    expect(`${t.dentro.titulo.comprar} ${t.dentro.titulo.tem} ${t.dentro.titulo.ne}x${t.dentro.titulo.o}`).toBe(t.dentro.lido);
  });

  it("segue as regras de texto do site", () => {
    const proibido = /[—–]|\b(alavanc\w*|robust\w*|de ponta|divisor de águas|vale ressaltar|nesse sentido|em um mundo cada vez mais|jornada|destravar|única|único fornecedor)\b|não é .{1,40}, é /i;
    for (const texto of textos) expect(texto).not.toMatch(proibido);
  });

  it("não nomeia concorrente, nem o programa de planilha de um parceiro, nem o que saiu do site", () => {
    for (const texto of textos) expect(texto).not.toMatch(/\b(GEP|Coupa|Ariba|Mercado Eletrônico|Nimbi|Excel|Outlook|NVIDIA|Google|ISO|Desk ?Manager)\b|parceira (da )?Anthropic|NEXO|IAGENTICS/);
  });

  it("as perguntas escolhidas existem na FAQ do Nexo", () => {
    const publicadas = nexoPage.faq.itens.map((i) => i.pergunta);
    for (const p of t.perguntas.escolhidas) expect(publicadas).toContain(p);
  });
});
