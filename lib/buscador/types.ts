// Tipos compartilhados entre front-end, rotas de API e protótipo.

export type Papel = 'fabricante' | 'distribuidor' | 'prestador';
export type Regime = 'regular' | 'simples' | 'mei';
export type Porte = 'ME' | 'EPP' | 'DEMAIS' | 'NI';

export interface BuscaInput {
  produto: string;               // texto livre, NCM (8 dígitos) ou NBS (9 dígitos)
  uf: string;
  municipio?: string;            // nome do município (opcional)
  valor?: number;                // valor de referência da compra em R$
  tipos: { fabricantes: boolean; distribuidores: boolean };
  incluirMicro: boolean;         // inclui ME e MEI
  codigoConfirmado?: string;     // NCM/NBS confirmado pelo usuário
  leadToken?: string;            // token assinado após cadastro (libera mais resultados)
}

export interface Atividade {
  cnae: string;                  // subclasse CNAE, 7 dígitos
  descricao: string;
  papel: Papel;
  relevancia: number;            // 0..1, dada pela MIA
}

export interface Classificacao {
  codigo?: string;
  tipoCodigo?: 'NCM' | 'NBS';
  descricaoCodigo?: string;
  origem: 'usuario' | 'mia' | 'nenhuma';
  alternativas: { codigo: string; descricao: string }[];
}

export interface MotivoScore { texto: string; pontos: number; }

export interface Sancoes {
  status: 'limpo' | 'sancionado' | 'nao_verificado';
  registros: { cadastro: string; orgao?: string; inicio?: string; fim?: string }[];
}

export interface CustoRegime {
  credito: number;
  custoLiquido: number;
  creditoPerdido: number;
  descontoEmpate: number;        // fração (0.075 = 7,5%) que o fornecedor precisa dar para empatar com o regular
}

export interface Fornecedor {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia?: string;
  municipio: string;
  uf: string;
  matriz: boolean;
  papel: Papel;
  regime: Regime;
  porte: Porte;
  capitalSocial: number;
  cnaePrincipal: { cnae: string; descricao: string };
  cnaeAderente: { cnae: string; descricao: string; principal: boolean };
  abertura: string;              // AAAA-MM-DD
  anos: number;
  sancoes: Sancoes;
  score: number;                 // 0..100
  motivos: MotivoScore[];
  custo: CustoRegime;
  contato?: { telefone?: string; email?: string };   // só com cadastro e só para PJ (não empresário individual)
  bloqueado?: boolean;           // linha visível só como prévia (sem cadastro)
}

export interface ResumoTributos {
  ano: 2027;
  valor: number;
  aliquotaCbs: number;
  aliquotaIbs: number;
  regimes: { regular: CustoRegime; simples: CustoRegime; simplesPorFora: CustoRegime };
  premissas: string[];
}

export interface BuscaResultado {
  produto: string;
  classificacao: Classificacao;
  atividades: Atividade[];
  regiao: { uf: string; municipio?: string; ampliada: boolean };
  referenciaBase: string;        // mês da base CNPJ (AAAA-MM)
  total: number;                 // encontrados antes do corte
  liberados: number;
  fornecedores: Fornecedor[];
  tributos: ResumoTributos;
  criterios: string[];
  demo: boolean;
}

export interface LeadInput {
  nome: string;
  email: string;
  empresa: string;
  cargo?: string;
  telefone?: string;
  consentimento: boolean;
  contexto?: { produto?: string; uf?: string; municipio?: string };
}

export interface RfqInput {
  produto: string;
  codigo?: string;
  quantidade?: string;
  prazoEntrega?: string;
  localEntrega?: string;
  condicoes?: string;
  empresaCompradora?: string;
  fornecedores: { razaoSocial: string; regime: Regime; papel: Papel }[];
  leadToken?: string;
}

export interface RfqResultado {
  assunto: string;
  corpo: string;
  checklist: string[];
  demo: boolean;
}

/** Contrato que o componente usa para falar com o backend (HTTP no site, local no protótipo). */
export interface BuscadorApi {
  buscar(input: BuscaInput): Promise<BuscaResultado>;
  municipios(uf: string): Promise<string[]>;
  cadastrar(lead: LeadInput): Promise<{ token: string }>;
  rfq(input: RfqInput): Promise<RfqResultado>;
  podeBaixarArquivo: boolean;
}
