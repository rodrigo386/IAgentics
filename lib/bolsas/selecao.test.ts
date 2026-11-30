import { describe, expect, it } from "vitest";
import { dentroDasVagas, porOrdem, VAGAS } from "./selecao";

const l = (id: string, minuto: number) => ({ id, criadaEm: new Date(Date.UTC(2026, 10, 30, 12, minuto)) });

describe("ordem de chegada (2026-11-30)", () => {
  it("as primeiras pela hora levam as vagas, qualquer que seja a ordem da lista", () => {
    expect(porOrdem([l("c", 3), l("a", 1), l("d", 4), l("b", 2)], 2)).toEqual({ selecionar: ["a", "b"], demais: ["c", "d"] });
  });
  it("com menos inscritos que vagas, todos levam; sem vagas, ninguém", () => {
    expect(porOrdem([l("a", 1)], 50)).toEqual({ selecionar: ["a"], demais: [] });
    expect(porOrdem([l("a", 1)], 0)).toEqual({ selecionar: [], demais: ["a"] });
    expect(porOrdem([l("a", 1)], -2).selecionar).toEqual([]);
  });
  it("empate na mesma hora se resolve pelo id, sempre igual", () => {
    expect(porOrdem([l("z", 1), l("m", 1)], 1).selecionar).toEqual(["m"]);
  });
  it("a 50ª ainda leva, a 51ª não", () => {
    expect(VAGAS).toBe(50);
    expect([dentroDasVagas(1), dentroDasVagas(50), dentroDasVagas(51), dentroDasVagas(0)]).toEqual([true, true, false, false]);
  });
});
