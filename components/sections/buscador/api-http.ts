import type { BuscadorApi } from '@/lib/buscador/types';

async function post<T>(url: string, corpo: unknown): Promise<T> {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.erro ?? 'Algo deu errado. Tente de novo.');
  return json as T;
}

/** Cliente HTTP para as rotas /api/* do site. */
export function criarApiHttp(base = ''): BuscadorApi {
  return {
    podeBaixarArquivo: true,
    buscar: i => post(`${base}/api/buscador/fornecedores`, i),
    cadastrar: l => post(`${base}/api/buscador/leads`, l),
    rfq: i => post(`${base}/api/buscador/rfq`, i),
    async municipios(uf) {
      const r = await fetch(`${base}/api/buscador/municipios?uf=${encodeURIComponent(uf)}`);
      return r.ok ? r.json() : [];
    },
  };
}
