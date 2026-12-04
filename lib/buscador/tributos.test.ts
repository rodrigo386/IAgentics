import { describe, expect, it } from 'vitest';
import { calcularTributos } from './tributos';

const p = { aliquotaCbs: 0.0911, aliquotaIbs: 0.001, creditoSimplesPct: 0.01 };

describe('calcularTributos', () => {
  it('regime regular: crédito é o tributo por fora contido no valor total', () => {
    const r = calcularTributos(10000, p);
    const t = 0.0921;
    expect(r.regimes.regular.credito).toBeCloseTo((10000 * t) / (1 + t), 1);
    expect(r.regimes.regular.custoLiquido + r.regimes.regular.credito).toBeCloseTo(10000, 1);
  });

  it('Simples no DAS: crédito limitado e crédito perdido coerente', () => {
    const r = calcularTributos(10000, p);
    expect(r.regimes.simples.credito).toBe(100);
    expect(r.regimes.simples.creditoPerdido).toBeCloseTo(r.regimes.regular.credito - 100, 1);
  });

  it('desconto de empate iguala o custo líquido do regular', () => {
    const r = calcularTributos(10000, p);
    const precoComDesconto = 10000 * (1 - r.regimes.simples.descontoEmpate);
    const liquido = precoComDesconto * (1 - p.creditoSimplesPct);
    expect(liquido).toBeCloseTo(r.regimes.regular.custoLiquido, 0);
  });

  it('Simples por fora tem o mesmo custo do regular', () => {
    const r = calcularTributos(5000, p);
    expect(r.regimes.simplesPorFora).toEqual(r.regimes.regular);
  });

  it('sem valor usa R$ 10.000', () => {
    expect(calcularTributos(0, p).valor).toBe(10000);
  });
});
