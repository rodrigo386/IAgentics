import { NextResponse } from "next/server";
import { gravarAviso } from "@/lib/reforma-leads";
import { enderecoDe, permitir } from "@/lib/assinatura/limite";

/**
 * "Avise-me quando a regra mudar" (2026-12-23). Só grava o e-mail; não manda
 * nada (mandar daria a qualquer um um jeito de disparar e-mail a terceiros).
 * A resposta é a mesma para e-mail novo ou repetido. Log sem dado pessoal.
 */
export async function POST(request: Request) {
  if (!permitir(`reforma-aviso:${enderecoDe(request)}`, Number(process.env.REFORMA_LIMITE ?? 10), 60 * 60_000)) {
    return NextResponse.json({ error: "limite" }, { status: 429 });
  }
  const corpo = (await request.json().catch(() => null)) as { email?: unknown; origem?: unknown; site?: unknown } | null;
  if (!corpo) return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  if (typeof corpo.site === "string" && corpo.site.trim() !== "") return NextResponse.json({ ok: true });
  const email = typeof corpo.email === "string" ? corpo.email.trim().toLowerCase().slice(0, 200) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: "email" }, { status: 422 });
  try {
    await gravarAviso(email, corpo.origem === "calculadora" ? "calculadora" : "pagina");
  } catch (erro) {
    console.error("[reforma-aviso] falha ao gravar", erro instanceof Error ? erro.message : erro);
    return NextResponse.json({ error: "falha" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
