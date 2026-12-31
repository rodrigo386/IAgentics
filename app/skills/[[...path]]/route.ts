import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { Aviso, COOKIE, VALIDADE_SESSAO, conferirCodigo, lerEmail, pedirCodigo, temAcesso } from "../../../lib/skills-acesso";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RAIZ = path.join(process.cwd(), "conteudo-skills");
const TIPOS: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".zip": "application/zip",
};
// O que a tela de entrada e o card de compartilhamento precisam mostrar sem código
const ABERTOS = new Set(["fonts/manrope.woff2", "img/logo-ink.png", "img/simbolo.png", "img/compartilhar.jpg", "img/estante.jpg"]);
type Ctx = { params: Promise<{ path?: string[] }> };

async function arquivo(nome: string, cache: string, status = 200) {
  const alvo = path.resolve(RAIZ, nome), tipo = TIPOS[path.extname(alvo)];
  if (!alvo.startsWith(RAIZ + path.sep) || !tipo || nome === "LEIA-ME.txt") return new Response("Não encontrado", { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(alvo)), { status, headers: { "Content-Type": tipo, "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });
  } catch { return new Response("Não encontrado", { status: 404 }); }
}

export async function GET(req: NextRequest, { params }: Ctx) {
  const nome = ((await params).path ?? []).join("/");
  if (!nome) return new Response(null, { status: 307, headers: { Location: "/skills/index.html" + req.nextUrl.search, "Cache-Control": "no-store" } });
  if (ABERTOS.has(nome)) return arquivo(nome, "public, max-age=86400");
  if (!temAcesso(req.cookies.get(COOKIE)?.value)) {
    if (nome === "index.html") return arquivo("entrar.html", "private, no-store");
    return new Response("Entre com o seu e-mail em /skills para acessar este arquivo.", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" } });
  }
  return arquivo(nome, nome.endsWith(".html") ? "private, no-store" : "private, max-age=3600");
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const json = (status: number, d: object, h: HeadersInit = {}) => Response.json(d, { status, headers: { "Cache-Control": "no-store", ...h } });
  const acao = ((await params).path ?? []).join("/");
  if (acao !== "api/codigo" && acao !== "api/entrar") return json(404, { erro: "Não encontrado" });
  if (!req.headers.get("content-type")?.startsWith("application/json")) return json(415, { erro: "Envie JSON" });
  try {
    const d = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const email = lerEmail(d?.email);
    if (acao === "api/codigo") {
      const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "?";
      await pedirCodigo(email, d?.contato === true, ip);
      return json(200, { ok: true });
    }
    const sessao = await conferirCodigo(email, d?.codigo);
    const seguro = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return json(200, { ok: true }, { "Set-Cookie": `${COOKIE}=${sessao}; Path=/skills; Max-Age=${VALIDADE_SESSAO}; HttpOnly; SameSite=Lax${seguro}` });
  } catch (e) {
    if (e instanceof Aviso) return json(e.status, { erro: e.message });
    console.error("[skills]", e);
    return json(500, { erro: "Algo falhou do nosso lado. Tente de novo em alguns minutos." });
  }
}
