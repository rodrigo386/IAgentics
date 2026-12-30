import { CENTROS, URGENCIAS } from "./dados";
import type { Lingua } from "@/lib/i18n";
import { dadoEm, textosDemo } from "./lingua";
import { responder, semEnchimento, type RespostaMia } from "./mia";
import { LINHAS_MAX, QTD_MAX, classificar, isoEm, itemDoCatalogo, semAcento, type Estado, type Formulario, type LinhaForm } from "./regras";

/**
 * A MIA que abre a requisição conversando (2026-12-22), como no Nexo 1.8:
 * entende o pedido escrito do jeito da pessoa, pergunta só o que falta, uma
 * coisa por vez e com opções prontas, mostra a requisição montada e só abre
 * com o "pode abrir". Continua sendo POR REGRAS, no navegador (ver mia.ts):
 * nada do que a pessoa digita sai da máquina dela.
 */
export type Pergunta = "item" | "urgencia" | "data" | "centro" | "confirmar";
export type Conversa = { linhas: LinhaForm[]; urgencia: string; necessarioAte: string; centro: string; pergunta: Pergunta };
export type Turno = {
  resposta: RespostaMia & { opcoes?: readonly string[]; requisicao?: Formulario };
  conversa: Conversa | null;
  /** A pessoa confirmou: a moldura abre a RC com isto. */
  abrir?: Formulario;
  /** A pessoa preferiu o formulário: vai com o que já se sabe. */
  formulario?: Formulario;
};

const VAZIA: Conversa = { linhas: [], urgencia: "", necessarioAte: "", centro: "", pergunta: "item" };
const DIAS_SEMANA = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
const DIAS_EN = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MESES_EN = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const LER: Record<Lingua, { junta: RegExp; urgente: RegExp; cancelar: RegExp; formulario: RegExp; confirmar: RegExp }> = {
  pt: {
    junta: /,|;|\+|\be\b|\bmais\b/i,
    urgente: /\burgent/,
    cancelar: /^(cancelar|cancela|deixa pra la|desistir|parar)\b/,
    formulario: /\bformulario\b/,
    confirmar: /^(pode|sim|ok|isso|abre|abrir|confirmo|confirmar|certo|perfeito)\b/,
  },
  en: {
    junta: /,|;|\+|\band\b|\bplus\b/i,
    urgente: /\burgent|\basap\b/,
    cancelar: /^(cancel|never ?mind|forget it|stop)\b/,
    formulario: /\bform\b/,
    confirmar: /^(go ahead|yes|yep|ok|okay|sure|open|confirm|right|correct|perfect|do it)\b/,
  },
};

/** Data do dia a dia ("semana que vem", "até sexta", "em 10 dias", "15/01"); `resto` é o texto sem ela, para o número não virar quantidade. */
export function lerData(texto: string, hoje: Date, l: Lingua = "pt"): { iso: string | null; resto: string } {
  let iso: string | null = null;
  let resto = texto;
  const tentar = (re: RegExp, f: (m: RegExpMatchArray) => string | null) => {
    if (iso) return;
    const m = resto.match(re);
    const achou = m ? f(m) : null;
    if (!m || !achou) return;
    iso = achou;
    resto = resto.replace(m[0], " ");
  };
  const doDia = (dia: number, mes: number, escrito?: string) => {
    const doAno = (ano: number) => {
      const d = new Date(ano, mes - 1, dia, 12);
      return d.getMonth() === mes - 1 && d.getDate() === dia ? isoEm(d, 0) : null;
    };
    if (escrito) return doAno(Number(escrito));
    const deste = doAno(hoje.getFullYear());
    /* Sem o ano, dia que já passou é do ano que vem. */
    return deste && deste < isoEm(hoje, 0) ? doAno(hoje.getFullYear() + 1) : deste;
  };
  const fimDoMes = () => isoEm(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 12), 0);
  const noDiaDaSemana = (alvo: number) => isoEm(hoje, (alvo - hoje.getDay() + 7) % 7 || 7);
  if (l === "en") {
    const by = "(?:\\b(?:by|for|on|until|before) )?(?:the )?";
    const mes = `(${MESES_EN.join("|")})[a-z]*\\.?`;
    const nth = "(\\d{1,2})(?:st|nd|rd|th)?";
    const doMes = (nome: string) => MESES_EN.indexOf(nome.toLowerCase()) + 1;
    tentar(new RegExp(`${by}\\b(\\d{4})-(\\d{2})-(\\d{2})\\b`, "i"), (m) => doDia(Number(m[3]), Number(m[2]), m[1]));
    /* "1/15" é mês e dia; com o primeiro acima de 12 só pode ser dia e mês. */
    tentar(new RegExp(`${by}\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?\\b`, "i"), (m) => (Number(m[1]) > 12 ? doDia(Number(m[1]), Number(m[2]), m[3]) : doDia(Number(m[2]), Number(m[1]), m[3])));
    tentar(new RegExp(`${by}\\b${mes} ${nth}\\b(?:,? (\\d{4})\\b)?`, "i"), (m) => doDia(Number(m[2]), doMes(m[1]), m[3]));
    tentar(new RegExp(`${by}\\b${nth} (?:of )?${mes}(?![a-z])(?:,? (\\d{4})\\b)?`, "i"), (m) => doDia(Number(m[1]), doMes(m[2]), m[3]));
    tentar(/\b(?:in|within) (\d{1,3}) days?\b/i, (m) => isoEm(hoje, Number(m[1])));
    tentar(/\b(?:in|within) (\d{1,2}) weeks?\b/i, (m) => isoEm(hoje, Number(m[1]) * 7));
    tentar(new RegExp(`${by}\\bnext week\\b`, "i"), () => isoEm(hoje, 7));
    tentar(new RegExp(`${by}\\bnext month\\b`, "i"), () => isoEm(hoje, 30));
    tentar(new RegExp(`${by}\\bend of (?:the |this )?month\\b`, "i"), fimDoMes);
    tentar(new RegExp(`${by}\\btomorrow\\b`, "i"), () => isoEm(hoje, 1));
    tentar(new RegExp(`${by}(?:next |this )?\\b(${DIAS_EN.join("|")})\\b`, "i"), (m) => noDiaDaSemana(DIAS_EN.indexOf(m[1].toLowerCase())));
    return { iso, resto };
  }
  const antes = "(?:para |pra |at[eé] )?(?:o |a |as |dia )?";
  tentar(new RegExp(`${antes}\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?\\b`, "i"), (m) => doDia(Number(m[1]), Number(m[2]), m[3]));
  tentar(/\b(?:em|daqui a) (\d{1,3}) dias?\b/i, (m) => isoEm(hoje, Number(m[1])));
  tentar(/\b(?:em|daqui a) (\d{1,2}) semanas?\b/i, (m) => isoEm(hoje, Number(m[1]) * 7));
  tentar(new RegExp(`${antes}\\b(?:semana que vem|pr[oó]xima semana)`, "i"), () => isoEm(hoje, 7));
  tentar(new RegExp(`${antes}\\b(?:m[eê]s que vem|pr[oó]ximo m[eê]s)`, "i"), () => isoEm(hoje, 30));
  tentar(new RegExp(`${antes}\\b(?:fim|final) do m[eê]s`, "i"), fimDoMes);
  tentar(new RegExp(`${antes}\\bamanh[aã]`, "i"), () => isoEm(hoje, 1));
  tentar(new RegExp(`${antes}\\b(segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)(?:-feira)?(?![a-zà-ú])`, "i"), (m) => noDiaDaSemana(DIAS_SEMANA.indexOf(semAcento(m[1]))));
  return { iso, resto };
}

/** Devolve o código (em português), lido no idioma da pessoa. */
export function lerUrgencia(texto: string, l: Lingua = "pt"): string | null {
  const n = semAcento(texto);
  const direta = URGENCIAS.find((u) => n.split(" ").includes(semAcento(dadoEm(l, u))));
  return direta ?? (LER[l].urgente.test(n) ? "Alta" : null);
}

export function lerCentro(texto: string, l: Lingua = "pt"): string | null {
  const n = ` ${semAcento(texto)} `;
  return CENTROS.find((c) => dadoEm(l, c).split(" · ").some((parte) => n.includes(` ${semAcento(parte)} `))) ?? null;
}

/** "10 notebooks e 5 monitores" → duas linhas do catálogo. */
export function lerItens(texto: string, l: Lingua = "pt"): LinhaForm[] {
  const linhas: LinhaForm[] = [];
  for (const parte of texto.split(LER[l].junta)) {
    const c = classificar(parte.replace(/\d+/g, " "), l);
    if (!("item" in c)) continue;
    const nome = dadoEm(l, itemDoCatalogo(c.item)!.nome);
    const qtd = Math.min(QTD_MAX, Math.max(1, Number(parte.match(/\d{1,4}/)?.[0] ?? 1)));
    const igual = linhas.find((x) => x.texto === nome);
    if (igual) igual.qtd = Math.min(QTD_MAX, igual.qtd + qtd);
    else if (linhas.length < LINHAS_MAX) linhas.push({ texto: nome, qtd });
  }
  return linhas;
}

const formulario = (c: Conversa): Formulario => ({ linhas: c.linhas, urgencia: c.urgencia, necessarioAte: c.necessarioAte, centro: c.centro, justificativa: "" });
const descreve = (ls: LinhaForm[], l: Lingua) => ls.map((x) => `${x.qtd} × ${x.texto}`).join(textosDemo(l).cotacoes.listaE);

/** Guarda na conversa tudo o que o texto disser: itens, data, urgência e centro de custo, juntos ou não. */
function ler(texto: string, c: Conversa, hoje: Date, l: Lingua): Conversa {
  const { iso, resto } = lerData(texto, hoje, l);
  /* Item só se lê quando é o assunto: "TI" e "Facilities" são centro de custo, não pedido novo. */
  const itens = c.linhas.length === 0 || c.pergunta === "confirmar" ? lerItens(resto, l) : [];
  return { ...c, linhas: itens.length > 0 ? itens : c.linhas, urgencia: lerUrgencia(resto, l) ?? c.urgencia, necessarioAte: iso ?? c.necessarioAte, centro: lerCentro(resto, l) ?? c.centro };
}

function perguntar(c: Conversa, hoje: Date, l: Lingua, abertura = ""): Turno {
  const t = textosDemo(l).conversa;
  const com = (texto: string) => (abertura ? `${abertura} ${texto}` : texto);
  if (c.linhas.length === 0) return { conversa: { ...c, pergunta: "item" }, resposta: { texto: com(t.oQue), opcoes: t.oQueOpcoes } };
  if (c.necessarioAte && c.necessarioAte < isoEm(hoje, 0)) return { conversa: { ...c, necessarioAte: "", pergunta: "data" }, resposta: { texto: com(t.dataPassada), opcoes: t.dataOpcoes } };
  if (!c.urgencia) return { conversa: { ...c, pergunta: "urgencia" }, resposta: { texto: com(t.urgencia), opcoes: URGENCIAS.map((u) => dadoEm(l, u)) } };
  if (!c.necessarioAte) return { conversa: { ...c, pergunta: "data" }, resposta: { texto: com(t.data), opcoes: t.dataOpcoes } };
  if (!c.centro) return { conversa: { ...c, pergunta: "centro" }, resposta: { texto: com(t.centro), opcoes: CENTROS.map((x) => dadoEm(l, x)) } };
  return { conversa: { ...c, pergunta: "confirmar" }, resposta: { texto: com(t.resumo), opcoes: [t.podeAbrir, t.ajustar, t.cancelar], requisicao: formulario(c) } };
}

function continuar(texto: string, c: Conversa, hoje: Date, l: Lingua): Turno {
  const t = textosDemo(l).conversa;
  const re = LER[l];
  const n = semAcento(texto);
  if (re.cancelar.test(n)) return { conversa: null, resposta: { texto: t.cancelada } };
  if (re.formulario.test(n)) return { conversa: null, resposta: { texto: t.noFormulario, ir: "abrir" }, formulario: formulario(c) };
  const nova = ler(texto, c, hoje, l);
  const mudou = JSON.stringify(nova) !== JSON.stringify(c);
  if (c.pergunta === "confirmar") {
    if (mudou) return perguntar(nova, hoje, l, t.mudei);
    if (re.confirmar.test(n)) return { conversa: null, resposta: { texto: t.abrindo }, abrir: formulario(c) };
    return perguntar(c, hoje, l);
  }
  if (!mudou) {
    if (c.pergunta === "item") return { conversa: c, resposta: { texto: t.fora(texto.trim()), opcoes: t.oQueOpcoes } };
    return { conversa: c, resposta: { texto: c.pergunta === "data" ? t.dataInvalida : t.repita, opcoes: perguntar(c, hoje, l).resposta.opcoes } };
  }
  return perguntar(nova, hoje, l, c.pergunta === "item" ? t.entendi(descreve(nova.linhas, l)) : "");
}

/**
 * Um turno da conversa com a MIA. Comando com "/" sempre vai às respostas de
 * mia.ts (e não perde a requisição em montagem); pedido de compra escrito com
 * palavras comuns vira conversa.
 */
export function turno(texto: string, e: Estado, conversa: Conversa | null, hoje: Date, l: Lingua = "pt"): Turno {
  const t = textosDemo(l).conversa;
  const comando = texto.trim().startsWith("/");
  if (conversa && !comando && !e.rc) return continuar(texto, conversa, hoje, l);
  const { resto } = lerData(texto, hoje, l);
  const resposta = responder(texto, e, l);
  if (comando || e.rc) return { resposta, conversa: e.rc ? null : conversa };
  const itens = lerItens(resto, l);
  /* "Qual a última compra de notebook?" cita um item, mas pergunta outra coisa: só vira pedido o que mia.ts já lê como compra, ou item com quantidade. */
  if (resposta.preencher || (itens.length > 0 && resposta.bloco === "ajuda" && /\d/.test(resto))) {
    const c = ler(texto, VAZIA, hoje, l);
    if (c.linhas.length > 0) return perguntar(c, hoje, l, t.entendi(descreve(c.linhas, l)));
    const pedido = resposta.preencher === "padrao" ? "" : semEnchimento(resto.replace(/\b\d+\b/g, " "), l);
    return pedido.length > 2 ? { conversa: VAZIA, resposta: { texto: t.fora(pedido), opcoes: t.oQueOpcoes } } : perguntar(VAZIA, hoje, l);
  }
  return { resposta, conversa };
}

