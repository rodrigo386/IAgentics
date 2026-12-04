import { describe, expect, it } from 'vitest';
import { calcularScore, type EntradaScore } from './score';

const base: EntradaScore = {
  aderenciaPrincipal: true, relevancia: 1, municipioPedido: true, mesmoMunicipio: true, anos: 20,
  capitalSocial: 50_000_000, porte: 'DEMAIS', matriz: true, regime: 'regular', sancionado: false,
};

describe('calcularScore', () => {
  it('fornecedor ideal chega a 100 e os motivos somam o score', () => {
    const r = calcularScore(base);
    expect(r.score).toBe(100);
    expect(r.motivos.reduce((s, m) => s + m.pontos, 0)).toBe(100);
  });

  it('atividade principal vale mais que secundária', () => {
    expect(calcularScore(base).score).toBeGreaterThan(calcularScore({ ...base, aderenciaPrincipal: false }).score);
  });

  it('Simples perde pontos tributários', () => {
    expect(calcularScore({ ...base, regime: 'simples' }).score).toBe(93);
  });

  it('sanção limita o score a 15', () => {
    expect(calcularScore({ ...base, sancionado: true }).score).toBeLessThanOrEqual(15);
  });

  it('score fica entre 0 e 100 em casos extremos', () => {
    const r = calcularScore({ ...base, relevancia: 0, anos: 0, capitalSocial: 0, porte: 'ME', matriz: false, regime: 'mei', mesmoMunicipio: false });
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });
});
