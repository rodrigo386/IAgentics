import { NextResponse } from "next/server";
import { modoDemo } from "@/lib/buscador/server/busca";
import { emitirToken } from "@/lib/buscador/server/seguranca";
import { gravarLeadBuscador } from "@/lib/buscador/leads";
import { validarLead } from "@/lib/buscador/validacao";
import { emailAvisoBuscador, enviarEmail } from "@/lib/email";
import { enderecoDe, permitir } from "@/lib/assinatura/limite";
import { AVISO_PADRAO } from "@/lib/nexo-demo/rota";

export const runtime = "nodejs";

/**
 * Cadastro do buscador (2026-12-03): grava no banco do site ANTES de avisar o
 * comercial por e-mail (o contato é o que a ferramenta existe para captar) e,
 * se `BUSCADOR_WEBHOOK_URL` existir, repassa o lead a um CRM. Falha de e-mail
 * ou de webhook nunca barra a pessoa. Log sem dado pessoal.
 */
export async function POST(request: Request) {
  if (!permitir(`buscador-lead:${enderecoDe(request)}`, 5, 60_000)) {
    return NextResponse.json({ erro: "Muitas tentativas. Aguarde um minuto." }, { status: 429 });
  }
  const v = validarLead(await request.json().catch(() => null));
  if (!v.ok) return NextResponse.json({ erro: v.erro }, { status: 400 });
  const l = v.valor;
  const demo = modoDemo();

  let token: string;
  try {
    token = emitirToken(l.email, demo);
    await gravarLeadBuscador(l, demo);
  } catch (erro) {
    console.error("[buscador] erro ao registrar o cadastro", erro instanceof Error ? erro.message.slice(0, 80) : "erro");
    return NextResponse.json({ erro: "Não conseguimos registrar agora. Tente de novo." }, { status: 500 });
  }

  if (process.env.RESEND_API_KEY) {
    const e = emailAvisoBuscador({ ...l, produto: l.contexto?.produto, uf: l.contexto?.uf, demo });
    enviarEmail({ para: process.env.BUSCADOR_PARA || AVISO_PADRAO, responderPara: l.email, assunto: e.assunto, texto: e.texto, html: e.html }).catch(() => {});
  }
  const webhook = process.env.BUSCADOR_WEBHOOK_URL;
  if (webhook && !demo) {
    fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ origem: "buscador-fornecedores", ...l, criadoEm: new Date().toISOString() }),
      signal: AbortSignal.timeout(5000),
    }).catch(() => console.error("[buscador] webhook de lead falhou"));
  }
  return NextResponse.json({ token });
}
