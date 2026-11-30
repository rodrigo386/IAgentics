import { NextResponse } from "next/server";
import { agoraBolsas, faseDasInscricoes, validarInscricao } from "@/lib/bolsas/regras";
import { inscrever } from "@/lib/bolsas/inscricoes";
import { emailInscricaoBolsa, enviarEmail, RESPONDER_BOLSAS } from "@/lib/email";
import { enderecoDe, permitir } from "@/lib/assinatura/limite";

/**
 * Inscrição no Desafio Prova Real (/bolsas; refeita em 2026-11-18; desde
 * 2026-11-30, só o e-mail e o E-Proc, e as bolsas pela ordem de chegada).
 *
 * - Fora da janela (23/11 a 05/12, horário de SP), recusa com 409: a página
 *   esconde o formulário, mas a rota é pública e confere de novo.
 * - Campo isca (`site`): preenchido, é robô. Responde ok e não grava.
 * - Limite por endereço (`BOLSAS_LIMITE`, padrão 10 por hora; o e2e sobe com
 *   1000): cada inscrição nova dispara um e-mail.
 * - A gravação é o essencial; o e-mail de confirmação não derruba a inscrição
 *   (como era na lista de espera). Inscrição repetida responde igual e não
 *   reenvia o e-mail.
 * - Log sem dado pessoal.
 */
export async function POST(request: Request) {
  if (faseDasInscricoes(agoraBolsas()) !== "abertas") {
    return NextResponse.json({ error: "fechadas" }, { status: 409 });
  }
  if (!permitir(`bolsas:${enderecoDe(request)}`, Number(process.env.BOLSAS_LIMITE ?? 10), 60 * 60_000)) {
    return NextResponse.json({ error: "limite" }, { status: 429 });
  }

  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof (corpo as { site?: unknown })?.site === "string" && (corpo as { site: string }).site.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const v = validarInscricao(corpo);
  if (!v.ok) return NextResponse.json({ error: v.motivo }, { status: 422 });

  let resultado: Awaited<ReturnType<typeof inscrever>>;
  try {
    resultado = await inscrever(v.dados);
  } catch (erro) {
    console.error("[bolsas] falha ao gravar", erro instanceof Error ? erro.message.slice(0, 80) : "erro");
    return NextResponse.json({ error: "falha" }, { status: 502 });
  }

  /* Inscrição nova diz se ficou entre as 50 primeiras; repetida responde só
     ok, sem dizer nada da vaga nem reenviar o e-mail. */
  if (!resultado.novo) return NextResponse.json({ ok: true });
  const e = emailInscricaoBolsa(resultado.dentro);
  const enviado = await enviarEmail({ para: v.dados.email, responderPara: RESPONDER_BOLSAS, ...e });
  if (!enviado.ok) console.error("[bolsas] confirmação não enviada");
  return NextResponse.json({ ok: true, vaga: resultado.dentro ? "dentro" : "fora" });
}
