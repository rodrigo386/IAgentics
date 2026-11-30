/**
 * Regras do Desafio Prova Real (/bolsas, docs/PLANO-BOLSAS.md). Puras: o
 * formulário e o servidor validam com o mesmo código, e os testes cobrem sem
 * banco.
 *
 * As datas são instantes com fuso de São Paulo escrito, para "5 de dezembro às
 * 23h59" significar o mesmo no container em UTC e no navegador.
 *
 * Refeita em 2026-11-18 (mapa da campanha): saíram o vídeo de entrada, as
 * cotas por nível e os campos de cargo, nível, área e tamanho do time.
 */
export const INSCRICOES_ABREM = new Date("2026-11-23T00:00:00-03:00");
export const INSCRICOES_FECHAM = new Date("2026-12-05T23:59:59-03:00");

export type Fase = "antes" | "abertas" | "encerradas";

export function faseDasInscricoes(agora: Date): Fase {
  if (agora < INSCRICOES_ABREM) return "antes";
  if (agora > INSCRICOES_FECHAM) return "encerradas";
  return "abertas";
}

/**
 * A hora do servidor. `BOLSAS_RELOGIO` existe para o e2e testar a janela
 * aberta fora das datas reais (playwright.config.ts); em produção não é
 * definida.
 */
export function agoraBolsas(): Date {
  const fixo = process.env.BOLSAS_RELOGIO;
  return fixo ? new Date(fixo) : new Date();
}

/**
 * O E-Proc da empresa de quem se inscreve (2026-11-30, pedido do Rodrigo:
 * "pedir apenas o email e perguntar qual E-Proc a empresa da pessoa usa").
 * A ordem é a do formulário; os nomes que a pessoa lê estão em
 * `bolsas.formulario.eproc.opcoes` (content.ts), e o teste confere as chaves.
 */
export const EPROCS = ["nimbi", "mercado_eletronico", "ariba", "coupa", "outro", "excel_email"] as const;
export type Eproc = (typeof EPROCS)[number];
export const EPROC_OUTRO_MAX = 80;

export type InscricaoValida = {
  email: string;
  eproc: Eproc;
  /** O nome escrito em "Outro"; null nas outras opções. */
  eprocOutro: string | null;
  contatoComercial: boolean;
};

export type Motivo = "email" | "eproc" | "eprocOutro" | "regulamento";

const texto = (v: unknown, max = 160) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");

/**
 * Instagram: aceita "@perfil", "perfil" ou o endereço do perfil, e guarda
 * sempre o endereço, que é o que a equipe abre. Devolve null se não der para
 * ler um perfil.
 */
export function normalizarInstagram(v: unknown): string | null {
  const s = texto(v, 200);
  if (!s) return null;
  /* Endereço com caminho depois do perfil (".../ana_b/reels") e "@" depois da
     barra também valem; link de post (/p/, /reel/...) não é perfil. */
  const url = s.match(/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/@?([A-Za-z0-9._]{1,30})(?:[/?#].*)?$/i);
  if (url && SEM_PERFIL_INSTAGRAM.includes(url[1].toLowerCase())) return null;
  const m = url ?? s.match(/^@?\s*([A-Za-z0-9._]{1,30})$/);
  return m ? `https://www.instagram.com/${m[1]}` : null;
}

const SEM_PERFIL_INSTAGRAM = ["p", "reel", "reels", "stories", "explore", "tv", "accounts"];

/**
 * LinkedIn: o endereço de um perfil (/in/...) ou de uma página, ou só o nome
 * de usuário ("ana-souza", "in/ana-souza"), que vira /in/ (2026-11-27: três
 * recusas do servidor num dia, com o campo pedindo endereço e o do Instagram
 * aceitando o nome sozinho).
 */
export function normalizarLinkedin(v: unknown): string | null {
  const s = texto(v, 300);
  if (!s) return null;
  const m =
    s.match(/^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/(in|company)\/([^/?#\s]{2,100})(?:[/?#].*)?$/i) ??
    s.match(/^\/?(?:(in|company)\/)?@?([\p{L}\p{N}_%-]{3,100})\/?$/iu);
  return m ? `https://www.linkedin.com/${(m[1] ?? "in").toLowerCase()}/${m[2]}` : null;
}

export function validarInscricao(corpo: unknown): { ok: true; dados: InscricaoValida } | { ok: false; motivo: Motivo } {
  const c = (corpo && typeof corpo === "object" ? corpo : {}) as Record<string, unknown>;

  /* Desde 2026-11-30 a inscrição pede só o e-mail e o E-Proc da empresa, e
     as bolsas vão para as 50 primeiras inscrições (pedidos do Rodrigo: "vamos
     reduzir a fricção" e "dar as bolsas a 50 primeiras inscricoes"). O e-mail
     é a inscrição (único no banco) e é por ele que sai o resultado; o aceite
     do regulamento (com os 18 anos) continua exigido, porque é ele que diz as
     regras da ordem de chegada. A ciência do
     uso dos dados virou texto junto do botão. */
  const email = texto(c.email, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, motivo: "email" };
  const eproc = EPROCS.find((e) => e === c.eproc);
  if (!eproc) return { ok: false, motivo: "eproc" };
  const eprocOutro = eproc === "outro" ? texto(c.eprocOutro, EPROC_OUTRO_MAX) : "";
  if (eproc === "outro" && !eprocOutro) return { ok: false, motivo: "eprocOutro" };
  if (c.regulamento !== true) return { ok: false, motivo: "regulamento" };

  return { ok: true, dados: { email, eproc, eprocOutro: eprocOutro || null, contatoComercial: c.contatoComercial === true } };
}

/** Token da inscrição: 32 bytes aleatórios em base64url. A coluna é única e
 *  obrigatória; desde 2026-11-18 nenhum link o usa (o vídeo saiu), mas ele
 *  fica como identificador que não é o e-mail. */
export function novoToken(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Buffer.from(b).toString("base64url");
}

/** Preço de fundador (R$ 29,90 por 12 meses; decisão do Rodrigo, 2026-11-03,
 *  confirmada para o Prova Real em 2026-11-18). O texto está em
 *  `PRECO_FUNDADOR` (content.ts); o teste confere os dois. */
export const VALOR_FUNDADOR_CENTAVOS = 2990;
export const MESES_FUNDADOR = 12;

/** Desconto do preço de fundador sobre o preço público, arredondado. */
export function descontoFundador(publicoCentavos: number): number {
  return Math.round((1 - VALOR_FUNDADOR_CENTAVOS / publicoCentavos) * 100);
}
