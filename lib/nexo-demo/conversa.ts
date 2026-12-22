import { CENTROS, URGENCIAS } from "./dados";
import { nexoDemo } from "./textos";
import { responder, type RespostaMia } from "./mia";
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

const t = nexoDemo.conversa;
const VAZIA: Conversa = { linhas: [], urgencia: "", necessarioAte: "", centro: "", pergunta: "item" };
const DIAS_SEMANA = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];

/** Data do dia a dia ("semana que vem", "até sexta", "em 10 dias", "15/01"); `resto` é o texto sem ela, para o número não virar quantidade. */
export function lerData(texto: string, hoje: Date): { iso: string | null; resto: string } {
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
  const antes = "(?:para |pra |at[eé] )?(?:o |a |as |dia )?";
  tentar(new RegExp(`${antes}\\b(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?\\b`, "i"), (m) => {
    const [dia, mes] = [Number(m[1]), Number(m[2])];
    const doAno = (ano: number) => {
      const d = new Date(ano, mes - 1, dia, 12);
      return d.getMonth() === mes - 1 && d.getDate() === dia ? isoEm(d, 0) : null;
    };
    if (m[3]) return doAno(Number(m[3]));
    const deste = doAno(hoje.getFullYear());
    /* Sem o ano, dia que já passou é do ano que vem. */
    return deste && deste < isoEm(hoje, 0) ? doAno(hoje.getFullYear() + 1) : deste;
  });
  tentar(/\b(?:em|daqui a) (\d{1,3}) dias?\b/i, (m) => isoEm(hoje, Number(m[1])));
  tentar(/\b(?:em|daqui a) (\d{1,2}) semanas?\b/i, (m) => isoEm(hoje, Number(m[1]) * 7));
  tentar(new RegExp(`${antes}\\b(?:semana que vem|pr[oó]xima semana)`, "i"), () => isoEm(hoje, 7));
  tentar(new RegExp(`${antes}\\b(?:m[eê]s que vem|pr[oó]ximo m[eê]s)`, "i"), () => isoEm(hoje, 30));
  tentar(new RegExp(`${antes}\\b(?:fim|final) do m[eê]s`, "i"), () => {
    const fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0, 12);
    return isoEm(fim, 0);
  });
  tentar(new RegExp(`${antes}\\bamanh[aã]`, "i"), () => isoEm(hoje, 1));
  tentar(new RegExp(`${antes}\\b(segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)(?:-feira)?(?![a-zà-ú])`, "i"), (m) => {
    const alvo = DIAS_SEMANA.indexOf(semAcento(m[1]));
    return isoEm(hoje, (alvo - hoje.getDay() + 7) % 7 || 7);
  });
  return { iso, resto };
}

export function lerUrgencia(texto: string): string | null {
  const palavras = semAcento(texto).split(" ");
  const direta = URGENCIAS.find((u) => palavras.includes(semAcento(u)));
  return direta ?? (palavras.some((p) => p.startsWith("urgent")) ? "Alta" : null);
}

export function lerCentro(texto: string): string | null {
  const n = ` ${semAcento(texto)} `;
  return CENTROS.find((c) => c.split(" · ").some((parte) => n.includes(` ${semAcento(parte)} `))) ?? null;
}

/** "10 notebooks e 5 monitores" → duas linhas do catálogo. */
export function lerItens(texto: string): LinhaForm[] {
  const linhas: LinhaForm[] = [];
  for (const parte of texto.split(/,|;|\+|\be\b|\bmais\b/i)) {
    const c = classificar(parte.replace(/\d+/g, " "));
    if (!("item" in c)) continue;
    const nome = itemDoCatalogo(c.item)!.nome;
    const qtd = Math.min(QTD_MAX, Math.max(1, Number(parte.match(/\d{1,4}/)?.[0] ?? 1)));
    const igual = linhas.find((l) => l.texto === nome);
    if (igual) igual.qtd = Math.min(QTD_MAX, igual.qtd + qtd);
    else if (linhas.length < LINHAS_MAX) linhas.push({ texto: nome, qtd });
  }
  return linhas;
}

const formulario = (c: Conversa): Formulario => ({ linhas: c.linhas, urgencia: c.urgencia, necessarioAte: c.necessarioAte, centro: c.centro, justificativa: "" });
const descreve = (ls: LinhaForm[]) => ls.map((l) => `${l.qtd} × ${l.texto}`).join(" e ");

/** Guarda na conversa tudo o que o texto disser: itens, data, urgência e centro de custo, juntos ou não. */
function ler(texto: string, c: Conversa, hoje: Date): Conversa {
  const { iso, resto } = lerData(texto, hoje);
  /* Item só se lê quando é o assunto: "TI" e "Facilities" são centro de custo, não pedido novo. */
  const itens = c.linhas.length === 0 || c.pergunta === "confirmar" ? lerItens(resto) : [];
  return { ...c, linhas: itens.length > 0 ? itens : c.linhas, urgencia: lerUrgencia(resto) ?? c.urgencia, necessarioAte: iso ?? c.necessarioAte, centro: lerCentro(resto) ?? c.centro };
}

function perguntar(c: Conversa, hoje: Date, abertura = ""): Turno {
  const com = (texto: string) => (abertura ? `${abertura} ${texto}` : texto);
  if (c.linhas.length === 0) return { conversa: { ...c, pergunta: "item" }, resposta: { texto: com(t.oQue), opcoes: t.oQueOpcoes } };
  if (c.necessarioAte && c.necessarioAte < isoEm(hoje, 0)) return { conversa: { ...c, necessarioAte: "", pergunta: "data" }, resposta: { texto: com(t.dataPassada), opcoes: t.dataOpcoes } };
  if (!c.urgencia) return { conversa: { ...c, pergunta: "urgencia" }, resposta: { texto: com(t.urgencia), opcoes: URGENCIAS } };
  if (!c.necessarioAte) return { conversa: { ...c, pergunta: "data" }, resposta: { texto: com(t.data), opcoes: t.dataOpcoes } };
  if (!c.centro) return { conversa: { ...c, pergunta: "centro" }, resposta: { texto: com(t.centro), opcoes: CENTROS } };
  return { conversa: { ...c, pergunta: "confirmar" }, resposta: { texto: com(t.resumo), opcoes: [t.podeAbrir, t.ajustar, t.cancelar], requisicao: formulario(c) } };
}

function continuar(texto: string, c: Conversa, hoje: Date): Turno {
  const n = semAcento(texto);
  if (/^(cancelar|cancela|deixa pra la|desistir|parar)\b/.test(n)) return { conversa: null, resposta: { texto: t.cancelada } };
  if (/\bformulario\b/.test(n)) return { conversa: null, resposta: { texto: t.noFormulario, ir: "abrir" }, formulario: formulario(c) };
  const nova = ler(texto, c, hoje);
  const mudou = JSON.stringify(nova) !== JSON.stringify(c);
  if (c.pergunta === "confirmar") {
    if (mudou) return perguntar(nova, hoje, t.mudei);
    if (/^(pode|sim|ok|isso|abre|abrir|confirmo|confirmar|certo|perfeito)\b/.test(n)) return { conversa: null, resposta: { texto: t.abrindo }, abrir: formulario(c) };
    return perguntar(c, hoje);
  }
  if (!mudou) {
    if (c.pergunta === "item") return { conversa: c, resposta: { texto: t.fora(texto.trim()), opcoes: t.oQueOpcoes } };
    return { conversa: c, resposta: { texto: c.pergunta === "data" ? t.dataInvalida : t.repita, opcoes: perguntar(c, hoje).resposta.opcoes } };
  }
  return perguntar(nova, hoje, c.pergunta === "item" ? t.entendi(descreve(nova.linhas)) : "");
}

/**
 * Um turno da conversa com a MIA. Comando com "/" sempre vai às respostas de
 * mia.ts (e não perde a requisição em montagem); pedido de compra escrito com
 * palavras comuns vira conversa.
 */
export function turno(texto: string, e: Estado, conversa: Conversa | null, hoje: Date): Turno {
  const comando = texto.trim().startsWith("/");
  if (conversa && !comando && !e.rc) return continuar(texto, conversa, hoje);
  const { resto } = lerData(texto, hoje);
  const resposta = responder(texto, e);
  if (comando || e.rc) return { resposta, conversa: e.rc ? null : conversa };
  const itens = lerItens(resto);
  /* "Qual a última compra de notebook?" cita um item, mas pergunta outra coisa: só vira pedido o que mia.ts já lê como compra, ou item com quantidade. */
  if (resposta.preencher || (itens.length > 0 && resposta.bloco === "ajuda" && /\d/.test(resto))) {
    const c = ler(texto, VAZIA, hoje);
    if (c.linhas.length > 0) return perguntar(c, hoje, t.entendi(descreve(c.linhas)));
    const pedido = resposta.preencher === "padrao" ? "" : semAcento(resto).replace(/\b(quero|preciso|comprar|solicitar|uma?|de|para|abrir|\d+)\b/g, " ").replace(/\s+/g, " ").trim();
    return pedido.length > 2 ? { conversa: VAZIA, resposta: { texto: t.fora(pedido), opcoes: t.oQueOpcoes } } : perguntar(VAZIA, hoje);
  }
  return { resposta, conversa };
}

