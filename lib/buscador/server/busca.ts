import 'server-only';
import type { BuscaInput, BuscaResultado } from '../types';
import { LIMITES, DEMO_FORCADO } from '../config';
import { calcularTributos } from '../tributos';
import { ranquear } from '../ranking';
import { buscarDemo } from '../demo';
import { normalizar } from '../format';
import { buscarCandidatos, referenciaBase, tabelaCnae, temBanco } from './db';
import { classificar, temIa } from './ia';
import { checarSancoes } from './sancoes';

export function modoDemo(): boolean {
  return DEMO_FORCADO || !temBanco() || !temIa();
}

export async function executarBusca(input: BuscaInput, cadastrado: boolean): Promise<BuscaResultado> {
  const liberar = cadastrado ? LIMITES.cadastro : LIMITES.gratis;
  if (modoDemo()) return buscarDemo(input, liberar);

  const { classificacao, atividades } = await classificar(input.produto, input.codigoConfirmado);
  const municipioNorm = input.municipio ? normalizar(input.municipio) : '';
  const [candidatos, tabela, referencia] = await Promise.all([
    buscarCandidatos({
      uf: input.uf, cnaes: atividades.map(a => a.cnae), municipioNorm,
      incluirMicro: input.incluirMicro, limite: LIMITES.candidatosSql,
    }),
    tabelaCnae(),
    referenciaBase(),
  ]);
  const tributos = calcularTributos(input.valor ?? 0);

  // 1ª passada sem sanções para saber quem entra no corte; depois checa só esses
  const opcoes = {
    input, atividades, tributos, liberar, previaBloqueada: Math.max(0, LIMITES.cadastro - liberar),
    descricaoCnae: (c: string) => tabela.get(c) ?? '', comContato: cadastrado,
  };
  // checa 10 além do corte, para que um sancionado no topo seja substituído por alguém já checado
  const previa = ranquear(candidatos, { ...opcoes, liberar: liberar + 10, previaBloqueada: 0, sancoes: new Map() });
  const sancoes = await checarSancoes(previa.fornecedores.map(f => f.cnpj));
  const final = ranquear(candidatos, { ...opcoes, sancoes });

  return {
    produto: input.produto,
    classificacao,
    atividades,
    regiao: { uf: input.uf, municipio: input.municipio, ampliada: final.ampliada },
    referenciaBase: referencia,
    total: final.total,
    liberados: Math.min(liberar, final.total),
    fornecedores: final.fornecedores,
    tributos,
    criterios: [
      'Empresas ativas na base aberta do CNPJ com atividade principal ou secundária aderente ao item',
      'Score de aderência: atividade 40, local 15, maturidade 15, capacidade 10, tributos 10, matriz 5, sem sanções 5',
      'Sanções checadas no CEIS, CNEP e Cadastro de Empregadores do MTE',
    ],
    demo: false,
  };
}
