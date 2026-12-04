// Motor de DEMONSTRAÇÃO: roda inteiro no navegador ou no servidor, sem banco e sem IA.
// Empresas e CNPJs são FICTÍCIOS (filial 0000, que não existe na Receita; e-mails em .exemplo.com.br).

import type {
  Atividade, BuscaInput, BuscaResultado, BuscadorApi, Classificacao, LeadInput, RfqInput, RfqResultado, Sancoes,
} from './types';
import { calcularTributos } from './tributos';
import { ranquear, type Candidato } from './ranking';
import { LIMITES } from './config';
import { emailCorporativo, normalizar, papelPorCnae } from './format';

const CNAES: Record<string, string> = {
  '2599399': 'Fabricação de outros produtos de metal não especificados anteriormente',
  '4672900': 'Comércio atacadista de ferragens e ferramentas',
  '3292202': 'Fabricação de equipamentos e acessórios para segurança pessoal e profissional',
  '4642702': 'Comércio atacadista de roupas e acessórios para uso profissional e de segurança do trabalho',
  '1721400': 'Fabricação de papel',
  '4647801': 'Comércio atacadista de artigos de escritório e de papelaria',
  '1081302': 'Torrefação e moagem de café',
  '4637101': 'Comércio atacadista de café torrado, moído e solúvel',
  '1733800': 'Fabricação de chapas e de embalagens de papelão ondulado',
  '4686902': 'Comércio atacadista de embalagens',
  '1413401': 'Confecção de roupas profissionais, exceto sob medida',
  '8121400': 'Limpeza em prédios e em domicílios',
  '3314710': 'Manutenção e reparação de máquinas e equipamentos para uso geral não especificados anteriormente',
  '4930202': 'Transporte rodoviário de carga, exceto produtos perigosos e mudanças, intermunicipal, interestadual e internacional',
  '2621300': 'Fabricação de equipamentos de informática',
  '4651601': 'Comércio atacadista de equipamentos de informática',
  '4693100': 'Comércio atacadista de mercadorias em geral, sem predominância de alimentos ou de insumos agropecuários',
  '4689399': 'Comércio atacadista especializado em outros produtos intermediários não especificados anteriormente',
  '7020400': 'Atividades de consultoria em gestão empresarial, exceto consultoria técnica específica',
};

interface Perfil {
  chaves: RegExp;
  codigo?: { codigo: string; tipo: 'NCM' | 'NBS'; descricao: string };
  atividades: [string, Atividade['papel'], number][];
  nomes: string[];
}

const PERFIS: Perfil[] = [
  { chaves: /parafus|porca|arruela|fixador|7318/i,
    codigo: { codigo: '73181500', tipo: 'NCM', descricao: 'Outros parafusos e pinos ou pernos, mesmo com porcas e arruelas' },
    atividades: [['2599399', 'fabricante', 0.95], ['4672900', 'distribuidor', 0.9], ['4689399', 'distribuidor', 0.5]],
    nomes: ['Fixar', 'Rosca Forte', 'Metalfix', 'Aço Paulista', 'Torque', 'Ferragens Serra', 'Parafix', 'Union Fix'] },
  { chaves: /luva|epi|seguran[cç]a do trabalho|capacete|6116/i,
    codigo: { codigo: '61161000', tipo: 'NCM', descricao: 'Luvas impregnadas, revestidas ou recobertas de plástico ou borracha' },
    atividades: [['3292202', 'fabricante', 0.95], ['4642702', 'distribuidor', 0.9]],
    nomes: ['Protege', 'Segura EPI', 'Mão Firme', 'Guardian Sul', 'Vigia', 'Proteq', 'Safe Line', 'Escudo'] },
  { chaves: /caf[eé]|0901/i,
    codigo: { codigo: '09012100', tipo: 'NCM', descricao: 'Café torrado, não descafeinado' },
    atividades: [['1081302', 'fabricante', 0.95], ['4637101', 'distribuidor', 0.9], ['4693100', 'distribuidor', 0.4]],
    nomes: ['Torra Serrana', 'Grão Nobre', 'Café Japi', 'Moenda', 'Aroma do Vale', 'Coado', 'Bom Grão', 'Cafezal'] },
  { chaves: /caixa|papel[aã]o|embalage|4819/i,
    codigo: { codigo: '48191000', tipo: 'NCM', descricao: 'Caixas de papel ou cartão, ondulados' },
    atividades: [['1733800', 'fabricante', 0.95], ['4686902', 'distribuidor', 0.85]],
    nomes: ['Ondulados Jundiaí', 'Embala Bem', 'Cartonagem Sul', 'Box Pack', 'Papelão Forte', 'Envolve', 'Caixaria', 'Pack Norte'] },
  { chaves: /papel|sulfite|a4|escrit[oó]rio/i,
    atividades: [['1721400', 'fabricante', 0.7], ['4647801', 'distribuidor', 0.95]],
    nomes: ['Folha Branca', 'Papelaria Centro', 'Office Max Sul', 'Sulfite', 'Escritório Total', 'Papiro', 'Linha Reta', 'Arquivo'] },
  { chaves: /uniforme|camis|roupa|jaleco/i,
    atividades: [['1413401', 'fabricante', 0.95], ['4642702', 'distribuidor', 0.85]],
    nomes: ['Veste Bem', 'Uniforma', 'Malha Fina', 'Costura Real', 'Fardas', 'Tecelagem Serra', 'Corte Certo', 'Jaleco'] },
  { chaves: /limpeza|faxina|conserva[cç][aã]o/i,
    atividades: [['8121400', 'prestador', 0.95]],
    nomes: ['Brilho', 'Limpa Tudo', 'Conserva', 'Clean Pro', 'Higiene Total', 'Ordem', 'Facilities Serra', 'Asseio'] },
  { chaves: /manuten[cç][aã]o|repar|m[aá]quina/i,
    atividades: [['3314710', 'prestador', 0.9]],
    nomes: ['Mecânica Precisa', 'Manutec', 'Reparo Industrial', 'Engrenagem', 'Tecnoserv', 'Eixo', 'Rolamento', 'Usimaq'] },
  { chaves: /frete|transporte|log[ií]stic/i,
    atividades: [['4930202', 'prestador', 0.95]],
    nomes: ['Rodo Serra', 'Trans Japi', 'Carga Certa', 'Via Sul', 'Translog', 'Estrada', 'Rápido Paulista', 'Rota'] },
  { chaves: /notebook|computador|desktop|inform[aá]tica|monitor/i,
    atividades: [['2621300', 'fabricante', 0.9], ['4651601', 'distribuidor', 0.95]],
    nomes: ['Byte', 'Tech Distribuição', 'Infoline', 'Digital Sul', 'Compute', 'Bit Center', 'Datacom', 'Nuvem'] },
  { chaves: /consultoria|gest[aã]o/i,
    atividades: [['7020400', 'prestador', 0.9]],
    nomes: ['Gestão Clara', 'Estratégia', 'Consult', 'Método', 'Rumo', 'Bússola', 'Ponte', 'Vetor'] },
];

const GENERICO: Perfil = {
  chaves: /./,
  atividades: [['4693100', 'distribuidor', 0.6], ['4689399', 'distribuidor', 0.55]],
  nomes: ['Comercial Serra', 'Distribuidora Japi', 'Atacado Paulista', 'Central', 'Abastece', 'Suprimentos', 'Fornece', 'Insumos'],
};

const MUNICIPIOS: Record<string, string[]> = {
  SP: ['Jundiaí', 'São Paulo', 'Campinas', 'Itupeva', 'Louveira', 'Várzea Paulista', 'Campo Limpo Paulista', 'Cabreúva', 'Sorocaba', 'Guarulhos', 'Santo André', 'Ribeirão Preto'],
  RJ: ['Rio de Janeiro', 'Niterói', 'Duque de Caxias', 'Nova Iguaçu', 'Volta Redonda'],
  MG: ['Belo Horizonte', 'Contagem', 'Betim', 'Uberlândia', 'Juiz de Fora'],
  PR: ['Curitiba', 'São José dos Pinhais', 'Londrina', 'Maringá', 'Ponta Grossa'],
  SC: ['Joinville', 'Florianópolis', 'Blumenau', 'Itajaí', 'Chapecó'],
  RS: ['Porto Alegre', 'Caxias do Sul', 'Canoas', 'Novo Hamburgo', 'Pelotas'],
  BA: ['Salvador', 'Camaçari', 'Feira de Santana', 'Lauro de Freitas'],
  PE: ['Recife', 'Jaboatão dos Guararapes', 'Cabo de Santo Agostinho', 'Caruaru'],
  CE: ['Fortaleza', 'Maracanaú', 'Caucaia', 'Juazeiro do Norte'],
  GO: ['Goiânia', 'Anápolis', 'Aparecida de Goiânia', 'Rio Verde'],
  DF: ['Brasília'],
  ES: ['Vitória', 'Serra', 'Vila Velha', 'Cariacica'],
  AM: ['Manaus', 'Itacoatiara'], PA: ['Belém', 'Ananindeua', 'Marabá'], MA: ['São Luís', 'Imperatriz'],
  MT: ['Cuiabá', 'Várzea Grande', 'Rondonópolis'], MS: ['Campo Grande', 'Dourados', 'Três Lagoas'],
  PB: ['João Pessoa', 'Campina Grande'], RN: ['Natal', 'Mossoró'], AL: ['Maceió', 'Arapiraca'],
  SE: ['Aracaju', 'Nossa Senhora do Socorro'], PI: ['Teresina', 'Parnaíba'], TO: ['Palmas', 'Araguaína'],
  RO: ['Porto Velho', 'Ji-Paraná'], AC: ['Rio Branco'], AP: ['Macapá'], RR: ['Boa Vista'],
};

function semente(txt: string) {
  let h = 2166136261;
  for (let i = 0; i < txt.length; i++) h = Math.imul(h ^ txt.charCodeAt(i), 16777619);
  let s = (h >>> 0) % 2147483646 + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const SUFIXOS: Record<Atividade['papel'], string[]> = {
  fabricante: ['Indústria e Comércio Ltda', 'Indústria Ltda', 'S.A.', 'Ltda'],
  distribuidor: ['Distribuidora Ltda', 'Comércio Ltda', 'Comercial Ltda', 'S.A.'],
  prestador: ['Serviços Ltda', 'Ltda', 'S.A.', 'Soluções Ltda'],
};

function perfilPara(produto: string): Perfil {
  return PERFIS.find(p => p.chaves.test(produto)) ?? GENERICO;
}

function classificar(input: BuscaInput, perfil: Perfil): Classificacao {
  const digitos = input.produto.replace(/\D/g, '');
  if (input.codigoConfirmado) return { codigo: input.codigoConfirmado, tipoCodigo: input.codigoConfirmado.length === 9 ? 'NBS' : 'NCM', descricaoCodigo: perfil.codigo?.descricao, origem: 'usuario', alternativas: [] };
  if (digitos.length === 8 || digitos.length === 9)
    return { codigo: digitos, tipoCodigo: digitos.length === 9 ? 'NBS' : 'NCM', descricaoCodigo: perfil.codigo?.descricao, origem: 'usuario', alternativas: [] };
  if (perfil.codigo)
    return { codigo: perfil.codigo.codigo, tipoCodigo: perfil.codigo.tipo, descricaoCodigo: perfil.codigo.descricao, origem: 'mia', alternativas: [] };
  return { origem: 'nenhuma', alternativas: [] };
}

function gerarCandidatos(input: BuscaInput, perfil: Perfil): Candidato[] {
  const rnd = semente(normalizar(input.produto) + input.uf);
  const cidades = MUNICIPIOS[input.uf] ?? ['Capital'];
  const qtd = 22 + Math.floor(rnd() * 14);
  const lista: Candidato[] = [];
  for (let i = 0; i < qtd; i++) {
    const [cnae] = perfil.atividades[Math.floor(rnd() * perfil.atividades.length)];
    const principal = rnd() > 0.25;
    const outro = Object.keys(CNAES)[Math.floor(rnd() * Object.keys(CNAES).length)];
    const anos = 1 + Math.floor(rnd() * 32);
    const ano = 2026 - anos;
    const porteSorteio = rnd();
    const porte = porteSorteio < 0.3 ? 'ME' : porteSorteio < 0.6 ? 'EPP' : 'DEMAIS';
    const regime = porte === 'DEMAIS' ? 'regular' : rnd() < 0.15 && porte === 'ME' ? 'mei' : rnd() < 0.8 ? 'simples' : 'regular';
    const capital = porte === 'DEMAIS' ? 500000 + rnd() * 20000000 : porte === 'EPP' ? 80000 + rnd() * 900000 : 5000 + rnd() * 90000;
    const nome = perfil.nomes[i % perfil.nomes.length] + (i >= perfil.nomes.length ? ' ' + ['Sul', 'Norte', 'Brasil', 'Paulista', 'Prime'][i % 5] : '');
    const cid = rnd() < 0.45 ? (input.municipio || cidades[0]) : cidades[Math.floor(rnd() * cidades.length)];
    const base = String(Math.floor(rnd() * 1e6)).padStart(6, '0');
    const sufixos = SUFIXOS[papelPorCnae(principal ? cnae : outro)];
    lista.push({
      // filial "0000" não existe na Receita: o CNPJ é inequivocamente fictício
      cnpj: `00${base}0000${String(i).padStart(2, '0')}`,
      razaoSocial: `${nome} ${sufixos[Math.floor(rnd() * sufixos.length)]}`.toUpperCase(),
      nomeFantasia: rnd() < 0.6 ? nome : undefined,
      municipio: cid,
      uf: input.uf,
      matriz: rnd() < 0.8,
      cnaePrincipal: principal ? cnae : outro,
      cnaesSecundarios: principal ? [outro] : [cnae, outro],
      abertura: `${ano}-${String(1 + Math.floor(rnd() * 12)).padStart(2, '0')}-${String(1 + Math.floor(rnd() * 28)).padStart(2, '0')}`,
      capitalSocial: Math.round(capital / 1000) * 1000,
      porte,
      regime,
      empresarioIndividual: regime === 'mei',
      telefone: `(00) 4${String(Math.floor(rnd() * 1000)).padStart(3, '0')}-${String(Math.floor(rnd() * 10000)).padStart(4, '0')}`,
      email: `compras@${normalizar(nome).toLowerCase().replace(/[^a-z]/g, '')}.exemplo.com.br`,
    });
  }
  return lista;
}

const espera = (ms: number) => new Promise(r => setTimeout(r, ms));

export function buscarDemo(input: BuscaInput, liberar: number): BuscaResultado {
  const perfil = perfilPara(input.produto);
  const atividades: Atividade[] = perfil.atividades.map(([cnae, papel, relevancia]) => ({ cnae, papel, relevancia, descricao: CNAES[cnae] }));
  const candidatos = gerarCandidatos(input, perfil);
  const sancoes = new Map<string, Sancoes>(candidatos.map((c, i) => [c.cnpj, i === 7
    ? { status: 'sancionado', registros: [{ cadastro: 'CEIS', orgao: 'Órgão fictício de exemplo', inicio: '2025-03-10', fim: '2027-03-10' }] }
    : { status: 'limpo', registros: [] }]));
  const tributos = calcularTributos(input.valor ?? 0);
  const r = ranquear(candidatos, {
    input, atividades, sancoes, tributos, liberar, previaBloqueada: Math.max(0, LIMITES.cadastro - liberar),
    descricaoCnae: c => CNAES[c] ?? 'Atividade', comContato: liberar > LIMITES.gratis,
    hoje: new Date('2026-12-03T12:00:00'),
  });
  return {
    produto: input.produto,
    classificacao: classificar(input, perfil),
    atividades,
    regiao: { uf: input.uf, municipio: input.municipio, ampliada: r.ampliada },
    referenciaBase: '2026-11',
    total: r.total,
    liberados: Math.min(liberar, r.total),
    fornecedores: r.fornecedores,
    tributos,
    criterios: [
      'Empresas ativas com CNAE principal ou secundário aderente ao item',
      'Ordenadas pelo score de aderência (atividade, local, maturidade, capacidade, tributos, sanções)',
    ],
    demo: true,
  };
}

function rfqDemo(i: RfqInput): RfqResultado {
  const temSimples = i.fornecedores.some(f => f.regime !== 'regular');
  const checklist = [
    'Preço unitário e total, com CBS e IBS destacados',
    'Prazo de entrega e frete (CIF ou FOB)',
    'Condição de pagamento e validade da proposta',
    'Ficha técnica ou certificado do item',
    ...(temSimples ? ['Para optantes do Simples: informar se recolhem IBS/CBS por fora do DAS em 2027'] : []),
  ];
  const corpo = [
    'Prezados,',
    '',
    `Estamos em processo de cotação de ${i.produto}${i.codigo ? ` (código ${i.codigo})` : ''} e gostaríamos de receber a proposta de vocês.`,
    '',
    `Quantidade: ${i.quantidade || 'a definir'}`,
    `Prazo de entrega desejado: ${i.prazoEntrega || 'a combinar'}`,
    `Local de entrega: ${i.localEntrega || 'a combinar'}`,
    i.condicoes ? `Condições: ${i.condicoes}` : '',
    '',
    'Por favor, incluam na proposta:',
    ...checklist.map(c => `• ${c}`),
    '',
    'Pedimos o envio até 5 dias úteis. Ficamos à disposição para dúvidas.',
    '',
    'Atenciosamente,',
    i.empresaCompradora || '[sua empresa]',
  ].filter((l, idx, arr) => !(l === '' && arr[idx - 1] === '')).join('\n');
  return { assunto: `Solicitação de cotação: ${i.produto}`, corpo, checklist, demo: true };
}

/** API local usada pelo protótipo publicado (sem backend). */
export function criarApiDemo(): BuscadorApi {
  let liberado = false;
  return {
    podeBaixarArquivo: false,
    async buscar(input) {
      await espera(2600);
      return buscarDemo(input, liberado ? LIMITES.cadastro : LIMITES.gratis);
    },
    async municipios(uf) { return [...(MUNICIPIOS[uf] ?? [])].sort((a, b) => a.localeCompare(b, 'pt-BR')); },
    async cadastrar(lead: LeadInput) {
      await espera(500);
      if (!lead.consentimento) throw new Error('Precisamos do seu consentimento para continuar.');
      if (!emailCorporativo(lead.email)) throw new Error('Use seu e-mail corporativo.');
      liberado = true;
      return { token: 'demo' };
    },
    async rfq(i) { await espera(1200); return rfqDemo(i); },
  };
}

export { rfqDemo, CNAES as CNAES_DEMO, MUNICIPIOS as MUNICIPIOS_DEMO };
