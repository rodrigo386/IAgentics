// Acesso à página de skills por código enviado ao e-mail. Sem dependências além do Node.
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

// ---------- armazenamento: Redis por REST (Upstash e compatíveis). Memória só em desenvolvimento.
type Cmd = (string | number)[];
const mem = new Map<string, { v: string; fim: number }>();
function naMemoria([op, k, ...r]: Cmd): unknown {
  const key = String(k), n = Date.now();
  let x = mem.get(key);
  if (x && x.fim < n) { mem.delete(key); x = undefined; }
  if (op === "GET") return x?.v ?? null;
  if (op === "DEL") return mem.delete(key) ? 1 : 0;
  if (op === "SET") { mem.set(key, { v: String(r[0]), fim: n + Number(r[2]) * 1000 }); return "OK"; }
  if (op === "INCR") { const v = Number(x?.v ?? 0) + 1; mem.set(key, { v: String(v), fim: x?.fim ?? Infinity }); return v; }
  if (op === "EXPIRE") { if (x && x.fim === Infinity) x.fim = n + Number(r[0]) * 1000; return 1; }
  if (op === "HSET") { mem.set(`${key}:${r[0]}`, { v: String(r[1]), fim: Infinity }); return 1; }
  throw new Error(`Comando ${op}`);
}
async function redis(...cmds: Cmd[]): Promise<unknown[]> {
  const url = env("UPSTASH_REDIS_REST_URL"), token = env("UPSTASH_REDIS_REST_TOKEN");
  if (!url || !token) {
    if (process.env.NODE_ENV === "production") throw new Error("Configure UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN");
    return cmds.map(naMemoria);
  }
  const r = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error(`Redis respondeu ${r.status}`);
  return ((await r.json()) as { result?: unknown; error?: string }[]).map((x) => {
    if (x.error) throw new Error(`Redis: ${x.error}`);
    return x.result;
  });
}
async function passou(chave: string, limite: number, seg: number) {
  const [n] = await redis(["INCR", chave], ["EXPIRE", chave, seg, "NX"]);
  return Number(n) > limite;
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
  await redis(
    ["SET", `skills:cod:${id}`, JSON.stringify({ h: hmac("codigo", `${email}:${codigo}`), contato }), "EX", VALIDADE_CODIGO],
    ["DEL", `skills:tent:${id}`],
  );
  try { await envia(email, `${codigo} é o seu código de acesso às skills da IAgentics`, `Seu código de acesso às skills da IAgentics: ${codigo}\n\nEle vale por 10 minutos. Se você não pediu o código, ignore este e-mail.`, corpo(codigo)); }
  catch (e) { await redis(["DEL", `skills:cod:${id}`]); console.error("[skills]", e); throw new Aviso(502, "Não conseguimos enviar o código agora. Tente de novo em alguns minutos."); }
}

export async function conferirCodigo(email: string, codigo: unknown) {
  const id = hmac("email", email), chave = `skills:cod:${id}`;
  const errado = new Aviso(400, "Código incorreto ou vencido. Confira os números ou peça outro.");
  const c = typeof codigo === "string" ? codigo.replace(/\D/g, "") : "";
  if (c.length !== 6) throw errado;
  if (await passou(`skills:tent:${id}`, TENTATIVAS, VALIDADE_CODIGO)) { await redis(["DEL", chave]); throw new Aviso(429, "Foram muitas tentativas. Peça um código novo."); }
  const [v] = await redis(["GET", chave]);
  if (typeof v !== "string") throw errado;
  const { h, contato } = JSON.parse(v) as { h: string; contato: boolean };
  if (!igual(h, hmac("codigo", `${email}:${c}`))) throw errado;
  const [apagou] = await redis(["DEL", chave]);
  if (Number(apagou) !== 1) throw errado; // cada código serve uma vez
  await guardaCadastro({ email, aceitaContato: contato, em: new Date().toISOString(), origem: "skills" });
  return criaSessao();
}

// O cadastro não pode impedir a entrada: falha aqui só vai para o log.
async function guardaCadastro(d: { email: string; aceitaContato: boolean; em: string; origem: string }) {
  const tarefas: Promise<unknown>[] = [redis(["HSET", "skills:cadastros", d.email, JSON.stringify(d)])];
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
