/**
 * Seleção do Desafio Prova Real (painel /admin/bolsas). Pura, para os testes
 * cobrirem sem banco.
 *
 * Desde 2026-11-30 as bolsas são SORTEADAS entre todos os inscritos (pedido
 * do Rodrigo: "vamos reduzir a fricção e faremos o sorteio das bolsas"). Saiu
 * a régua de quatro critérios com notas; as colunas da avaliação ficam no
 * banco (migração 0017), sem uso.
 */
export const VAGAS = 50;

/** Inteiro uniforme em [0, n), do gerador criptográfico, sem viés de módulo. */
export function aleatorioSeguro(n: number): number {
  const limite = Math.floor(0x1_0000_0000 / n) * n;
  const b = new Uint32Array(1);
  do crypto.getRandomValues(b);
  while (b[0] >= limite);
  return b[0] % n;
}

/**
 * Embaralha (Fisher-Yates) e separa as `vagas` primeiras. `aleatorio(n)`
 * devolve um inteiro em [0, n); os testes passam um determinístico.
 */
export function sortear(ids: string[], vagas: number, aleatorio: (n: number) => number = aleatorioSeguro): { sorteados: string[]; demais: string[] } {
  const v = [...ids];
  for (let i = v.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1);
    [v[i], v[j]] = [v[j], v[i]];
  }
  const k = Math.max(0, Math.min(vagas, v.length));
  return { sorteados: v.slice(0, k), demais: v.slice(k) };
}
