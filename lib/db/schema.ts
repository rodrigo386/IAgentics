import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, jsonb, pgTable, primaryKey, smallint, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

/**
 * Schema do site público.
 *
 * Quatro tabelas. Em 2026-08-28 a plataforma de ensino própria foi desligada
 * (parceria com o Pecege — ver docs/ROADMAP-ACADEMY.md) e com ela saíram as 14
 * tabelas de aluno, curso, assinatura, certificado e contrato B2B. O
 * histórico delas está no git e nas migrações anteriores.
 *
 * `page_views` ficou porque nunca foi da plataforma: ela é do site
 * institucional, escrita pelo beacon a cada visita. Dropá-la junto teria
 * quebrado o site que continua no ar.
 *
 * `entradas` nasceu em 2026-09-09, para medir de onde a visita chegou.
 *
 * `lista_espera` nasceu antes (2026-08-29), com o formulário de espera do
 * lançamento na Solution.
 *
 * `vendas` nasceu em 2026-09-22, com o catálogo de cursos e checkout Asaas.
 */

/** Visitas do site público, agregadas por dia+rota - alimentadas pelo beacon
 *  (components/site/Beacon.tsx → app/api/estatisticas/route.ts). Agregado de
 *  propósito: nenhum dado pessoal, nenhum cookie, nenhum user-agent; a
 *  cardinalidade de `rota` é limitada pelo normalizador em lib/estatisticas.ts
 *  (seções conhecidas + "/outras"), então a tabela cresce no máximo
 *  |rotas| linhas por dia. */
export const pageViews = pgTable("page_views", {
  dia: date("dia").notNull(),
  rota: text("rota").notNull(),
  visitas: integer("visitas").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.dia, t.rota] })]);

/**
 * ENTRADAS: de onde a pessoa veio, contadas uma vez por visita (2026-09-09).
 *
 * NÃO é um recorte de `page_views`, e por isso é tabela separada em vez de uma
 * coluna lá. As duas medem coisas diferentes e nenhuma é derivável da outra:
 * `page_views` conta TODA visualização de página, e `entradas` conta só a
 * PRIMEIRA de cada documento — a chegada. Quem entra pela busca e clica em
 * quatro páginas soma 4 em `page_views` e 1 em `entradas`, o que é justamente
 * o que faz "quantos chegaram pelo Google" ser uma pergunta respondível.
 *
 * A diferença entre os dois totais é a navegação dentro do site, de graça.
 *
 * `origem` é um balde fechado (ver lib/estatisticas.ts), nunca a URL de quem
 * indicou: o beacon manda só o hostname do referrer, sem caminho nem
 * querystring. Cardinalidade máxima: |rotas| × 6 por dia.
 *
 * `rota` aqui é a PÁGINA DE ENTRADA, e é o cruzamento que decide pauta: um
 * artigo que aparece com origem "busca" está trazendo gente de fora.
 */
/**
 * O que acontece DENTRO da /cursos (2026-10-29, pedido do Rodrigo depois da
 * análise de performance: "medir o funil por dentro"). Um total por dia e por
 * evento, de uma lista fechada (lib/eventos.ts): rolou até a metade, rolou
 * até o fim, clicou em assinar, começou o formulário, enviou, deu erro, foi
 * para o pagamento. Sem cookie e sem id, como `page_views`: conta ações, não
 * pessoas.
 */
export const eventosCursos = pgTable("eventos_cursos", {
  dia: date("dia").notNull(),
  evento: text("evento").notNull(),
  total: integer("total").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.dia, t.evento] })]);

export const entradas = pgTable("entradas", {
  dia: date("dia").notNull(),
  rota: text("rota").notNull(),
  origem: text("origem").notNull(),
  visitas: integer("visitas").notNull().default(0),
}, (t) => [primaryKey({ columns: [t.dia, t.rota, t.origem] })]);

/**
 * Lista de espera do lançamento das formações na Solution (2026-08-29).
 *
 * É a PRIMEIRA tabela do site com dado pessoal desde o desligamento da
 * plataforma, e por isso carrega mais cuidado que o tamanho dela sugere:
 *
 * - `email` é único por lower() — reenviar o formulário não duplica ninguém,
 *   e a rota trata o conflito como sucesso: quem já está na lista não precisa
 *   saber que já estava, e responder "já cadastrado" vazaria a informação de
 *   que aquele e-mail está na base para quem apenas o digitou.
 * - `consentimentoEm` existe separado de `criadoEm` de propósito. São a mesma
 *   coisa hoje, mas registram fatos diferentes: quando a pessoa entrou, e
 *   quando ela consentiu com o compartilhamento com o Pecege. Se o texto do
 *   consentimento mudar e for preciso recoletar, é esta coluna que diz quem
 *   consentiu sob qual regime — a data de cadastro não serviria de prova.
 */
export const listaEspera = pgTable("lista_espera", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: text("nome").notNull(),
  email: text("email").notNull(),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  consentimentoEm: timestamp("consentimento_em", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("lista_espera_email_unico").on(sql`lower(${t.email})`)]);

export type ItemVenda = { slug: string; nome: string; descontoPct: number; precoCentavos: number };
export type StatusVenda = "pendente" | "pago" | "cancelado" | "estornado" | "falhou";
export type ModoVenda = "teste" | "real";

/**
 * Vendas do catálogo de cursos (2026-09-22).
 *
 * A IAgentics vende e recebe pelo Asaas; o acesso é liberado pelo Pecege na
 * Solution, a partir desta lista no /admin (sem aviso automático, decisão do
 * Rodrigo). `acesso_liberado_em` é quem diz que ninguém pagou e ficou sem curso.
 *
 * SEM CPF, em nenhuma coluna: o Asaas exige o CPF para cobrar e é ele quem o
 * guarda. Aqui fica o suficiente para saber quem liberar.
 *
 * `itens` congela nome e preço no momento da compra: se o catálogo mudar
 * depois, a venda continua dizendo o que foi vendido e por quanto.
 *
 * `modo` separa as compras da prévia (preço de teste, dinheiro real) das
 * vendas de verdade — o painel nunca soma uma com a outra.
 */
export const vendas = pgTable(
  "vendas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    criadaEm: timestamp("criada_em", { withTimezone: true }).notNull().defaultNow(),
    nome: text("nome").notNull(),
    email: text("email").notNull(),
    telefone: text("telefone").notNull(),
    itens: jsonb("itens").$type<ItemVenda[]>().notNull(),
    totalCentavos: integer("total_centavos").notNull(),
    modo: text("modo").$type<ModoVenda>().notNull(),
    status: text("status").$type<StatusVenda>().notNull().default("pendente"),
    asaasClienteId: text("asaas_cliente_id"),
    asaasCobrancaId: text("asaas_cobranca_id"),
    urlFatura: text("url_fatura"),
    consentimentoEm: timestamp("consentimento_em", { withTimezone: true }).notNull().defaultNow(),
    pagoEm: timestamp("pago_em", { withTimezone: true }),
    acessoLiberadoEm: timestamp("acesso_liberado_em", { withTimezone: true }),
  },
  (t) => [
    check("vendas_modo_valido", sql`${t.modo} in ('teste', 'real')`),
    check("vendas_status_valido", sql`${t.status} in ('pendente', 'pago', 'cancelado', 'estornado', 'falhou')`),
  ],
);

/**
 * ASSINATURAS da plataforma Solution, vendidas na /cursos (2026-10-14, pedido
 * do Rodrigo: "mudaremos a forma de compra para assinatura, R$ 49,90 por
 * mês"). Substituiu a venda avulsa da prévia do catálogo (`vendas` fica como
 * histórico).
 *
 * Cada linha é uma assinatura no Asaas (`/subscriptions`, ciclo mensal,
 * cobrança UNDEFINED: cartão, Pix ou boleto a cada fatura). O webhook acha a
 * linha pelo id da assinatura que vem em `payment.subscription`.
 *
 * `pagoAte` é até quando o acesso está pago: cada pagamento confirmado empurra
 * para o vencimento daquela fatura + 1 mês. O /admin usa isso para dizer ao
 * Pecege quem liberar e quem revogar — a liberação na Solution é manual.
 *
 * CPF não entra aqui: vai direto ao Asaas, como em `vendas`.
 */
export type StatusAssinatura = "pendente" | "ativa" | "atrasada" | "cancelada" | "contestada" | "estornada" | "falhou";

export const assinaturas = pgTable(
  "assinaturas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    criadaEm: timestamp("criada_em", { withTimezone: true }).notNull().defaultNow(),
    nome: text("nome").notNull(),
    email: text("email").notNull(),
    telefone: text("telefone").notNull(),
    valorCentavos: integer("valor_centavos").notNull(),
    status: text("status").$type<StatusAssinatura>().notNull().default("pendente"),
    asaasClienteId: text("asaas_cliente_id"),
    asaasAssinaturaId: text("asaas_assinatura_id").unique(),
    urlFatura: text("url_fatura"),
    consentimentoEm: timestamp("consentimento_em", { withTimezone: true }).notNull().defaultNow(),
    pagoAte: date("pago_ate"),
    ultimoPagamentoEm: timestamp("ultimo_pagamento_em", { withTimezone: true }),
    acessoLiberadoEm: timestamp("acesso_liberado_em", { withTimezone: true }),
    acessoRevogadoEm: timestamp("acesso_revogado_em", { withTimezone: true }),
    canceladaEm: timestamp("cancelada_em", { withTimezone: true }),
    /** E-mail de boas-vindas enviado (2026-10-16): marcado ANTES do envio, para
     *  os dois avisos do mesmo pagamento (confirmado e recebido) não mandarem
     *  dois e-mails; desfeito se o envio falhar. */
    boasVindasEm: timestamp("boas_vindas_em", { withTimezone: true }),
    /** Preço de fundador (migração 0018): até esta data a assinatura custa
     *  R$ 29,90; depois, o /admin manda reajustar para o preço público.
     *  `bolsaInscricaoId` é a inscrição cujo voucher gerou a assinatura. */
    precoFundadorAte: date("preco_fundador_ate"),
    bolsaInscricaoId: uuid("bolsa_inscricao_id"),
  },
  (t) => [
    check(
      "assinaturas_status_valido",
      sql`${t.status} in ('pendente', 'ativa', 'atrasada', 'cancelada', 'contestada', 'estornada', 'falhou')`,
    ),
  ],
);

/**
 * INSCRIÇÕES do Desafio Prova Real (/bolsas; nasceu como Desafio das 50
 * Bolsas em 2026-11-03 e foi refeito em 2026-11-18, docs/PLANO-BOLSAS.md).
 *
 * Uma inscrição por e-mail (único por lower(), como a lista de espera). A
 * equipe avalia fora do site (CSV do /admin/bolsas) e o resultado volta para
 * `status`.
 *
 * Desde 2026-11-18 o formulário não pede mais cargo, nível, área nem tamanho
 * do time (migração 0016 tirou o NOT NULL; as linhas antigas, se houver,
 * guardam o que foi respondido) e não há mais vídeo de entrada (`video_url` e
 * `video_em` ficam sem uso). `token` continua sendo gerado, sem link que o use.
 *
 * As caixas do formulário viram datas: duas obrigatórias (regulamento, ciência
 * do uso na seleção) e três opcionais (contato comercial depois do desafio,
 * grupo exclusivo de WhatsApp, uso de nome e imagem). Data e não booleano
 * pelo mesmo motivo de `lista_espera.consentimento_em`: é a prova de quando.
 *
 * Sem CPF.
 */
export type StatusBolsa = "inscrito" | "selecionado" | "espera" | "nao_selecionado" | "aceitou" | "perdeu";

export const bolsasInscricoes = pgTable(
  "bolsas_inscricoes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    criadaEm: timestamp("criada_em", { withTimezone: true }).notNull().defaultNow(),
    token: text("token").notNull().unique(),
    nome: text("nome").notNull(),
    email: text("email").notNull(),
    whatsapp: text("whatsapp").notNull(),
    cargo: text("cargo"),
    nivel: text("nivel"),
    empresa: text("empresa").notNull(),
    area: text("area"),
    tamanhoTime: text("tamanho_time"),
    instagram: text("instagram"),
    linkedin: text("linkedin"),
    problema: text("problema").notNull(),
    videoUrl: text("video_url"),
    videoEm: timestamp("video_em", { withTimezone: true }),
    status: text("status").$type<StatusBolsa>().notNull().default("inscrito"),
    regulamentoEm: timestamp("regulamento_em", { withTimezone: true }).notNull(),
    cienciaDadosEm: timestamp("ciencia_dados_em", { withTimezone: true }).notNull(),
    contatoComercialEm: timestamp("contato_comercial_em", { withTimezone: true }),
    usoImagemEm: timestamp("uso_imagem_em", { withTimezone: true }),
    grupoWhatsappEm: timestamp("grupo_whatsapp_em", { withTimezone: true }),
    /* Avaliação (migração 0017, 2026-11-18): notas de 0 a 10 pela resposta,
       sim/não pelo perfil público; nulo é "ainda não avaliado". */
    clareza: smallint("clareza"),
    solucao30Dias: smallint("solucao_30_dias"),
    seguiuAcademy: boolean("seguiu_academy"),
    publicouPost: boolean("publicou_post"),
    observacao: text("observacao"),
    resultadoEnviadoEm: timestamp("resultado_enviado_em", { withTimezone: true }),
    /* Voucher do preço de fundador (migração 0018): código secreto enviado por
       e-mail, válido por 15 dias, de uso único. `voucherUsadoEm` é reservado
       ANTES de falar com o Asaas e devolvido se a assinatura não nasce. */
    voucherCodigo: text("voucher_codigo"),
    voucherEnviadoEm: timestamp("voucher_enviado_em", { withTimezone: true }),
    voucherValidoAte: date("voucher_valido_ate"),
    voucherUsadoEm: timestamp("voucher_usado_em", { withTimezone: true }),
    /* O E-Proc da empresa (migração 0024, 2026-11-30, quando a campanha
       virou sorteio e a inscrição passou a pedir só o e-mail e isto). Nulo nas
       inscrições de antes. Chaves em EPROCS (lib/bolsas/regras.ts). */
    eproc: text("eproc"),
    eprocOutro: text("eproc_outro"),
  },
  (t) => [
    uniqueIndex("bolsas_inscricoes_email_unico").on(sql`lower(${t.email})`),
    uniqueIndex("bolsas_inscricoes_voucher_unico").on(t.voucherCodigo),
    check(
      "bolsas_inscricoes_status_valido",
      sql`${t.status} in ('inscrito', 'selecionado', 'espera', 'nao_selecionado', 'aceitou', 'perdeu')`,
    ),
  ],
);

/**
 * Contatos da calculadora da Reforma Tributária (2026-11-18, migração 0019).
 *
 * Quem pede o comparativo por e-mail. `cenario` guarda o que a pessoa
 * calculou (sem dado pessoal), porque é o que a equipe usa para puxar a
 * conversa. Sem índice único no e-mail: a mesma pessoa pode pedir vários
 * cenários, e cada pedido é um sinal de interesse.
 * `avisar_aliquotas_em` é o aviso opcional de quando o Senado e o Comitê
 * Gestor fixarem as alíquotas; `email_enviado_em` diz se o comparativo saiu.
 */
export const leadsReforma = pgTable(
  "leads_reforma",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    nome: text("nome").notNull(),
    email: text("email").notNull(),
    empresa: text("empresa").notNull(),
    cargo: text("cargo"),
    cenario: jsonb("cenario").notNull(),
    consentimentoEm: timestamp("consentimento_em", { withTimezone: true }).notNull(),
    avisarAliquotasEm: timestamp("avisar_aliquotas_em", { withTimezone: true }),
    emailEnviadoEm: timestamp("email_enviado_em", { withTimezone: true }),
  },
  (t) => [index("leads_reforma_email").on(sql`lower(${t.email})`)],
);

/**
 * "Avise-me quando a regra mudar" da Reforma (2026-12-23, migração 0026):
 * só o e-mail, um por pessoa. Os avisos são enviados à mão pelo Rodrigo, a
 * partir de /admin/avisos-reforma.csv.
 */
export const avisosReforma = pgTable(
  "avisos_reforma",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    email: text("email").notNull(),
    origem: text("origem").notNull(),
  },
  (t) => [uniqueIndex("avisos_reforma_email").on(sql`lower(${t.email})`)],
);

/**
 * Cadastros do buscador de fornecedores (/preview/buscador-de-fornecedores,
 * migração 0025, 2026-12-03): quem se cadastrou para liberar 25 resultados,
 * os contatos e a RFQ. `contexto` guarda o que a pessoa buscava (produto, UF,
 * município) e `demo`, se o cadastro foi feito com dados fictícios.
 */
export const leadsBuscador = pgTable(
  "leads_buscador",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    nome: text("nome").notNull(),
    email: text("email").notNull(),
    empresa: text("empresa").notNull(),
    cargo: text("cargo"),
    telefone: text("telefone"),
    contexto: jsonb("contexto"),
    consentimentoEm: timestamp("consentimento_em", { withTimezone: true }).notNull(),
  },
  (t) => [index("leads_buscador_email").on(sql`lower(${t.email})`)],
);

/**
 * Cadastros do sorteio no Case 2026 (/sorteio, migração 0020, 2026-11-23).
 * `numero` é o número da sorte: sequência única na tabela inteira, para a
 * página servir a outros eventos (`evento`) sem repetir número. Um cadastro
 * por e-mail em cada evento. `comunicacoes_em` é a autorização OPCIONAL de
 * conteúdos e novidades; sem ela, o dado só serve ao sorteio.
 */
export const sorteioCadastros = pgTable(
  "sorteio_cadastros",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    numero: integer("numero").notNull().unique().default(sql`nextval('sorteio_numero')`),
    evento: text("evento").notNull(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    nome: text("nome").notNull(),
    email: text("email").notNull(),
    whatsapp: text("whatsapp").notNull(),
    empresa: text("empresa").notNull(),
    cargo: text("cargo").notNull(),
    area: text("area").notNull(),
    regulamentoEm: timestamp("regulamento_em", { withTimezone: true }).notNull(),
    /** Declarou seguir a IAgentics no Instagram e/ou no LinkedIn (migração 0021). */
    seguindoEm: timestamp("seguindo_em", { withTimezone: true }),
    comunicacoesEm: timestamp("comunicacoes_em", { withTimezone: true }),
    emailEnviadoEm: timestamp("email_enviado_em", { withTimezone: true }),
  },
  (t) => [uniqueIndex("sorteio_evento_email").on(t.evento, t.email)],
);

/**
 * Cadastros do Nexo Demo (/nexo/demo, migração 0022, 2026-11-27):
 * quem pediu acesso à demonstração do Nexo e até onde foi. `token` é o
 * acesso (vai no link do e-mail, para a pessoa voltar); `passo` é o índice do
 * passo mais distante alcançado (lib/nexo-demo/regras.ts, `PASSOS`) e nunca
 * diminui. Sem índice único no e-mail, de propósito: cadastro repetido vira
 * linha nova, porque devolver o acesso antigo a quem digita um e-mail alheio
 * entregaria o cadastro de outra pessoa.
 */
export const nexoDemoLeads = pgTable(
  "nexo_demo_leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    token: text("token").notNull().unique(),
    criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
    /** Entrou em 2026-11-27, no mesmo dia (migração 0023): o Rodrigo aprovou pedir o nome. */
    nome: text("nome").notNull().default(""),
    email: text("email").notNull(),
    empresa: text("empresa").notNull(),
    celular: text("celular").notNull(),
    linkedin: text("linkedin").notNull(),
    cienciaEm: timestamp("ciencia_em", { withTimezone: true }).notNull(),
    passo: smallint("passo").notNull().default(0),
    passoEm: timestamp("passo_em", { withTimezone: true }),
    concluiuEm: timestamp("concluiu_em", { withTimezone: true }),
    emailEnviadoEm: timestamp("email_enviado_em", { withTimezone: true }),
  },
  (t) => [index("nexo_demo_leads_email").on(sql`lower(${t.email})`)],
);

/**
 * Acesso à página /skills por código enviado ao e-mail (migração 0027,
 * 2026-12-31). `skills_kv` guarda o código (só o HMAC, nunca o número), as
 * tentativas e os limites de pedidos, cada um com vencimento; linhas vencidas
 * há mais de um dia são apagadas a cada pedido de código. `skills_cadastros`
 * guarda quem confirmou o e-mail. Para apagar uma pessoa:
 * DELETE FROM skills_cadastros WHERE email = '...'.
 */
export const skillsKv = pgTable(
  "skills_kv",
  {
    chave: text("chave").primaryKey(),
    valor: text("valor").notNull(),
    expiraEm: timestamp("expira_em", { withTimezone: true }).notNull(),
  },
  (t) => [index("skills_kv_expira_em").on(t.expiraEm)],
);

export const skillsCadastros = pgTable("skills_cadastros", {
  email: text("email").primaryKey(),
  aceitaContato: boolean("aceita_contato").notNull().default(false),
  criadoEm: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
  ultimoAcessoEm: timestamp("ultimo_acesso_em", { withTimezone: true }).notNull().defaultNow(),
  origem: text("origem").notNull(),
});
