import { describe, expect, it } from "vitest";
import { acaoDoAdmin, normalizarCelular, pagoAteDaFatura, transicaoAssinatura, validarAssinatura } from "./regras";
import { permitir } from "./limite";

const ok = { nome: "Ana Silva", email: "Ana@Empresa.com.br", telefone: "(11) 98888-7777", cpf: "529.982.247-25", consentimento: true, compartilhamento: true };

describe("validarAssinatura", () => {
  it("aceita e normaliza", () => {
    const r = validarAssinatura(ok);
    expect(r).toEqual({ ok: true, dados: { nome: "Ana Silva", email: "ana@empresa.com.br", telefone: "11988887777", cpf: "52998224725" } });
  });
  it("exige consentimento de verdade", () => {
    expect(validarAssinatura({ ...ok, consentimento: "true" })).toEqual({ ok: false, motivo: "consentimento" });
    expect(validarAssinatura({ ...ok, compartilhamento: false })).toEqual({ ok: false, motivo: "compartilhamento" });
    expect(validarAssinatura({ ...ok, compartilhamento: undefined })).toEqual({ ok: false, motivo: "compartilhamento" });
  });
  it("recusa CPF inválido", () => {
    expect(validarAssinatura({ ...ok, cpf: "111.111.111-11" })).toEqual({ ok: false, motivo: "cpf" });
  });
});

describe("celular com +55 ou zero na frente (2026-12-20)", () => {
  const fone = (telefone: string) => {
    const r = validarAssinatura({ ...ok, telefone });
    return r.ok ? r.dados.telefone : r.motivo;
  };
  it("tira o +55 e o zero, deixa DDD + número", () => {
    expect(fone("+55 11 98888-7777")).toBe("11988887777");
    expect(fone("+55 (11) 3333-4444")).toBe("1133334444");
    expect(fone("5511988887777")).toBe("11988887777");
    expect(fone("011 98888-7777")).toBe("11988887777");
    expect(fone("0 11 3333-4444")).toBe("1133334444");
    expect(fone("+55 011 98888-7777")).toBe("11988887777");
  });
  it("DDD 55 (Rio Grande do Sul) não é confundido com o código do país", () => {
    expect(fone("(55) 99999-1234")).toBe("55999991234");
    expect(fone("+55 55 99999-1234")).toBe("55999991234");
    expect(normalizarCelular("55 3333-1234")).toBe("5533331234");
  });
  it("continua recusando número curto, longo demais e vazio", () => {
    expect(fone("98888-7777")).toBe("telefone");
    expect(fone("+55 98888-7777")).toBe("telefone");
    expect(fone("+55 11 98888-77770")).toBe("telefone");
    expect(fone("0000000000")).toBe("telefone");
    expect(fone("")).toBe("telefone");
    expect(validarAssinatura({ ...ok, telefone: 11988887777 })).toEqual({ ok: false, motivo: "telefone" });
  });
});

describe("transicaoAssinatura", () => {
  it("pagamento ativa e recupera atrasada, mas não reabre cancelada", () => {
    const t = transicaoAssinatura("PAYMENT_RECEIVED")!;
    expect(t.para).toBe("ativa");
    expect(t.de).toContain("atrasada");
    expect(t.de).not.toContain("cancelada");
  });
  it("contestação e estorno viram status próprios", () => {
    expect(transicaoAssinatura("PAYMENT_CHARGEBACK_REQUESTED")?.para).toBe("contestada");
    expect(transicaoAssinatura("PAYMENT_REFUNDED")?.para).toBe("estornada");
  });
  it("ignora evento que não interessa", () => {
    expect(transicaoAssinatura("PAYMENT_CREATED")).toBeNull();
  });
});

describe("pagoAteDaFatura", () => {
  it("vai ao mesmo dia do mês seguinte", () => {
    expect(pagoAteDaFatura("2026-10-14")).toBe("2026-11-14");
    expect(pagoAteDaFatura("2026-12-20")).toBe("2027-01-20");
  });
  it("não pula para março no fim de janeiro", () => {
    expect(pagoAteDaFatura("2027-01-31")).toBe("2027-02-28");
  });
});

describe("acaoDoAdmin", () => {
  const base = { status: "ativa" as const, pagoAte: "2026-11-14", acessoLiberadoEm: null, acessoRevogadoEm: null };
  it("pago e sem acesso: liberar", () => {
    expect(acaoDoAdmin(base, "2026-10-20")).toBe("liberar");
  });
  it("com acesso e mês pago vencido: revogar", () => {
    expect(acaoDoAdmin({ ...base, status: "atrasada", acessoLiberadoEm: new Date() }, "2026-11-20")).toBe("revogar");
  });
  it("cancelada com mês ainda pago: nada a fazer até acabar", () => {
    expect(acaoDoAdmin({ ...base, status: "cancelada", acessoLiberadoEm: new Date() }, "2026-10-20")).toBeNull();
  });
  it("contestada com acesso: revogar já", () => {
    expect(acaoDoAdmin({ ...base, status: "contestada", acessoLiberadoEm: new Date() }, "2026-10-20")).toBe("revogar");
  });
  it("revogado que pagou de novo: liberar outra vez", () => {
    expect(acaoDoAdmin({ ...base, acessoLiberadoEm: new Date("2026-09-01"), acessoRevogadoEm: new Date("2026-10-15") }, "2026-10-20")).toBe("liberar");
  });
  it("revogado e sem mês pago: nada a fazer", () => {
    expect(acaoDoAdmin({ ...base, status: "atrasada", pagoAte: "2026-10-01", acessoLiberadoEm: new Date("2026-09-01"), acessoRevogadoEm: new Date("2026-10-02") }, "2026-10-20")).toBeNull();
  });
  it("pendente: nada a fazer", () => {
    expect(acaoDoAdmin({ ...base, status: "pendente", pagoAte: null }, "2026-10-20")).toBeNull();
  });
});

describe("permitir", () => {
  it("barra a sexta tentativa na janela e libera depois", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 5; i++) expect(permitir("1.2.3.4", 5, 60_000, t0 + i)).toBe(true);
    expect(permitir("1.2.3.4", 5, 60_000, t0 + 10)).toBe(false);
    expect(permitir("1.2.3.4", 5, 60_000, t0 + 61_000)).toBe(true);
  });
});
