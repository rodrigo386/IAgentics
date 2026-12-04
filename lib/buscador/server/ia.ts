import 'server-only';
import { createHash } from 'node:crypto';
import type { Atividade, Classificacao, RfqInput, RfqResultado } from '../types';
import { normalizar, papelPorCnae } from '../format';
import { db, tabelaCnae, ncmDescricao } from './db';
import { lerClassificacao, lerRfq } from '../validacao';

export function temIa(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

const modelo = () => process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

/**
 * Chamada direta à API de mensagens da Anthropic, sem o SDK (o site não o
 * declara, e acrescentá-lo mexeria no package-lock). Devolve o `input` da
 * ferramenta que a MIA foi obrigada a chamar. A chave só viaja no cabeçalho e
 * nunca vai a log; erro registra só o status.
 */
async function chamarMia(corpo: Record<string, unknown>): Promise<unknown> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY ?? '', 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: modelo(), ...corpo }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!r.ok) {
    console.error('[buscador] a MIA respondeu', r.status);
    throw new Error('A MIA não respondeu agora. Tente de novo em instantes.');
  }
  const json = (await r.json()) as { content?: { type: string; input?: unknown }[] };
  return json.content?.find((b) => b.type === 'tool_use')?.input;
}

/* ------------------------------------------------------------------ */
/* 1. Classificação: produto → NCM/NBS + CNAEs de quem fornece          */
/* ------------------------------------------------------------------ */

const FERRAMENTA_CLASSIFICAR = {
  name: 'registrar_classificacao',
  description: 'Registra o código fiscal do item e as atividades CNAE de quem o fornece.',
  input_schema: {
    type: 'object' as const,
    properties: {
      codigo: { type: 'string', description: 'NCM com 8 dígitos (mercadoria) ou NBS com 9 dígitos (serviço), só dígitos. Omitir se não houver confiança.' },
      tipoCodigo: { type: 'string', enum: ['NCM', 'NBS'] },
      descricaoCodigo: { type: 'string', description: 'Descrição curta do código' },
      alternativas: {
        type: 'array', maxItems: 3,
        items: { type: 'object', properties: { codigo: { type: 'string' }, descricao: { type: 'string' } }, required: ['codigo', 'descricao'] },
        description: 'Outros códigos plausíveis, quando o texto é ambíguo',
      },
      atividades: {
        type: 'array', minItems: 1, maxItems: 8,
        items: {
          type: 'object',
          properties: {
            cnae: { type: 'string', description: 'Subclasse CNAE da lista, 7 dígitos' },
            relevancia: { type: 'number', description: '0 a 1: quão típico é encontrar o item com quem tem essa atividade' },
          },
          required: ['cnae', 'relevancia'],
        },
      },
    },
    required: ['atividades'],
  },
};

const INSTRUCOES_CLASSIFICAR = `Você é a MIA, assistente de compras da IAgentics. Recebe a descrição de um item que uma empresa quer comprar (texto livre, NCM ou NBS).
Tarefas:
1. Identifique o NCM (8 dígitos) se for mercadoria ou a NBS (9 dígitos) se for serviço. Se o usuário já informou o código, mantenha-o. Se não tiver confiança, omita o código e dê até 3 alternativas.
2. Escolha de 2 a 8 subclasses CNAE, SOMENTE da tabela fornecida, de empresas que FORNECEM o item: quem fabrica (indústria), quem revende no atacado (comércio atacadista, divisão 46) e, para serviços, quem presta. Não inclua varejo (divisão 47) salvo se for o canal típico. Ordene da mais para a menos relevante.
Responda apenas chamando a ferramenta registrar_classificacao.`;

let blocoTabela: string | null = null;
async function tabelaComoTexto(): Promise<string> {
  if (!blocoTabela) {
    const t = await tabelaCnae();
    blocoTabela = 'TABELA CNAE (subclasse|descrição):\n' + [...t].map(([c, d]) => `${c}|${d}`).join('\n');
  }
  return blocoTabela;
}

export async function classificar(produto: string, codigoConfirmado?: string): Promise<{ classificacao: Classificacao; atividades: Atividade[] }> {
  const chave = createHash('sha256').update(normalizar(produto) + '|' + (codigoConfirmado ?? '')).digest('hex');
  const emCache = await db().query('SELECT resultado FROM cache_classificacao WHERE chave = $1', [chave]);
  if (emCache.rows[0]) return emCache.rows[0].resultado;

  const tabela = await tabelaCnae();
  const entrada = await chamarMia({
    max_tokens: 1200,
    system: [
      { type: 'text', text: INSTRUCOES_CLASSIFICAR },
      // ~35 mil tokens, iguais em todas as chamadas: cache de prompt derruba o custo
      { type: 'text', text: await tabelaComoTexto(), cache_control: { type: 'ephemeral' } },
    ],
    tools: [FERRAMENTA_CLASSIFICAR],
    tool_choice: { type: 'tool', name: FERRAMENTA_CLASSIFICAR.name },
    messages: [{
      role: 'user',
      content: `Item a comprar: ${produto.slice(0, 300)}${codigoConfirmado ? `\nCódigo confirmado pelo usuário: ${codigoConfirmado}` : ''}`,
    }],
  });
  const saida = lerClassificacao(entrada);
  if (!saida) throw new Error('A MIA não conseguiu classificar o item.');

  // Valida: só CNAEs que existem na tabela oficial; sem duplicatas
  const vistos = new Set<string>();
  const atividades: Atividade[] = saida.atividades
    .map(a => ({ ...a, cnae: a.cnae.replace(/\D/g, '') }))
    .filter(a => tabela.has(a.cnae) && !vistos.has(a.cnae) && vistos.add(a.cnae))
    .map(a => ({ cnae: a.cnae, descricao: tabela.get(a.cnae)!, papel: papelPorCnae(a.cnae), relevancia: a.relevancia }));
  if (!atividades.length) throw new Error('Não encontramos atividades econômicas para esse item. Tente descrever de outro jeito.');

  let codigo = codigoConfirmado ?? saida.codigo?.replace(/\D/g, '');
  let descricaoCodigo = saida.descricaoCodigo;
  if (codigo && codigo.length === 8) {
    const oficial = await ncmDescricao(codigo);
    if (oficial === null) codigo = undefined;            // código inexistente na tabela NCM
    else if (oficial) descricaoCodigo = oficial;
  }
  const classificacao: Classificacao = {
    codigo,
    tipoCodigo: codigo ? (codigo.length === 9 ? 'NBS' : 'NCM') : undefined,
    descricaoCodigo: codigo ? descricaoCodigo : undefined,
    origem: codigoConfirmado ? 'usuario' : codigo ? 'mia' : 'nenhuma',
    alternativas: saida.alternativas.map(a => ({ codigo: a.codigo.replace(/\D/g, ''), descricao: a.descricao })),
  };

  const resultado = { classificacao, atividades };
  await db().query('INSERT INTO cache_classificacao (chave, resultado) VALUES ($1, $2) ON CONFLICT (chave) DO NOTHING', [chave, resultado]);
  return resultado;
}

/* ------------------------------------------------------------------ */
/* 2. RFQ: rascunho de e-mail de cotação                               */
/* ------------------------------------------------------------------ */

const FERRAMENTA_RFQ = {
  name: 'registrar_rfq',
  description: 'Registra o rascunho de e-mail de solicitação de cotação.',
  input_schema: {
    type: 'object' as const,
    properties: {
      assunto: { type: 'string' },
      corpo: { type: 'string', description: 'Texto do e-mail em português, pronto para enviar, sem markdown' },
      checklist: { type: 'array', items: { type: 'string' }, description: 'Itens que a proposta do fornecedor deve trazer' },
    },
    required: ['assunto', 'corpo', 'checklist'],
  },
};

export async function escreverRfq(i: RfqInput): Promise<RfqResultado> {
  const temSimples = i.fornecedores.some(f => f.regime !== 'regular');
  const entrada = await chamarMia({
    max_tokens: 1500,
    system: `Você é a MIA, assistente de compras da IAgentics. Escreva uma solicitação de cotação (RFQ) curta, cordial e objetiva, em português do Brasil, para ser enviada por e-mail a vários fornecedores ao mesmo tempo (sem nomear nenhum). Peça preço com CBS e IBS destacados, prazo, frete (CIF/FOB), condição de pagamento, validade e documentos técnicos pertinentes ao item. ${temSimples ? 'Alguns fornecedores são do Simples Nacional: peça que informem se recolhem IBS/CBS por fora do DAS em 2027, pois isso muda o crédito do comprador.' : ''} Não invente dados que não foram informados: use colchetes só para o que o comprador precisa preencher. Responda chamando a ferramenta registrar_rfq.`,
    tools: [FERRAMENTA_RFQ],
    tool_choice: { type: 'tool', name: FERRAMENTA_RFQ.name },
    messages: [{
      role: 'user',
      content: JSON.stringify({
        item: i.produto.slice(0, 300), codigo: i.codigo, quantidade: i.quantidade, prazoEntrega: i.prazoEntrega,
        localEntrega: i.localEntrega, condicoes: i.condicoes?.slice(0, 600), empresaCompradora: i.empresaCompradora,
        perfilFornecedores: i.fornecedores.map(f => ({ papel: f.papel, regime: f.regime })),
      }),
    }],
  });
  const saida = lerRfq(entrada);
  if (!saida) throw new Error('A MIA não conseguiu escrever a RFQ.');
  return { ...saida, demo: false };
}
