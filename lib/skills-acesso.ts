// Acesso à página de skills por código enviado ao e-mail (2026-12-31).
// Códigos, tentativas e limites ficam em skills_kv; quem entrou, em skills_cadastros.
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const MIN = 60, HORA = 3600, DIA = 86400;
export const VALIDADE_CODIGO = 10 * MIN;
export const VALIDADE_SESSAO = 90 * DIA;
const TENTATIVAS = 5;
export const COOKIE = "skills_acesso";

const env = (n: string) => process.env[n]?.trim() || "";
function segredo() {
  const s = env("SKILLS_SECRET");
  if (s.length < 32) throw new Error("Defina SKILLS_SECRET com pelo menos 32 caracteres");
  return s;
}
const hmac = (uso: string, v: string) => createHmac("sha256", segredo()).update(`${uso}:${v}`).digest("base64url");
const igual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// ---------- armazenamento: Postgres do site (migração 0027, tabelas skills_kv e
// skills_cadastros). Sem DATABASE_URL, só em desenvolvimento, fica na memória.
type Cadastro = { email: string; aceitaContato: boolean; em: string; origem: string };
type Guarda = {
  /** Soma 1 no contador; a janela de `seg` conta do primeiro pedido. Devolve o total. */
  somar(chave: string, seg: number): Promise<number>;
  gravar(chave: string, valor: string, seg: number): Promise<void>;
  ler(chave: string): Promise<string | null>;
  /** Apaga e diz se havia valor vivo: é o que faz cada código servir uma vez. */
  apagar(chave: string): Promise<boolean>;
  cadastrar(d: Cadastro): Promise<void>;
};

const mem = new Map<string, { v: string; fim: number }>();
const vivo = (k: string) => { const x = mem.get(k); if (x && x.fim < Date.now()) { mem.delete(k); return undefined; } return x; };
const naMemoria: Guarda = {
  async somar(k, seg) { const x = vivo(k); const v = Number(x?.v ?? 0) + 1; mem.set(k, { v: String(v), fim: x?.fim ?? Date.now() + seg * 1000 }); return v; },
  async gravar(k, v, seg) { mem.set(k, { v, fim: Date.now() + seg * 1000 }); },
  async ler(k) { return vivo(k)?.v ?? null; },
  async apagar(k) { const x = vivo(k); mem.delete(k); return !!x; },
  async cadastrar(d) { mem.set(`cadastro:${d.email}`, { v: JSON.stringify(d), fim: Infinity }); },
};

let pg: Guarda | undefined;
async function noBanco(): Promise<Guarda> {
  if (pg) return pg;
  const { db } = await import("@/lib/db");
  const { sql } = await import("drizzle-orm");
  const linhas = async (q: ReturnType<typeof sql>) => (await db.execute(q)).rows as Record<string, unknown>[];
  pg = {
    async somar(k, seg) {
      const [r] = await linhas(sql`
        INSERT INTO skills_kv (chave, valor, expira_em) VALUES (${k}, '1', now() + make_interval(secs => ${seg}))
        ON CONFLICT (chave) DO UPDATE SET
          valor = CASE WHEN skills_kv.expira_em < now() THEN '1' ELSE (skills_kv.valor::int + 1)::text END,
          expira_em = CASE WHEN skills_kv.expira_em < now() THEN EXCLUDED.expira_em ELSE skills_kv.expira_em END
        RETURNING valor`);
      return Number(r.valor);
    },
    async gravar(k, v, seg) {
      await db.execute(sql`
        INSERT INTO skills_kv (chave, valor, expira_em) VALUES (${k}, ${v}, now() + make_interval(secs => ${seg}))
        ON CONFLICT (chave) DO UPDATE SET valor = EXCLUDED.valor, expira_em = EXCLUDED.expira_em`);
    },
    async ler(k) {
      const [r] = await linhas(sql`SELECT valor FROM skills_kv WHERE chave = ${k} AND expira_em > now()`);
      return typeof r?.valor === "string" ? r.valor : null;
    },
    async apagar(k) {
      return (await linhas(sql`DELETE FROM skills_kv WHERE chave = ${k} RETURNING expira_em > now() AS vivo`)).some((r) => r.vivo === true);
    },
    async cadastrar(d) {
      await db.execute(sql`
        INSERT INTO skills_cadastros (email, aceita_contato, criado_em, ultimo_acesso_em, origem)
        VALUES (${d.email}, ${d.aceitaContato}, ${d.em}, ${d.em}, ${d.origem})
        ON CONFLICT (email) DO UPDATE SET
          aceita_contato = skills_cadastros.aceita_contato OR EXCLUDED.aceita_contato,
          ultimo_acesso_em = EXCLUDED.ultimo_acesso_em`);
    },
  };
  return pg;
}
async function guarda(): Promise<Guarda> {
  if (env("DATABASE_URL")) return noBanco();
  if (process.env.NODE_ENV === "production") throw new Error("Configure DATABASE_URL");
  return naMemoria;
}
async function passou(chave: string, limite: number, seg: number) {
  return (await (await guarda()).somar(chave, seg)) > limite;
}
/** Limpa contadores e códigos vencidos há mais de um dia. Barato: a tabela é pequena. */
async function limpar() {
  if (!env("DATABASE_URL")) return;
  const { db } = await import("@/lib/db");
  const { sql } = await import("drizzle-orm");
  await db.execute(sql`DELETE FROM skills_kv WHERE expira_em < now() - interval '1 day'`);
}

// ---------- e-mail (Resend)
async function envia(para: string, assunto: string, text: string, html?: string) {
  const r = await fetch(env("RESEND_API_URL") || "https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(10000),
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env("SKILLS_REMETENTE"), to: [para], subject: assunto, text, html }),
  });
  if (!r.ok) throw new Error(`Envio de e-mail respondeu ${r.status}: ${(await r.text()).slice(0, 300)}`);
}
const corpo = (c: string) => `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#131723;max-width:480px">
<p>Use este código para abrir a página de skills da IAgentics:</p>
<p style="font-size:34px;font-weight:bold;letter-spacing:6px;color:#5a17c2;margin:20px 0">${c}</p>
<p>Ele vale por 10 minutos. Se você não pediu o código, ignore este e-mail.</p></div>`;

// ---------- regras
export class Aviso extends Error { constructor(public status: number, m: string) { super(m); } }
export function lerEmail(v: unknown) {
  const e = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (e.length > 254 || !/^[^\s@<>"',;:]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e)) throw new Aviso(400, "Confira o e-mail digitado.");
  return e;
}

export async function pedirCodigo(email: string, contato: boolean, ip: string) {
  const id = hmac("email", email);
  const muitos = (await Promise.all([
    passou(`skills:lim:e:${id}`, 3, 15 * MIN), passou(`skills:lim:d:${id}`, 10, DIA), passou(`skills:lim:ip:${hmac("ip", ip)}`, 30, HORA),
  ])).some(Boolean);
  if (muitos) throw new Aviso(429, "Muitos pedidos em pouco tempo. Aguarde 15 minutos e tente de novo.");
  const codigo = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const g = await guarda();
  await g.gravar(`skills:cod:${id}`, JSON.stringify({ h: hmac("codigo", `${email}:${codigo}`), contato }), VALIDADE_CODIGO);
  await g.apagar(`skills:tent:${id}`);
  try { await envia(email, `${codigo} é o seu código de acesso às skills da IAgentics`, `Seu código de acesso às skills da IAgentics: ${codigo}\n\nEle vale por 10 minutos. Se você não pediu o código, ignore este e-mail.`, corpo(codigo)); }
  catch (e) { await g.apagar(`skills:cod:${id}`); console.error("[skills]", e); throw new Aviso(502, "Não conseguimos enviar o código agora. Tente de novo em alguns minutos."); }
  limpar().catch((e) => console.error("[skills] limpeza", e));
}

export async function conferirCodigo(email: string, codigo: unknown) {
  const id = hmac("email", email), chave = `skills:cod:${id}`;
  const errado = new Aviso(400, "Código incorreto ou vencido. Confira os números ou peça outro.");
  const c = typeof codigo === "string" ? codigo.replace(/\D/g, "") : "";
  if (c.length !== 6) throw errado;
  const g = await guarda();
  if (await passou(`skills:tent:${id}`, TENTATIVAS, VALIDADE_CODIGO)) { await g.apagar(chave); throw new Aviso(429, "Foram muitas tentativas. Peça um código novo."); }
  const v = await g.ler(chave);
  if (typeof v !== "string") throw errado;
  const { h, contato } = JSON.parse(v) as { h: string; contato: boolean };
  if (!igual(h, hmac("codigo", `${email}:${c}`))) throw errado;
  if (!(await g.apagar(chave))) throw errado; // cada código serve uma vez
  await guardaCadastro({ email, aceitaContato: contato, em: new Date().toISOString(), origem: "skills" });
  return criaSessao();
}

// O cadastro não pode impedir a entrada: falha aqui só vai para o log.
async function guardaCadastro(d: Cadastro) {
  const tarefas: Promise<unknown>[] = [guarda().then((g) => g.cadastrar(d))];
  if (env("SKILLS_WEBHOOK")) tarefas.push(fetch(env("SKILLS_WEBHOOK"), {
    method: "POST", signal: AbortSignal.timeout(5000), body: JSON.stringify(d),
    headers: { "Content-Type": "application/json", ...(env("SKILLS_WEBHOOK_TOKEN") && { Authorization: `Bearer ${env("SKILLS_WEBHOOK_TOKEN")}` }) },
  }).then((r) => { if (!r.ok) throw new Error(`Webhook respondeu ${r.status}`); }));
  if (env("SKILLS_AVISAR")) tarefas.push(envia(env("SKILLS_AVISAR"), "Novo acesso à página de skills", `${d.email}\nAceita contato: ${d.aceitaContato ? "sim" : "não"}\n${d.em}`));
  for (const r of await Promise.allSettled(tarefas)) if (r.status === "rejected") console.error("[skills] cadastro", r.reason);
}

function criaSessao() {
  const fim = String(Math.floor(Date.now() / 1000) + VALIDADE_SESSAO);
  return `${fim}.${hmac("sessao", fim)}`;
}
export function temAcesso(cookie?: string) {
  const [fim, sig] = (cookie || "").split(".");
  return !!fim && !!sig && igual(sig, hmac("sessao", fim)) && Number(fim) > Date.now() / 1000;
}
