import type { BuscaInput, LeadInput, Papel, Regime, RfqInput } from './types';
import { UFS, emailCorporativo } from './format';

/* Validação à mão: o módulo veio com zod, e o site não o declara. Cada função
   devolve o valor limpo ou a mensagem que a tela mostra. Texto sempre cortado
   no tamanho máximo antes de ir a banco, a e-mail ou à MIA. */

export type Validado<T> = { ok: true; valor: T } | { ok: false; erro: string };

const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);
const txt = (v: unknown, max: number): string => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const opc = (v: unknown, max: number): string | undefined => txt(v, max) || undefined;

export function validarBusca(bruto: unknown): Validado<BuscaInput> {
  const o = obj(bruto);
  if (!o) return { ok: false, erro: 'Dados inválidos.' };
  const produto = txt(o.produto, 300);
  if (produto.length < 3) return { ok: false, erro: 'Descreva o item com pelo menos 3 caracteres.' };
  const uf = txt(o.uf, 2).toUpperCase();
  if (!UFS.some((u) => u[0] === uf)) return { ok: false, erro: 'Escolha o estado.' };
  const t = obj(o.tipos);
  const tipos = { fabricantes: t?.fabricantes === true, distribuidores: t?.distribuidores === true };
  if (!tipos.fabricantes && !tipos.distribuidores) return { ok: false, erro: 'Marque fabricantes, distribuidores ou os dois.' };
  const valor = typeof o.valor === 'number' && Number.isFinite(o.valor) && o.valor >= 0 && o.valor <= 1e10 ? o.valor : undefined;
  const codigo = typeof o.codigoConfirmado === 'string' && /^\d{8,9}$/.test(o.codigoConfirmado) ? o.codigoConfirmado : undefined;
  return {
    ok: true,
    valor: { produto, uf, municipio: opc(o.municipio, 80), valor, tipos, incluirMicro: o.incluirMicro === true, codigoConfirmado: codigo, leadToken: opc(o.leadToken, 600) },
  };
}

export function validarLead(bruto: unknown): Validado<LeadInput> {
  const o = obj(bruto);
  if (!o) return { ok: false, erro: 'Confira os dados.' };
  const nome = txt(o.nome, 120);
  if (nome.length < 2) return { ok: false, erro: 'Informe o seu nome.' };
  const email = txt(o.email, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, erro: 'Informe um e-mail válido.' };
  if (!emailCorporativo(email)) return { ok: false, erro: 'Use seu e-mail corporativo.' };
  const empresa = txt(o.empresa, 160);
  if (empresa.length < 2) return { ok: false, erro: 'Informe a empresa.' };
  if (o.consentimento !== true) return { ok: false, erro: 'Precisamos do seu consentimento para continuar.' };
  const c = obj(o.contexto);
  return {
    ok: true,
    valor: {
      nome, email, empresa, cargo: opc(o.cargo, 120), telefone: opc(o.telefone, 30), consentimento: true,
      contexto: c ? { produto: opc(c.produto, 300), uf: opc(c.uf, 2), municipio: opc(c.municipio, 80) } : undefined,
    },
  };
}

const REGIMES: Regime[] = ['regular', 'simples', 'mei'];
const PAPEIS: Papel[] = ['fabricante', 'distribuidor', 'prestador'];

export function validarRfq(bruto: unknown): Validado<RfqInput> {
  const o = obj(bruto);
  if (!o) return { ok: false, erro: 'Dados inválidos.' };
  const produto = txt(o.produto, 300);
  if (produto.length < 3) return { ok: false, erro: 'Descreva o item.' };
  if (!Array.isArray(o.fornecedores) || o.fornecedores.length < 1 || o.fornecedores.length > 25) return { ok: false, erro: 'Escolha de 1 a 25 fornecedores.' };
  const fornecedores: RfqInput['fornecedores'] = [];
  for (const f of o.fornecedores) {
    const x = obj(f);
    if (!x || !REGIMES.includes(x.regime as Regime) || !PAPEIS.includes(x.papel as Papel)) return { ok: false, erro: 'Dados de fornecedor inválidos.' };
    fornecedores.push({ razaoSocial: txt(x.razaoSocial, 200), regime: x.regime as Regime, papel: x.papel as Papel });
  }
  return {
    ok: true,
    valor: {
      produto, codigo: opc(o.codigo, 12), quantidade: opc(o.quantidade, 120), prazoEntrega: opc(o.prazoEntrega, 120),
      localEntrega: opc(o.localEntrega, 160), condicoes: opc(o.condicoes, 600), empresaCompradora: opc(o.empresaCompradora, 160),
      fornecedores, leadToken: opc(o.leadToken, 600),
    },
  };
}

/* ---- saída da MIA: confere o formato antes de usar ---- */

export type SaidaClassificacao = {
  codigo?: string; tipoCodigo?: 'NCM' | 'NBS'; descricaoCodigo?: string;
  alternativas: { codigo: string; descricao: string }[];
  atividades: { cnae: string; relevancia: number }[];
};

export function lerClassificacao(bruto: unknown): SaidaClassificacao | null {
  const o = obj(bruto);
  if (!o || !Array.isArray(o.atividades)) return null;
  const atividades = o.atividades
    .map((a) => obj(a))
    .filter((a): a is Record<string, unknown> => !!a && typeof a.cnae === 'string' && typeof a.relevancia === 'number')
    .slice(0, 8)
    .map((a) => ({ cnae: String(a.cnae), relevancia: Math.min(1, Math.max(0, Number(a.relevancia))) }));
  if (!atividades.length) return null;
  const alternativas = Array.isArray(o.alternativas)
    ? o.alternativas.map((a) => obj(a)).filter((a): a is Record<string, unknown> => !!a && typeof a.codigo === 'string' && typeof a.descricao === 'string').slice(0, 3).map((a) => ({ codigo: String(a.codigo), descricao: txt(a.descricao, 200) }))
    : [];
  return {
    codigo: typeof o.codigo === 'string' ? o.codigo : undefined,
    tipoCodigo: o.tipoCodigo === 'NCM' || o.tipoCodigo === 'NBS' ? o.tipoCodigo : undefined,
    descricaoCodigo: typeof o.descricaoCodigo === 'string' ? txt(o.descricaoCodigo, 200) : undefined,
    alternativas,
    atividades,
  };
}

export function lerRfq(bruto: unknown): { assunto: string; corpo: string; checklist: string[] } | null {
  const o = obj(bruto);
  if (!o || typeof o.assunto !== 'string' || typeof o.corpo !== 'string' || !Array.isArray(o.checklist)) return null;
  return { assunto: txt(o.assunto, 200), corpo: txt(o.corpo, 6000), checklist: o.checklist.filter((x): x is string => typeof x === 'string').slice(0, 12).map((x) => txt(x, 300)) };
}
