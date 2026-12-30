import { NextResponse } from "next/server";
import { passoValido, validarCadastro } from "@/lib/nexo-demo/cadastro";
import { cadastrar, marcarEmailEnviado } from "@/lib/nexo-demo/leads";
import { emailAvisoNexoDemo, emailNexoDemo, enviarEmail } from "@/lib/email";
import { enderecoDe, permitir } from "@/lib/assinatura/limite";
import { site } from "@/lib/content";
import { rotaEm, type Lingua } from "@/lib/i18n";
import { PASSO_FINAL } from "@/lib/nexo-demo/regras";
import { AVISO_PADRAO, ROTA_NEXO_DEMO } from "@/lib/nexo-demo/rota";

/**
 * Cadastro do Nexo Demo (2026-11-27). Desde 2026-12-22 é OPCIONAL e vem no
 * fecho da demonstração, que abre sem ele (pedido do Rodrigo): o corpo traz o
 * passo já alcançado, gravado junto. A resposta traz o token de acesso, e o
 * e-mail leva o mesmo token num link. O e-mail não é conferido.
 *
 * - Grava ANTES de mandar e-mail: o contato é o que a página existe para
 *   captar. Falha de envio não derruba o cadastro.
 * - Dois e-mails: o acesso, a quem se cadastrou, e o aviso ao comercial
 *   (`NEXO_DEMO_PARA`, padrão em lib/nexo-demo/rota.ts).
 * - Campo isca (`site`) e limite por endereço (`NEXO_DEMO_LIMITE`, padrão 10
 *   por hora; o e2e sobe com 1000). Log sem dado pessoal.
 */
export async function POST(request: Request) {
  if (!permitir(`nexo-demo:${enderecoDe(request)}`, Number(process.env.NEXO_DEMO_LIMITE ?? 10), 60 * 60_000)) {
    return NextResponse.json({ error: "limite" }, { status: 429 });
  }
  let corpo: unknown;
  try {
    corpo = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (typeof (corpo as { site?: unknown })?.site === "string" && (corpo as { site: string }).site.trim() !== "") {
    return NextResponse.json({ error: "falha" }, { status: 422 });
  }
  const v = validarCadastro(corpo);
  if (!v.ok) return NextResponse.json({ error: v.motivo }, { status: 422 });

  const informado = (corpo as { passo?: unknown }).passo;
  const passo = passoValido(informado) ? informado : 0;
  let lead: { id: string; token: string };
  try {
    lead = await cadastrar(v.dados, passo);
  } catch (erro) {
    console.error("[nexo-demo] falha ao gravar", erro instanceof Error ? erro.message.slice(0, 80) : "erro");
    return NextResponse.json({ error: "falha" }, { status: 502 });
  }

  /* O link e o e-mail saem no idioma da página em que a pessoa se cadastrou; o aviso ao comercial é sempre em português. */
  const lingua: Lingua = (corpo as { lingua?: unknown }).lingua === "en" ? "en" : "pt";
  const url = `${site.url}${rotaEm(lingua, ROTA_NEXO_DEMO)}?acesso=${lead.token}`;
  const [acesso] = await Promise.all([
    enviarEmail({ para: v.dados.email, responderPara: "contato@iagentics.com.br", ...emailNexoDemo(v.dados.nome, url, lingua) }),
    enviarEmail({ para: process.env.NEXO_DEMO_PARA ?? AVISO_PADRAO, responderPara: v.dados.email, ...emailAvisoNexoDemo(v.dados, passo >= PASSO_FINAL ? "cadastrouNoFim" : "entrou") }),
  ]);
  if (acesso.ok) await marcarEmailEnviado(lead.id).catch(() => undefined);

  return NextResponse.json({ token: lead.token, nome: v.dados.nome, empresa: v.dados.empresa, emailEnviado: acesso.ok });
}
