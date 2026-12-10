import { describe, expect, it } from "vitest";
import { bolsas, cursos, reforma } from "./content";
import { nexoDemo } from "./nexo-demo/textos";
import { admin } from "./content-admin";
import { CAMPOS_BOLSAS, CAMPOS_CURSOS, MOTIVOS_CURSOS, CAMPOS_DEMO, EVENTOS_BOLSAS, EVENTOS_DEMO, MOTIVOS_DEMO, EVENTOS_CURSOS, EVENTOS_REFORMA, eventoValido, MOTIVOS_BOLSAS, MOTIVOS_REFORMA } from "./eventos";

describe("eventoValido", () => {
  it("aceita só a lista fechada", () => {
    expect(eventoValido("cta_topo")).toBe(true);
    expect(eventoValido("formulario_ok")).toBe(true);
    expect(eventoValido("bolsas_formulario_ok")).toBe(true);
    expect(eventoValido("bolsas_bloqueio_problema")).toBe(true);
    expect(eventoValido("bolsas_erro_email")).toBe(true);
    expect(eventoValido("bolsas_erro_inventado")).toBe(false);
    expect(eventoValido("qualquer_coisa")).toBe(false);
    expect(eventoValido(42)).toBe(false);
    expect(eventoValido(undefined)).toBe(false);
  });
});

describe("eventos da /bolsas (2026-11-23)", () => {
  it("os motivos medidos são os motivos que o formulário sabe explicar", () => {
    expect([...MOTIVOS_BOLSAS].sort()).toEqual(Object.keys(bolsas.formulario.erros).sort());
  });
  it("todo campo medido tem rótulo no painel", () => {
    for (const c of CAMPOS_BOLSAS) expect(admin.bolsas.dentro.bloqueios.campos[c]).toBeTruthy();
  });
  it("as etapas dos painéis só usam eventos da própria página", () => {
    const daBolsas = admin.bolsas.dentro.etapas.flatMap((e) => e.eventos);
    expect(daBolsas.every((e) => (EVENTOS_BOLSAS as readonly string[]).includes(e))).toBe(true);
    expect(EVENTOS_CURSOS.some((e) => e.startsWith("bolsas_"))).toBe(false);
  });
});

describe("eventos da calculadora da Reforma (2026-11-27)", () => {
  it("são aceitos pelo endpoint e têm prefixo próprio", () => {
    expect(eventoValido("reforma_calculo")).toBe(true);
    expect(eventoValido("reforma_erro_email")).toBe(true);
    expect(eventoValido("reforma_erro_empresa")).toBe(false);
    expect(EVENTOS_REFORMA.every((e) => e.startsWith("reforma_"))).toBe(true);
    expect(EVENTOS_CURSOS.some((e) => e.startsWith("reforma_"))).toBe(false);
  });
  it("os motivos medidos são mensagens que o formulário sabe mostrar", () => {
    for (const m of MOTIVOS_REFORMA) expect(reforma.lead.erros[m], m).toBeTruthy();
  });
});

describe("eventos do Nexo Demo (2026-12-03)", () => {
  it("são aceitos pelo endpoint e têm prefixo próprio", () => {
    expect(eventoValido("demo_formulario_ok")).toBe(true);
    expect(eventoValido("demo_bloqueio_linkedin")).toBe(true);
    expect(eventoValido("demo_erro_inventado")).toBe(false);
    expect(EVENTOS_DEMO.every((e) => e.startsWith("demo_"))).toBe(true);
  });
  it("os motivos medidos são os motivos que o cadastro sabe explicar", () => {
    // "linkedin" ficou na lista só pelo histórico: o campo virou opcional em 2026-12-10 e não há mais recusa por ele.
    const medidos = [...MOTIVOS_DEMO].filter((m) => m !== "linkedin");
    expect(medidos.sort()).toEqual(Object.keys(nexoDemo.formulario.erros).sort());
  });
  it("todo campo medido tem rótulo no painel e todo evento do painel é da demo", () => {
    for (const c of CAMPOS_DEMO) expect(admin.nexoDemo.dentro.bloqueios.campos[c]).toBeTruthy();
    const usados = [...admin.nexoDemo.dentro.etapas.flatMap((e) => e.eventos), ...admin.nexoDemo.dentro.outros.itens.map((x) => x.evento)];
    expect(usados.every((e) => (EVENTOS_DEMO as readonly string[]).includes(e))).toBe(true);
  });
});

describe("eventos por campo do formulário da /cursos (2026-12-10)", () => {
  it("são aceitos pelo endpoint e ficam na lista da /cursos", () => {
    expect(eventoValido("formulario_campo_cpf")).toBe(true);
    expect(eventoValido("formulario_bloqueio_consentimento")).toBe(true);
    expect(eventoValido("formulario_erro_cpf")).toBe(true);
    expect(eventoValido("formulario_erro_inventado")).toBe(false);
    expect(EVENTOS_CURSOS.some((e) => e.startsWith("bolsas_") || e.startsWith("demo_") || e.startsWith("reforma_"))).toBe(false);
  });
  it("os motivos medidos são os motivos que o formulário sabe explicar", () => {
    expect([...MOTIVOS_CURSOS].sort()).toEqual(Object.keys(cursos.assinatura.formulario.erros).sort());
  });
  it("todo campo medido tem rótulo no painel", () => {
    for (const c of CAMPOS_CURSOS) expect(admin.cursos.interno.campos[c], c).toBeTruthy();
  });
});
