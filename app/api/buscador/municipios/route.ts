import { NextResponse } from "next/server";
import { UFS } from "@/lib/buscador/format";
import { municipiosDaUf, temBanco } from "@/lib/buscador/server/db";

export const runtime = "nodejs";
export const revalidate = 86400;

/** Municípios da UF: os da base da Receita quando há banco (o filtro casa), senão os do IBGE. */
export async function GET(request: Request) {
  const uf = new URL(request.url).searchParams.get("uf")?.toUpperCase() ?? "";
  if (!UFS.some((u) => u[0] === uf)) return NextResponse.json({ erro: "UF inválida" }, { status: 400 });
  try {
    if (temBanco()) return NextResponse.json(await municipiosDaUf(uf));
    const r = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios`, { next: { revalidate: 86400 } });
    const lista = (await r.json()) as { nome: string }[];
    return NextResponse.json(lista.map((m) => m.nome).sort((a, b) => a.localeCompare(b, "pt-BR")));
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
