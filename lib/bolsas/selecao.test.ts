import { describe, expect, it } from "vitest";
import { aleatorioSeguro, sortear } from "./selecao";

const ids = Array.from({ length: 10 }, (_, i) => `i${i}`);

describe("sorteio das bolsas (2026-11-30)", () => {
  it("separa exatamente as vagas, sem repetir nem perder ninguém", () => {
    const { sorteados, demais } = sortear(ids, 4);
    expect(sorteados).toHaveLength(4);
    expect(demais).toHaveLength(6);
    expect([...sorteados, ...demais].sort()).toEqual([...ids].sort());
  });
  it("com menos inscritos que vagas, todos são sorteados", () => {
    expect(sortear(ids.slice(0, 3), 50)).toEqual({ sorteados: expect.arrayContaining(ids.slice(0, 3)), demais: [] });
  });
  it("sem vagas, ninguém é sorteado", () => {
    expect(sortear(ids, 0).sorteados).toEqual([]);
    expect(sortear(ids, -3).sorteados).toEqual([]);
  });
  it("o resultado depende só do acaso, não da ordem de inscrição", () => {
    // Aleatório que sempre devolve 0: Fisher-Yates leva o último ao começo.
    expect(sortear(["a", "b", "c"], 1, () => 0).sorteados).toEqual(["b"]);
  });
  it("o gerador fica no intervalo e cobre todos os valores", () => {
    const vistos = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      const n = aleatorioSeguro(7);
      expect(n >= 0 && n < 7).toBe(true);
      vistos.add(n);
    }
    expect(vistos.size).toBe(7);
  });
  it("cada inscrito tem a mesma chance (aproximada em 20 mil sorteios)", () => {
    const vezes: Record<string, number> = {};
    for (let i = 0; i < 20000; i++) for (const s of sortear(ids, 2).sorteados) vezes[s] = (vezes[s] ?? 0) + 1;
    // Esperado: 20000 × 2 / 10 = 4000 por pessoa.
    for (const id of ids) expect(Math.abs(vezes[id] - 4000)).toBeLessThan(300);
  });
});
