import { NextResponse } from "next/server";
import { executarBusca, modoDemo } from "@/lib/buscador/server/busca";
import { validarToken } from "@/lib/buscador/server/seguranca";
import { validarBusca } from "@/lib/buscador/validacao";
import { enderecoDe, permitir } from "@/lib/assinatura/limite";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Busca de fornecedores (2026-12-03). Dez por minuto por endereço: cada busca nova custa uma chamada à MIA. */
export async function POST(request: Request) {
  if (!permitir(`buscador:${enderecoDe(request)}`, Number(process.env.BUSCADOR_LIMITE ?? 10), 60_000)) {
    return NextResponse.json({ erro: "Muitas buscas em sequência. Aguarde um minuto." }, { status: 429 });
  }
  const v = validarBusca(await request.json().catch(() => null));
  if (!v.ok) return NextResponse.json({ erro: v.erro }, { status: 400 });

  let cadastrado = false;
  try {
    cadastrado = !!validarToken(v.valor.leadToken, modoDemo());
  } catch {
    cadastrado = false;
  }

  try {
    return NextResponse.json(await executarBusca(v.valor, cadastrado), { headers: { "cache-control": "no-store" } });
  } catch (erro) {
    console.error("[buscador] erro na busca", erro instanceof Error ? erro.message.slice(0, 120) : "erro");
    const msg = erro instanceof Error && /MIA|atividades/.test(erro.message) ? erro.message : "Não conseguimos concluir a busca agora. Tente de novo em instantes.";
    return NextResponse.json({ erro: msg }, { status: 500 });
  }
}
