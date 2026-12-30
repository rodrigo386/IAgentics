/**
 * Os eventos medidos dentro das páginas (a /cursos desde 2026-10-29; a
 * /bolsas desde 2026-11-23, no dia do lançamento do Desafio Prova Real, com
 * 41 visitas e nenhuma inscrição até as 10h). A lista é FECHADA: o endpoint é
 * público (como o de visitas), então o que ele aceita define quantas linhas o
 * banco ganha por dia. Evento novo = entra aqui, no painel (/admin/cursos ou
 * /admin/bolsas) e na política de privacidade.
 *
 * Os da /bolsas vão na mesma tabela (eventos_cursos, dia + evento), com o
 * prefixo "bolsas_": é ele que separa os dois painéis.
 */
/** Campos do formulário da assinatura (/cursos) que o NAVEGADOR pode barrar e em que se
 *  mede o primeiro toque, e motivos com que o SERVIDOR recusa (as chaves de
 *  cursos.assinatura.formulario.erros). Medidos desde 2026-12-10: de 114 visitas em
 *  30 dias, 6 começaram o formulário e nenhuma o enviou, e sem isto não dá para
 *  saber em que campo a pessoa para. */
export const CAMPOS_CURSOS = ["nome", "email", "cpf", "telefone", "consentimento", "compartilhamento"] as const;
export const MOTIVOS_CURSOS = ["nome", "email", "cpf", "telefone", "consentimento", "compartilhamento", "muitas_tentativas", "falha"] as const;

export const EVENTOS_CURSOS = [
  "rolagem_50", // rolou até a metade da página
  "rolagem_100", // chegou ao fim da página
  "cta_topo", // clicou em "Assinar" no topo
  "cta_fixo", // clicou no botão fixo que acompanha a rolagem
  "formulario_inicio", // começou a preencher o formulário
  "formulario_envio", // apertou "Ir para o pagamento"
  "formulario_erro", // o envio voltou com erro (campo inválido, Asaas fora, etc.)
  "formulario_ok", // foi levado para a fatura
  ...CAMPOS_CURSOS.map((c) => `formulario_campo_${c}` as const), // tocou neste campo pela primeira vez (o último campo tocado mostra onde a pessoa parou)
  ...CAMPOS_CURSOS.map((c) => `formulario_bloqueio_${c}` as const), // o navegador barrou o envio neste campo
  ...MOTIVOS_CURSOS.map((m) => `formulario_erro_${m}` as const), // o servidor recusou por este motivo
] as const;

/** Campos do formulário da /bolsas que o NAVEGADOR pode barrar (required, type=email…).
 *  Desde 2026-11-30 (sorteio) o formulário tem só e-mail, E-Proc e o aceite; os
 *  campos de antes continuam na lista para o painel mostrar o histórico. */
export const CAMPOS_BOLSAS = [
  "email", "eproc", "eprocOutro", "regulamento",
  "nome", "empresa", "whatsapp", "instagram", "linkedin", "problema", "cienciaDados",
] as const;
/** Motivos com que o SERVIDOR recusa a inscrição (as chaves de bolsas.formulario.erros,
 *  com as de antes de 2026-11-30 pelo mesmo motivo). */
export const MOTIVOS_BOLSAS = [
  "email", "eproc", "eprocOutro", "regulamento", "fechadas", "limite", "falha",
  "nome", "whatsapp", "perfis", "problema", "cienciaDados",
] as const;

export const EVENTOS_BOLSAS = [
  "bolsas_rolagem_50",
  "bolsas_rolagem_100",
  "bolsas_cta_topo", // "Quero participar" da capa (#cta-bolsas)
  "bolsas_cta_fixo", // o botão fixo (BarraBolsas)
  "bolsas_formulario_inicio", // tocou no primeiro campo
  "bolsas_formulario_envio", // o envio saiu do navegador para o servidor
  "bolsas_formulario_ok", // inscrição registrada
  ...CAMPOS_BOLSAS.map((c) => `bolsas_bloqueio_${c}` as const), // o navegador barrou o envio neste campo
  ...MOTIVOS_BOLSAS.map((m) => `bolsas_erro_${m}` as const), // o servidor recusou por este motivo
] as const;

/** Motivos com que o pedido do comparativo da calculadora é barrado, no navegador
 *  ou no servidor (as chaves de reforma.lead.erros que o formulário usa). */
export const MOTIVOS_REFORMA = ["cenario", "nome", "email", "consentimento", "limite", "falha"] as const;

/** A calculadora da Reforma Tributária (/reforma-tributaria-compras), medida desde
 *  2026-11-27: de 210 visitas em 30 dias saiu 1 pedido de comparativo, e sem estes
 *  eventos não dá para saber em que etapa as pessoas saem. */
export const EVENTOS_REFORMA = [
  "reforma_rolagem_50",
  "reforma_rolagem_100",
  "reforma_cta_topo", // "Comparar cotações" da capa (#cta-reforma)
  "reforma_calculo", // montou uma comparação com resultado (uma vez por visita)
  "reforma_cta_resultado", // clicou em "Receber por e-mail" logo abaixo do resultado
  "reforma_formulario_inicio", // tocou num campo do pedido por e-mail
  "reforma_formulario_envio", // o pedido saiu do navegador para o servidor
  "reforma_formulario_ok", // pedido registrado
  "reforma_copiar_comparacao", // "Copiar resultado" no comparador (2026-12-25)
  "reforma_copiar_icms", // o mesmo botão na calculadora de ICMS
  "reforma_copiar_ncm", // o mesmo botão na consulta de NCM
  ...MOTIVOS_REFORMA.map((m) => `reforma_erro_${m}` as const), // o pedido foi barrado por este motivo
] as const;

/** Campos do cadastro do Nexo Demo que o NAVEGADOR pode barrar, e motivos com que o
 *  SERVIDOR recusa (as chaves de nexoDemo.formulario.erros). */
export const CAMPOS_DEMO = ["nome", "email", "empresa", "celular", "linkedin", "ciencia"] as const;
export const MOTIVOS_DEMO = ["nome", "email", "empresa", "celular", "linkedin", "ciencia", "limite", "falha"] as const;

/** O Nexo Demo (/nexo/demo), medido desde 2026-12-03 (pedido do Rodrigo, "faça a
 *  medição" como na /bolsas): 5 visitas e nenhum cadastro nos três primeiros dias
 *  depois da promoção, e sem estes eventos não dá para saber onde a pessoa para.
 *  Desde 2026-12-22 a demo abre sem cadastro, e ele é opcional no fecho.
 *  Até onde cada cadastro foi DENTRO da demonstração já está no banco (passo). */
export const EVENTOS_DEMO = [
  "demo_rolagem_50",
  "demo_rolagem_100",
  "demo_comecou", // clicou em "Começar a demonstração" (sem cadastro desde 2026-12-22)
  "demo_concluiu", // chegou à ordem de compra, com ou sem cadastro
  "demo_convite_consulta", // clicou no convite para a demo na consulta de NCM
  "demo_convite_icms", // clicou no convite sob o resultado da calculadora de ICMS (2026-12-25)
  "demo_convite_reforma", // clicou no convite sob o resultado do comparador (2026-12-25)
  "demo_convite_menu", // clicou em "Testar a demo" no menu (2026-12-30)
  "demo_convite_home", // clicou num botão da demo na home (2026-12-30)
  "demo_convite_nexo", // clicou num botão da demo nas páginas do Nexo (2026-12-30)
  "demo_formulario_inicio", // tocou num campo do cadastro
  "demo_formulario_envio", // o cadastro saiu do navegador para o servidor
  "demo_formulario_ok", // cadastro feito (até 2026-12-22, era a entrada; hoje é opcional, no fecho)
  ...CAMPOS_DEMO.map((c) => `demo_bloqueio_${c}` as const), // o navegador barrou o envio neste campo
  ...MOTIVOS_DEMO.map((m) => `demo_erro_${m}` as const), // o servidor recusou por este motivo
  "demo_login_abrir", // histórico: o login por e-mail saiu da entrada em 2026-12-22
  "demo_login_envio", // histórico, idem
  "demo_retorno", // voltou para dentro da demo (acesso guardado no navegador ou link do e-mail)
] as const;

export const EVENTOS = [...EVENTOS_CURSOS, ...EVENTOS_BOLSAS, ...EVENTOS_REFORMA, ...EVENTOS_DEMO] as const;
export type EventoCursos = (typeof EVENTOS_CURSOS)[number];
export type EventoBolsas = (typeof EVENTOS_BOLSAS)[number];
export type EventoReforma = (typeof EVENTOS_REFORMA)[number];
export type EventoDemo = (typeof EVENTOS_DEMO)[number];
export type Evento = (typeof EVENTOS)[number];

export function eventoValido(e: unknown): e is Evento {
  return typeof e === "string" && (EVENTOS as readonly string[]).includes(e);
}
