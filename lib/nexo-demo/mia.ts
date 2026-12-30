import { ALCADAS, COMPRAS_AGENTE, FORNECEDORES, SALA, SEMENTES, SPEND } from "./dados";
import type { Lingua } from "@/lib/i18n";
import { dadoEm, milhoes, reais, textosDemo } from "./lingua";
import { codigoRc, classificar, economiaCentavos, faseDe, itemDoCatalogo, semAcento, type Estado, type LinhaForm, type Tela } from "./regras";

/**
 * A MIA do Nexo Demo (2026-11-27): responde POR REGRAS, no navegador, sobre
 * os dados fictícios da demonstração. Não há modelo de IA por trás e nada do
 * que a pessoa digita sai da máquina dela (decisão para a prévia: previsível
 * e sem custo por uso). Reconhece os comandos com "/" e as mesmas intenções
 * escritas com palavras comuns.
 */
export type Bloco = "ajuda" | "grafico" | "rcs" | "cotacoes" | "atrasadas" | "fornecedores" | "alcada";
export type RespostaMia = { texto: string; bloco?: Bloco; ir?: Tela; preencher?: LinhaForm[] | "padrao"; /** Pedido que o Agente de Relatórios já gera ao abrir. */ relatorio?: string };

/** Como a MIA lê cada idioma: as palavras de cada tela e de cada intenção, sem acento. A ordem das telas é a de procura. */
type Intencao = "ajuda" | "ir" | "abrir" | "status" | "rcs" | "atrasadas" | "cotacoes" | "agente" | "relatorio" | "saving" | "spend" | "fornecedores" | "alcada";
type Leitura = { telas: [string[], Tela][]; intencoes: Record<Intencao, string[]>; oi: RegExp; /** O que sobra do pedido depois de tirar isto é o item. */ enchimento: RegExp; /** Comando do idioma → o nome usado aqui. */ comandos: Record<string, Intencao> };
const LEITURA: Record<Lingua, Leitura> = {
  pt: {
    telas: [
      [["cotac", "rfq", "negociac"], "cotacoes"],
      [["minhas aprov", "aprovac", "aprovar"], "aprovacoes"],
      [["minhas req", "minhas rc"], "minhas"],
      [["abrir rc", "nova req", "abrir"], "abrir"],
      [["requisic", "rcs"], "requisicoes"],
      [["agente autonomo", "autonomo", "recorrente"], "agente"],
      [["relatorio", "slides", "apresentac"], "relatorios"],
      [["spend", "gasto"], "spend"],
      [["sala", "dashboard", "visao geral", "comando"], "sala"],
      [["fornecedor", "base"], "fornecedores"],
      [["alcada"], "alcada"],
      [["inicio", "mia"], "mia"],
    ],
    intencoes: {
      ajuda: ["ajuda", "o que voce faz", "o que voce sabe", "comandos"],
      ir: ["leve", "ir para", "me leva", "abrir a tela", "abra a tela", "mostre a tela"],
      abrir: ["abrir uma req", "abrir req", "nova req", "quero abrir", "preciso de", "preciso comprar", "quero comprar", "comprar ", "solicitar "],
      status: ["status", "andamento", "onde esta", "como esta"],
      rcs: ["minhas rc", "rcs", "requisic"],
      atrasadas: ["atras", "parada", "demorando", "mais antiga"],
      cotacoes: ["cotac", "rfq"],
      agente: ["agente", "autonomo", "recorrente"],
      relatorio: ["relatorio", "slides", "apresentac"],
      saving: ["saving", "economia", "economiz"],
      spend: ["grafico", "gasto", "spend", "categoria"],
      fornecedores: ["fornecedor"],
      alcada: ["alcada", "quem aprova"],
    },
    oi: /^(oi|ola|bom dia|boa tarde|boa noite|e ai)\b/,
    enchimento: /\b(quero|preciso|comprar|solicitar|uma|um|de|requisicao|compra|rc|para|abrir)\b/g,
    comandos: {},
  },
  en: {
    telas: [
      [["limit"], "alcada"],
      [["quotation", "quote", "rfq", "negotiat"], "cotacoes"],
      [["approval", "approve"], "aprovacoes"],
      [["my req", "my pr"], "minhas"],
      [["open a", "new req", "open req"], "abrir"],
      [["requisition", "prs"], "requisicoes"],
      [["report", "slides", "presentation"], "relatorios"],
      [["agent", "autonomous", "recurring"], "agente"],
      [["spend"], "spend"],
      [["command", "dashboard", "overview"], "sala"],
      [["supplier", "vendor"], "fornecedores"],
      [["home", "mia"], "mia"],
    ],
    intencoes: {
      ajuda: ["help", "what can you do", "what do you know", "commands"],
      ir: ["take me", "go to ", "open the screen", "show me the screen", "show the screen"],
      abrir: ["open a req", "open a purchase req", "open req", "new req", "want to open", "i need ", "need to buy", "need to order", "want to buy", "want to order", "buy "],
      status: ["status", "where is my", "how is my"],
      rcs: ["my prs", "my req", "requisition"],
      atrasadas: ["overdue", "delayed", "stalled", "running late", "oldest"],
      cotacoes: ["quotation", "quote", "rfq"],
      agente: ["agent", "autonomous", "recurring"],
      relatorio: ["report", "slides", "presentation"],
      saving: ["saving", "saved"],
      spend: ["chart", "graph", "spend", "categor"],
      fornecedores: ["supplier", "vendor"],
      alcada: ["limit", "who approves"],
    },
    oi: /^(hi|hello|hey|good morning|good afternoon|good evening)\b/,
    enchimento: /\b(i|we|want|need|would|like|to|buy|order|request|please|a|an|some|of|open|new|purchase|requisition|pr|for|the)\b/g,
    comandos: { help: "ajuda", go: "ir", open: "abrir", requisitions: "rcs", overdue: "atrasadas", quotations: "cotacoes", agent: "agente", report: "relatorio", savings: "saving", suppliers: "fornecedores", limits: "alcada" },
  },
};

/** O que sobra de um pedido de compra sem as palavras de pedir. */
export const semEnchimento = (texto: string, l: Lingua) => semAcento(texto).replace(LEITURA[l].enchimento, " ").replace(/\s+/g, " ").trim();

function abrir(texto: string, e: Estado, l: Lingua): RespostaMia {
  const { r } = textosDemo(l).mia;
  if (e.rc) return { texto: r.jaAberta(dadoEm(l, codigoRc())) };
  const pedido = semEnchimento(texto, l);
  const qtd = Number(pedido.match(/\b\d{1,4}\b/)?.[0] ?? 1) || 1;
  const descricao = pedido.replace(/\b\d{1,4}\b/, "").trim();
  if (descricao.length < 3) return { texto: r.abrirPadrao, ir: "abrir", preencher: "padrao" };
  const c = classificar(descricao, l);
  if ("motivo" in c) return { texto: r.abrirFora(descricao), ir: "abrir", preencher: [{ texto: "", qtd }] };
  const nome = dadoEm(l, itemDoCatalogo(c.item)!.nome);
  return { texto: r.abrirCom(qtd, nome), ir: "abrir", preencher: [{ texto: nome, qtd }] };
}

function status(e: Estado, l: Lingua): RespostaMia {
  const t = textosDemo(l);
  if (!e.rc) return { texto: t.mia.r.statusSem };
  const g = t.guia.fases[faseDe(e)];
  return { texto: t.mia.r.status(dadoEm(l, codigoRc()), g.papel, g.texto), bloco: "rcs" };
}

function saving(e: Estado, l: Lingua): RespostaMia {
  const { r } = textosDemo(l).mia;
  const seu = economiaCentavos(e);
  return { texto: r.saving(milhoes(SALA.savingAnoCentavos, l)) + (e.selecaoEnviada && seu > 0 ? r.savingSeu(reais(seu, l)) : "") };
}

function irPara(n: string, l: Lingua): RespostaMia | null {
  const t = textosDemo(l).mia;
  const tela = LEITURA[l].telas.find(([chaves]) => chaves.some((k) => n.includes(k)))?.[1];
  return tela ? { texto: t.r.ir(t.telas[tela]), ir: tela } : null;
}

export function responder(entrada: string, e: Estado, l: Lingua = "pt"): RespostaMia {
  const { r } = textosDemo(l).mia;
  const ler = LEITURA[l];
  const n = semAcento(entrada);
  if (n === "") return { texto: r.ajuda, bloco: "ajuda" };
  const escrito = entrada.trim().startsWith("/") ? n.split(" ")[0] : null;
  const comando = escrito === null ? null : (ler.comandos[escrito] ?? escrito);
  const resto = escrito ? n.slice(escrito.length).trim() : n;
  const pede = (i: Intencao) => comando === i || (comando === null && ler.intencoes[i].some((k) => n.includes(k)));

  if (pede("ajuda")) return { texto: r.ajuda, bloco: "ajuda" };
  if (pede("ir")) return irPara(resto, l) ?? { texto: r.naoEntendi, bloco: "ajuda" };
  if (pede("abrir")) return abrir(resto, e, l);
  if (pede("status")) return status(e, l);
  if (pede("rcs")) return e.rc ? { texto: r.rcs, bloco: "rcs" } : { texto: r.rcsVazio };
  if (pede("atrasadas")) return { texto: r.atrasadas(SEMENTES.filter((s) => s.ate !== "oc" && s.diasAberto > 10).length), bloco: "atrasadas" };
  if (pede("cotacoes")) {
    const criticas = SEMENTES.filter((s) => s.urgencia === "Crítica" && s.ate !== "oc").length;
    const abertas = SEMENTES.filter((s) => s.ate !== "oc").length + (e.rcAprovada && !e.ocGerada ? 1 : 0);
    return { texto: r.cotacoes(SEMENTES.length + (e.rcAprovada ? 1 : 0), abertas, criticas), bloco: "cotacoes" };
  }
  if (pede("agente")) return { texto: r.agente(COMPRAS_AGENTE.filter((c) => !e.agente[c.id] && (c.situacao === "aguardando" || c.situacao === "devolvida")).length), ir: "agente" };
  /* O texto como veio: em inglês, "IT" maiúsculo é a categoria. */
  if (pede("relatorio")) return { texto: r.relatorio, ir: "relatorios", relatorio: comando ? entrada.trim().replace(/^\/\s*\S+\s*/, "") : entrada };
  if (pede("saving")) return saving(e, l);
  if (pede("spend")) return { texto: r.grafico, bloco: "grafico" };
  if (pede("fornecedores")) return { texto: r.fornecedores(FORNECEDORES.length, SPEND.fornecedoresAtivos), bloco: "fornecedores" };
  if (pede("alcada")) return { texto: r.alcada, bloco: "alcada" };
  if (!comando && ler.oi.test(n)) return { texto: r.saudacao };
  /* Um item do catálogo escrito solto ("20 cadeiras") é um pedido de compra. */
  if (!comando && "item" in classificar(n.replace(/\b\d{1,4}\b/, "").trim(), l)) return abrir(n, e, l);
  return { texto: r.naoEntendi, bloco: "ajuda" };
}

export const ALCADAS_DA_MIA = ALCADAS;
