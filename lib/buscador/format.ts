import type { Fornecedor, Papel, Porte, Regime } from './types';

export const brl = (n: number, casas = 0) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: casas, minimumFractionDigits: casas });

export const pct = (n: number, casas = 1) =>
  (n * 100).toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas }) + '%';

export const formatarCnpj = (c: string) => {
  const d = c.replace(/\D/g, '').padStart(14, '0');
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
};

export const formatarCnae = (c: string) => {
  const d = c.replace(/\D/g, '');
  return d.length === 7 ? `${d.slice(0, 4)}-${d.slice(4, 5)}/${d.slice(5)}` : c;
};

export const ROTULO_PAPEL: Record<Papel, string> = {
  fabricante: 'Fabricante',
  distribuidor: 'Distribuidor',
  prestador: 'Prestador de serviço',
};
export const ROTULO_REGIME: Record<Regime, string> = { regular: 'Regime regular', simples: 'Simples Nacional', mei: 'MEI' };
export const ROTULO_PORTE: Record<Porte, string> = { ME: 'Microempresa', EPP: 'Pequeno porte', DEMAIS: 'Médio/grande', NI: 'Não informado' };

/** Papel a partir da divisão CNAE: 05–33 indústria, 45–46 atacado/comércio, resto serviços. */
export function papelPorCnae(cnae: string): Papel {
  const div = Number(cnae.slice(0, 2));
  if (div >= 5 && div <= 33) return 'fabricante';
  if (div >= 45 && div <= 47) return 'distribuidor';
  return 'prestador';
}

export const normalizar = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

/** CSV com ; e BOM, abre direto no Excel em pt-BR. */
export function gerarCsv(lista: Fornecedor[]): string {
  const cab = ['Score', 'CNPJ', 'Razão social', 'Nome fantasia', 'Município', 'UF', 'Papel', 'Regime', 'Porte',
    'Anos', 'Capital social', 'CNAE aderente', 'Sanções', 'Crédito CBS/IBS 2027', 'Custo líquido', 'Telefone', 'E-mail'];
  const esc = (v: unknown) => {
    const s = String(v ?? '');
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const linhas = lista.filter(f => !f.bloqueado).map(f => [
    f.score, formatarCnpj(f.cnpj), f.razaoSocial, f.nomeFantasia ?? '', f.municipio, f.uf, ROTULO_PAPEL[f.papel],
    ROTULO_REGIME[f.regime], ROTULO_PORTE[f.porte], Math.floor(f.anos), f.capitalSocial.toFixed(2).replace('.', ','),
    `${formatarCnae(f.cnaeAderente.cnae)} ${f.cnaeAderente.descricao}`,
    f.sancoes.status === 'limpo' ? 'Nada consta' : f.sancoes.status === 'sancionado' ? 'SANCIONADO' : 'Não verificado',
    f.custo.credito.toFixed(2).replace('.', ','), f.custo.custoLiquido.toFixed(2).replace('.', ','),
    f.contato?.telefone ?? '', f.contato?.email ?? '',
  ].map(esc).join(';'));
  return '﻿' + [cab.join(';'), ...linhas].join('\r\n');
}

export const DOMINIOS_PESSOAIS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.br', 'bol.com.br',
  'uol.com.br', 'icloud.com', 'live.com', 'terra.com.br', 'msn.com', 'proton.me', 'protonmail.com'];

export function emailCorporativo(email: string): boolean {
  const m = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/.exec(email.trim().toLowerCase());
  return !!m && !DOMINIOS_PESSOAIS.includes(m[1]);
}

export const UFS: [string, string][] = [
  ['AC', 'Acre'], ['AL', 'Alagoas'], ['AM', 'Amazonas'], ['AP', 'Amapá'], ['BA', 'Bahia'], ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MG', 'Minas Gerais'],
  ['MS', 'Mato Grosso do Sul'], ['MT', 'Mato Grosso'], ['PA', 'Pará'], ['PB', 'Paraíba'], ['PE', 'Pernambuco'],
  ['PI', 'Piauí'], ['PR', 'Paraná'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'], ['RO', 'Rondônia'],
  ['RR', 'Roraima'], ['RS', 'Rio Grande do Sul'], ['SC', 'Santa Catarina'], ['SE', 'Sergipe'], ['SP', 'São Paulo'],
  ['TO', 'Tocantins'],
];
