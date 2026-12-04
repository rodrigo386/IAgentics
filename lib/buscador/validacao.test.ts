import { describe, expect, it } from "vitest";
import { lerClassificacao, lerRfq, validarBusca, validarLead, validarRfq } from "./validacao";
import { TRIBUTOS_2027 } from "./config";
import { aliquotasDoAno } from "@/lib/reforma";

const busca = { produto: "Parafuso sextavado M8", uf: "sp", tipos: { fabricantes: true, distribuidores: false }, incluirMicro: false };

describe("validação da busca", () => {
  it("aceita o mínimo, põe a UF em maiúscula e corta texto longo", () => {
    const v = validarBusca({ ...busca, produto: "x".repeat(500) });
    expect(v.ok && v.valor.uf).toBe("SP");
    expect(v.ok && v.valor.produto.length).toBe(300);
  });
  it("recusa item curto, UF inexistente e nenhum tipo marcado", () => {
    expect(validarBusca({ ...busca, produto: "ab" })).toMatchObject({ ok: false });
    expect(validarBusca({ ...busca, uf: "XX" })).toMatchObject({ ok: false, erro: "Escolha o estado." });
    expect(validarBusca({ ...busca, tipos: { fabricantes: false, distribuidores: false } })).toMatchObject({ ok: false });
    expect(validarBusca(null)).toMatchObject({ ok: false });
  });
  it("ignora valor absurdo e código fora do formato", () => {
    const v = validarBusca({ ...busca, valor: -5, codigoConfirmado: "12ab" });
    expect(v.ok && v.valor.valor).toBeUndefined();
    expect(v.ok && v.valor.codigoConfirmado).toBeUndefined();
    const w = validarBusca({ ...busca, codigoConfirmado: "73181500" });
    expect(w.ok && w.valor.codigoConfirmado).toBe("73181500");
  });
});

describe("validação do cadastro", () => {
  const lead = { nome: "Ana Souza", email: "Ana@Empresa.com.br", empresa: "Empresa", consentimento: true };
  it("aceita e-mail corporativo, em minúscula", () => {
    const v = validarLead(lead);
    expect(v.ok && v.valor.email).toBe("ana@empresa.com.br");
  });
  it("recusa e-mail pessoal, sem consentimento e e-mail inválido", () => {
    expect(validarLead({ ...lead, email: "ana@gmail.com" })).toMatchObject({ ok: false, erro: "Use seu e-mail corporativo." });
    expect(validarLead({ ...lead, consentimento: false })).toMatchObject({ ok: false });
    expect(validarLead({ ...lead, email: "ana@" })).toMatchObject({ ok: false });
    expect(validarLead({ ...lead, consentimento: "true" })).toMatchObject({ ok: false });
  });
});

describe("validação da RFQ e da saída da MIA", () => {
  const f = { razaoSocial: "Alfa", regime: "regular", papel: "fabricante" };
  it("exige de 1 a 25 fornecedores com regime e papel válidos", () => {
    expect(validarRfq({ produto: "Parafuso", fornecedores: [f] }).ok).toBe(true);
    expect(validarRfq({ produto: "Parafuso", fornecedores: [] })).toMatchObject({ ok: false });
    expect(validarRfq({ produto: "Parafuso", fornecedores: [{ ...f, regime: "x" }] })).toMatchObject({ ok: false });
    expect(validarRfq({ produto: "Parafuso", fornecedores: Array(26).fill(f) })).toMatchObject({ ok: false });
  });
  it("a saída da MIA fora do formato vira null, nunca quebra", () => {
    expect(lerClassificacao({ atividades: [] })).toBeNull();
    expect(lerClassificacao("lixo")).toBeNull();
    expect(lerClassificacao({ atividades: [{ cnae: "2599399", relevancia: 7 }] })?.atividades[0].relevancia).toBe(1);
    expect(lerRfq({ assunto: "a" })).toBeNull();
    expect(lerRfq({ assunto: "a", corpo: "b", checklist: ["c", 3] })?.checklist).toEqual(["c"]);
  });
});

describe("alíquotas", () => {
  it("são as mesmas das calculadoras de custo líquido e de ICMS", () => {
    const a = aliquotasDoAno(2027);
    expect(TRIBUTOS_2027.aliquotaCbs).toBeCloseTo(a.cbs / 100, 6);
    expect(TRIBUTOS_2027.aliquotaIbs).toBeCloseTo(a.ibs / 100, 6);
  });
});
