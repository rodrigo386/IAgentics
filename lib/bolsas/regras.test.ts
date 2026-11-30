import { describe, expect, it } from "vitest";
import { bolsas, PRECO_FUNDADOR, PRECO_MENSAL } from "@/lib/content";
import { VALOR_ASSINATURA_CENTAVOS } from "@/lib/assinatura/regras";
import {
  faseDasInscricoes,
  descontoFundador,
  VALOR_FUNDADOR_CENTAVOS,
  normalizarInstagram,
  normalizarLinkedin,
  novoToken,
  EPROCS,
  EPROC_OUTRO_MAX,
  validarInscricao,
} from "./regras";

const base = { email: "Ana@Empresa.com", eproc: "coupa", regulamento: true };

describe("janela das inscrições", () => {
  it("abre em 23/11 e fecha às 23h59 de 05/12, horário de SP", () => {
    expect(faseDasInscricoes(new Date("2026-11-22T23:59:00-03:00"))).toBe("antes");
    expect(faseDasInscricoes(new Date("2026-11-23T00:00:00-03:00"))).toBe("abertas");
    expect(faseDasInscricoes(new Date("2026-12-05T23:59:00-03:00"))).toBe("abertas");
    // 00h30 de 06/12 em SP já é 03h30 em UTC: encerrada nos dois relógios.
    expect(faseDasInscricoes(new Date("2026-12-06T03:30:00Z"))).toBe("encerradas");
  });
  it("as datas escritas na página batem com as do servidor", () => {
    expect(bolsas.etapas.itens[0].quando).toBe("23 de novembro a 5 de dezembro");
    expect(bolsas.capa.fatos[2].valor).toBe("05/12");
    expect(bolsas.fases.antes).toContain("23 de novembro");
    expect(bolsas.fases.encerradas).toContain("5 de dezembro");
  });
});

describe("validarInscricao (desde 2026-11-30)", () => {
  it("só o e-mail, o E-Proc e o aceite do regulamento", () => {
    expect(validarInscricao(base)).toEqual({ ok: true, dados: { email: "ana@empresa.com", eproc: "coupa", eprocOutro: null, contatoComercial: false } });
    expect(validarInscricao({ ...base, contatoComercial: true })).toMatchObject({ ok: true, dados: { contatoComercial: true } });
  });
  it("recusa e-mail inválido, E-Proc fora da lista e regulamento sem aceite", () => {
    expect(validarInscricao({ ...base, email: "" })).toEqual({ ok: false, motivo: "email" });
    expect(validarInscricao({ ...base, email: "ana@" })).toEqual({ ok: false, motivo: "email" });
    expect(validarInscricao({ ...base, eproc: undefined })).toEqual({ ok: false, motivo: "eproc" });
    expect(validarInscricao({ ...base, eproc: "sap" })).toEqual({ ok: false, motivo: "eproc" });
    expect(validarInscricao({ ...base, regulamento: "on" })).toEqual({ ok: false, motivo: "regulamento" });
  });
  it("em Outro, o nome é obrigatório e é guardado; nas outras opções, é ignorado", () => {
    expect(validarInscricao({ ...base, eproc: "outro", eprocOutro: "  " })).toEqual({ ok: false, motivo: "eprocOutro" });
    const outro = validarInscricao({ ...base, eproc: "outro", eprocOutro: " Paradigma " + "x".repeat(100) });
    expect(outro.ok && outro.dados.eprocOutro).toBe(("Paradigma " + "x".repeat(100)).slice(0, EPROC_OUTRO_MAX));
    const coupa = validarInscricao({ ...base, eprocOutro: "Paradigma" });
    expect(coupa.ok && coupa.dados.eprocOutro).toBeNull();
  });
  it("as opções da página são as do servidor, na mesma ordem", () => {
    expect(Object.keys(bolsas.formulario.eproc.opcoes)).toEqual([...EPROCS]);
  });
});

describe("perfis", () => {
  it("instagram por @, nome ou endereço", () => {
    expect(normalizarInstagram("ana_b")).toBe("https://www.instagram.com/ana_b");
    expect(normalizarInstagram("https://instagram.com/ana_b/?hl=pt")).toBe("https://www.instagram.com/ana_b");
    expect(normalizarInstagram("https://evil.com/instagram.com/x")).toBeNull();
    expect(normalizarInstagram("instagram.com/@ana_b")).toBe("https://www.instagram.com/ana_b");
    expect(normalizarInstagram("https://www.instagram.com/ana_b/reels/")).toBe("https://www.instagram.com/ana_b");
    expect(normalizarInstagram("https://www.instagram.com/p/ABC123/")).toBeNull();
    expect(normalizarInstagram("Ana Souza")).toBeNull();
  });
  it("linkedin só perfil ou página", () => {
    expect(normalizarLinkedin("https://br.linkedin.com/in/joao")).toBe("https://www.linkedin.com/in/joao");
    expect(normalizarLinkedin("https://www.linkedin.com/feed/")).toBeNull();
    expect(normalizarLinkedin("https://www.linkedin.com/in/joao/details/experience/")).toBe("https://www.linkedin.com/in/joao");
  });
  it("linkedin pelo nome de usuário sozinho (2026-11-27)", () => {
    expect(normalizarLinkedin("ana-souza")).toBe("https://www.linkedin.com/in/ana-souza");
    expect(normalizarLinkedin("in/ana-souza/")).toBe("https://www.linkedin.com/in/ana-souza");
    expect(normalizarLinkedin("joão-silva-123")).toBe("https://www.linkedin.com/in/joão-silva-123");
    expect(normalizarLinkedin("Ana Souza")).toBeNull();
    expect(normalizarLinkedin("https://evil.com/in/ana")).toBeNull();
  });
});

describe("token e textos", () => {
  it("token tem 43 caracteres base64url e não se repete", () => {
    const a = novoToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(a).not.toBe(novoToken());
  });
  it("sem travessão nos textos (regra de texto do site)", () => {
    expect(JSON.stringify(bolsas)).not.toMatch(/[—–]/);
  });
  it("o perfil da Academy é o do mapa da campanha", () => {
    expect(bolsas.ordem.instagram.handle).toBe("@iagenticsacademy");
    expect(bolsas.ordem.instagram.url).toBe("https://www.instagram.com/iagenticsacademy");
  });
  it("a página e o regulamento falam da ordem de chegada; sorteio só para dizer que não há", () => {
    const texto = JSON.stringify(bolsas);
    expect(texto).not.toMatch(/sortead|sorteia|chances|quatro critérios|publicar o post|#publi/);
    expect(texto.match(/sorteio/gi)).toEqual(["sorteio"]); // "Não há sorteio, compra nem pagamento"
    expect(bolsas.regulamento.map((r) => r.titulo)).toContain("4. Ordem de inscrição");
  });
});

describe("preço de fundador", () => {
  const reais = (c: number) => `R$ ${(c / 100).toFixed(2).replace(".", ",")}`;
  it("o texto da página bate com o valor do servidor, e o desconto é 40%", () => {
    expect(PRECO_FUNDADOR).toBe(reais(VALOR_FUNDADOR_CENTAVOS));
    expect(PRECO_MENSAL).toBe(reais(VALOR_ASSINATURA_CENTAVOS));
    expect(descontoFundador(VALOR_ASSINATURA_CENTAVOS)).toBe(40);
  });
});
