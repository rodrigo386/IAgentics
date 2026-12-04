import { describe, expect, it } from 'vitest';
import { buscarDemo } from './demo';
import type { BuscaInput } from './types';

const input: BuscaInput = {
  produto: 'Parafuso sextavado M8 zincado', uf: 'SP', municipio: 'Jundiaí', valor: 10000,
  tipos: { fabricantes: true, distribuidores: true }, incluirMicro: false,
};

describe('busca de demonstração', () => {
  it('libera 5 sem cadastro e mascara a prévia bloqueada', () => {
    const r = buscarDemo(input, 5);
    const liberados = r.fornecedores.filter(f => !f.bloqueado);
    const bloqueados = r.fornecedores.filter(f => f.bloqueado);
    expect(liberados).toHaveLength(5);
    expect(bloqueados.length).toBeGreaterThan(0);
    for (const b of bloqueados) { expect(b.razaoSocial).toBe(''); expect(b.contato).toBeUndefined(); }
    for (const l of liberados) expect(l.contato).toBeUndefined();
  });

  it('ordena por score decrescente e respeita filtro de porte', () => {
    const r = buscarDemo(input, 25);
    const scores = r.fornecedores.filter(f => !f.bloqueado).map(f => f.score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    expect(r.fornecedores.some(f => f.porte === 'ME' || f.regime === 'mei')).toBe(false);
  });

  it('com cadastro mostra contato só de quem não é empresário individual', () => {
    const r = buscarDemo({ ...input, incluirMicro: true }, 25);
    expect(r.fornecedores.filter(f => f.regime === 'mei').every(f => !f.contato)).toBe(true);
  });

  it('só distribuidores quando fabricantes desmarcado', () => {
    const r = buscarDemo({ ...input, tipos: { fabricantes: false, distribuidores: true } }, 25);
    expect(r.fornecedores.every(f => f.papel !== 'fabricante')).toBe(true);
  });

  it('CNPJs de demonstração usam filial 0000 (inexistente)', () => {
    const r = buscarDemo(input, 25);
    expect(r.fornecedores.filter(f => !f.bloqueado).every(f => f.cnpj.slice(8, 12) === '0000')).toBe(true);
  });
});
