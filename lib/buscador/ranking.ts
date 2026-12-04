import type { Atividade, BuscaInput, Fornecedor, Porte, Regime, ResumoTributos, Sancoes } from './types';
import { calcularScore } from './score';
import { custoPorRegime } from './tributos';
import { normalizar, papelPorCnae } from './format';

/** Linha crua vinda da base do CNPJ (ou do gerador de demonstração). */
export interface Candidato {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  municipio: string;
  uf: string;
  matriz: boolean;
  cnaePrincipal: string;
  cnaesSecundarios: string[];
  abertura: string;              // AAAA-MM-DD
  capitalSocial: number;
  porte: Porte;
  regime: Regime;
  empresarioIndividual: boolean; // natureza 213-5 (inclui MEI): não expomos contato
  telefone?: string;
  email?: string;
}

const anosDesde = (iso: string, hoje: Date) => {
  const d = new Date(iso + 'T12:00:00');
  return Math.max(0, (hoje.getTime() - d.getTime()) / (365.25 * 86400000));
};

export interface OpcoesRanking {
  input: BuscaInput;
  atividades: Atividade[];
  descricaoCnae: (cnae: string) => string;
  sancoes: Map<string, Sancoes>;
  tributos: ResumoTributos;
  liberar: number;               // quantos mostrar completos
  previaBloqueada: number;       // quantos mostrar como prévia bloqueada
  comContato: boolean;
  hoje?: Date;
}

export function ranquear(candidatos: Candidato[], o: OpcoesRanking): { fornecedores: Fornecedor[]; total: number; ampliada: boolean } {
  const hoje = o.hoje ?? new Date();
  const porCnae = new Map(o.atividades.map(a => [a.cnae, a]));
  const munPedido = o.input.municipio ? normalizar(o.input.municipio) : '';

  const pontuados: Fornecedor[] = [];
  for (const c of candidatos) {
    // filtro de porte
    if (!o.input.incluirMicro && (c.porte === 'ME' || c.regime === 'mei')) continue;

    // melhor CNAE aderente: principal tem prioridade, depois o secundário mais relevante
    let ader: { a: Atividade; principal: boolean } | undefined;
    const ap = porCnae.get(c.cnaePrincipal);
    if (ap) ader = { a: ap, principal: true };
    else {
      for (const s of c.cnaesSecundarios) {
        const a = porCnae.get(s);
        if (a && (!ader || a.relevancia > ader.a.relevancia)) ader = { a, principal: false };
      }
    }
    if (!ader) continue;

    // filtro de papel (serviço sempre passa)
    const papel = ader.principal ? ader.a.papel : papelPorCnae(c.cnaePrincipal) === 'prestador' ? ader.a.papel : papelPorCnae(c.cnaePrincipal);
    if (papel === 'fabricante' && !o.input.tipos.fabricantes) continue;
    if (papel === 'distribuidor' && !o.input.tipos.distribuidores) continue;

    const anos = anosDesde(c.abertura, hoje);
    const sanc = o.sancoes.get(c.cnpj) ?? { status: 'nao_verificado', registros: [] };
    const mesmoMunicipio = !!munPedido && normalizar(c.municipio) === munPedido;
    const { score, motivos } = calcularScore({
      aderenciaPrincipal: ader.principal,
      relevancia: ader.a.relevancia,
      municipioPedido: !!munPedido,
      mesmoMunicipio,
      anos,
      capitalSocial: c.capitalSocial,
      porte: c.porte,
      matriz: c.matriz,
      regime: c.regime,
      sancionado: sanc.status === 'sancionado',
    });

    pontuados.push({
      cnpj: c.cnpj,
      razaoSocial: c.razaoSocial,
      nomeFantasia: c.nomeFantasia || undefined,
      municipio: c.municipio,
      uf: c.uf,
      matriz: c.matriz,
      papel,
      regime: c.regime,
      porte: c.porte,
      capitalSocial: c.capitalSocial,
      cnaePrincipal: { cnae: c.cnaePrincipal, descricao: o.descricaoCnae(c.cnaePrincipal) },
      cnaeAderente: { cnae: ader.a.cnae, descricao: ader.a.descricao, principal: ader.principal },
      abertura: c.abertura,
      anos: Math.round(anos * 10) / 10,
      sancoes: sanc,
      score,
      motivos,
      custo: custoPorRegime(o.tributos, c.regime),
      contato: o.comContato && !c.empresarioIndividual && (c.telefone || c.email)
        ? { telefone: c.telefone, email: c.email?.toLowerCase() } : undefined,
    });
  }

  pontuados.sort((a, b) => b.score - a.score || b.capitalSocial - a.capitalSocial);
  const noMunicipio = munPedido ? pontuados.filter(f => normalizar(f.municipio) === munPedido).length : 0;
  const ampliada = !!munPedido && noMunicipio < Math.min(o.liberar, 5);

  const liberados = pontuados.slice(0, o.liberar);
  // Prévia bloqueada: só score, papel e cidade. Nada identificável sai do servidor.
  const bloqueados: Fornecedor[] = pontuados.slice(o.liberar, o.liberar + o.previaBloqueada).map((f, i) => ({
    ...f,
    cnpj: `bloq-${i}`,
    razaoSocial: '',
    nomeFantasia: undefined,
    contato: undefined,
    sancoes: { status: f.sancoes.status, registros: [] },
    motivos: [],
    bloqueado: true,
  }));
  return { fornecedores: [...liberados, ...bloqueados], total: pontuados.length, ampliada };
}
