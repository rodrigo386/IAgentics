import { NextResponse } from "next/server";
import { rfqDemo } from "@/lib/buscador/demo";
import { escreverRfq } from "@/lib/buscador/server/ia";
import { modoDemo } from "@/lib/buscador/server/busca";
import { validarToken } from "@/lib/buscador/server/seguranca";
import { validarRfq } from "@/lib/buscador/validacao";
import { enderecoDe, permitir } from "@/lib/assinatura/limite";

export const runtime = "nodejs";
export const maxDuration = 30;

/** RFQ pela MIA (2026-12-03): benefício do cadastro, cinco por minuto por endereço. */
export async function POST(request: Request) {
  const v = validarRfq(await request.json().catch(() => null));
  if (!v.ok) return NextResponse.json({ erro: v.erro }, { status: 400 });
  if (modoDemo()) return NextResponse.json(rfqDemo(v.valor));

  let ok = false;
  try {
    ok = !!validarToken(v.valor.leadToken, false);
  } catch {
    ok = false;
  }
  if (!ok) return NextResponse.json({ erro: "Cadastre-se para a MIA escrever sua RFQ." }, { status: 401 });
  if (!permitir(`buscador-rfq:${enderecoDe(request)}`, 5, 60_000)) {
    return NextResponse.json({ erro: "Aguarde um minuto para gerar outra RFQ." }, { status: 429 });
  }
  try {
    return NextResponse.json(await escreverRfq(v.valor));
  } catch (erro) {
    console.error("[buscador] erro na RFQ", erro instanceof Error ? erro.message.slice(0, 80) : "erro");
    return NextResponse.json({ erro: "A MIA não conseguiu escrever a RFQ agora. Tente de novo." }, { status: 500 });
  }
}
