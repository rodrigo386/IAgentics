/**
 * Seleção do Desafio Prova Real (painel /admin/bolsas). Pura, para os testes
 * cobrirem sem banco.
 *
 * Desde 2026-11-30 as bolsas vão para as 50 PRIMEIRAS inscrições válidas,
 * pela ordem de chegada (pedido do Rodrigo: "dar as bolsas a 50 primeiras
 * inscricoes"; o sorteio, pensado no mesmo dia, pediria autorização da SPA).
 * Saiu a régua de quatro critérios com notas; as colunas da avaliação ficam
 * no banco (migração 0017), sem uso.
 */
export const VAGAS = 50;

/** Dentro das vagas pela ordem de chegada: `posicao` é 1 para a primeira. */
export function dentroDasVagas(posicao: number): boolean {
  return posicao >= 1 && posicao <= VAGAS;
}

type Linha = { id: string; criadaEm: Date };

/**
 * As `vagas` primeiras pela hora de chegada (o id fecha o empate, que no
 * banco é de microssegundos); o resto fica de fora.
 */
export function porOrdem(linhas: Linha[], vagas: number): { selecionar: string[]; demais: string[] } {
  const v = [...linhas].sort((a, b) => a.criadaEm.getTime() - b.criadaEm.getTime() || a.id.localeCompare(b.id));
  const k = Math.max(0, Math.min(vagas, v.length));
  return { selecionar: v.slice(0, k).map((l) => l.id), demais: v.slice(k).map((l) => l.id) };
}
