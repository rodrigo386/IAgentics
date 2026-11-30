import { campoCsv } from "@/lib/admin/csv";
import { listarInscricoes } from "@/lib/bolsas/inscricoes";

/**
 * CSV das inscrições do Desafio Prova Real (2026-11-03; refeito em 2026-11-18
 * e em 2026-11-30, com a ordem de chegada). Protegido pelo Basic Auth do middleware,
 * como todo /admin.
 *
 * Primeiro o que toda inscrição tem (e-mail, E-Proc, status); depois as
 * colunas do formulário de antes de 30/11, vazias nas inscrições novas. As
 * notas da avaliação por critérios saíram com ela. Ponto e vírgula e BOM, como
 * os outros CSVs do painel.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const linhas = await listarInscricoes();
  const fmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

  const cabecalho = [
    "id", "inscricao", "email", "eproc", "eproc_outro", "status", "contato_comercial", "observacao",
    "nome", "whatsapp", "empresa", "instagram", "linkedin", "problema", "grupo_whatsapp", "uso_imagem",
  ];

  const csv = [
    cabecalho.join(";"),
    ...linhas.map((l) =>
      [
        l.id,
        fmt.format(l.criadaEm),
        l.email,
        l.eproc ?? "",
        l.eprocOutro ?? "",
        l.status,
        l.contatoComercialEm ? "sim" : "não",
        l.observacao ?? "",
        l.nome,
        l.whatsapp,
        l.empresa,
        l.instagram ?? "",
        l.linkedin ?? "",
        l.problema,
        l.grupoWhatsappEm ? "sim" : "não",
        l.usoImagemEm ? "sim" : "não",
      ]
        .map((v) => campoCsv(String(v)))
        .join(";"),
    ),
  ].join("\r\n");

  const hoje = new Date().toISOString().slice(0, 10);
  return new Response("\ufeff" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prova-real-inscricoes-${hoje}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
