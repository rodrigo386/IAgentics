import type { Metadata } from "next";
import Link from "next/link";
import { admin } from "@/lib/content-admin";
import { Cartao } from "@/components/admin/Cartao";
import { listarLeads, resumoLeads } from "@/lib/nexo-demo/leads";
import { PASSOS } from "@/lib/nexo-demo/regras";
import { funilInterno } from "@/lib/admin/cursos";
import { hojeSP } from "@/lib/assinatura/regras";
import { CAMPOS_DEMO, EVENTOS_DEMO, MOTIVOS_DEMO } from "@/lib/eventos";
import { ROTAS_EN } from "@/lib/i18n";
import { nexoDemo as textosDemo } from "@/lib/nexo-demo/textos";

const t = admin.nexoDemo;
export const metadata: Metadata = { title: t.meta.titulo, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });
const numero = new Intl.NumberFormat("pt-BR");

/** Painel do Nexo Demo (2026-11-27). Atrás do Basic Auth do middleware, como todo /admin. */
export default async function AdminNexoDemo() {
  const [resumo, linhas, dentro] = await Promise.all([
    resumoLeads(),
    listarLeads(),
    funilInterno({ de: "2026-12-03", ate: hojeSP() }, ["/nexo/demo", ROTAS_EN["/nexo/demo"]], EVENTOS_DEMO),
  ]);
  const d = t.dentro;
  const porcento = (n: number, base: number) => (base > 0 ? ((n / base) * 100).toFixed(base >= 100 ? 0 : 1).replace(".", ",") : "0");
  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-10 px-5 py-12 sm:px-8">
      <header className="flex flex-col gap-2">
        <Link href="/admin" className="text-sm text-fg-muted hover:text-fg">
          {t.voltar}
        </Link>
        <h1 className="text-3xl font-medium tracking-[-0.03em] text-fg">{t.titulo}</h1>
        <p className="max-w-[80ch] text-fg-muted">{t.lead}</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <Cartao rotulo={t.cartoes.cadastros} valor={numero.format(resumo.cadastros)} />
        <Cartao rotulo={t.cartoes.abriramRc} valor={numero.format(resumo.abriramRc)} />
        <Cartao rotulo={t.cartoes.concluiram} valor={numero.format(resumo.concluiram)} />
      </div>
      <section className="flex flex-col gap-4">
        {linhas.length > 0 ? (
          <a href="/admin/nexo-demo.csv" className="self-start rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-on hover:bg-accent-hover">
            {t.exportar}
          </a>
        ) : (
          <p className="text-fg-muted">{t.vazio}</p>
        )}
        {linhas.length > 0 ? (
          <div className="overflow-clip bg-surface shadow-cartao">
            <div className="esmaece-x overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-muted">
                  <tr>
                    {Object.values(t.colunas).map((c) => (
                      <th key={c} className="px-4 py-3 font-normal">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {linhas.map((l) => (
                    <tr key={l.id} className="border-t border-line align-top">
                      <td className="px-4 py-3 text-fg-muted">{dataHora.format(l.criadoEm)}</td>
                      <td className="px-4 py-3 text-fg">{l.nome || "—"}</td>
                      <td className="px-4 py-3 text-fg">{l.empresa}</td>
                      <td className="px-4 py-3 text-fg-muted">
                        {l.email}
                        <br />
                        {l.celular}
                      </td>
                      <td className="px-4 py-3 text-fg-muted">
                        {l.linkedin.startsWith("https://") ? (
                          <a href={l.linkedin} target="_blank" rel="noopener noreferrer" className="underline hover:text-fg">
                            {l.linkedin.replace("https://www.linkedin.com/", "")}
                          </a>
                        ) : (
                          l.linkedin || "—"
                        )}
                      </td>
                      <td className={`px-4 py-3 ${l.concluiuEm ? "font-medium text-fg" : "text-fg-muted"}`}>
                        {l.passo + 1}/{PASSOS.length} · {PASSOS[l.passo] ?? PASSOS[0]}
                      </td>
                      <td className="px-4 py-3 text-fg-muted">{l.passoEm ? dataHora.format(l.passoEm) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
        <p className="max-w-[70ch] text-xs text-fg-muted">{t.lgpd}</p>
      </section>

      {/* Funil da entrada (2026-12-03), o mesmo desenho do da /bolsas. */}
      <section className="flex flex-col gap-4">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">{d.titulo}</h2>
        {dentro.inicio === null ? (
          <p className="text-sm text-fg-muted">{d.semDados}</p>
        ) : (
          <>
            <ol className="flex flex-col gap-3">
              {d.etapas.map((e, i) => {
                const valor = i === 0 ? dentro.visitas : e.eventos.reduce((soma, ev) => soma + (dentro.totais[ev] ?? 0), 0);
                return (
                  <li key={e.rotulo} className="grid grid-cols-[180px_1fr] items-center gap-4 sm:grid-cols-[300px_1fr]">
                    <span className="text-sm text-fg">{e.rotulo}</span>
                    <div className="flex items-center gap-3">
                      <div className="h-6 bg-accent/60" style={{ width: `${Math.max(1.5, Math.min(100, (valor / Math.max(1, dentro.visitas)) * 100))}%` }} />
                      <span className="shrink-0 text-sm tabular-nums text-fg">
                        <strong className="font-medium">{numero.format(valor)}</strong>
                        {i > 0 ? <span className="ml-2 text-fg-muted">{d.dasVisitas(porcento(valor, dentro.visitas))}</span> : null}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="text-sm text-fg-muted">{d.desde(dentro.inicio.split("-").reverse().join("/"))}</p>
            <div className="grid gap-8 md:grid-cols-3">
              {(
                [
                  [d.bloqueios.titulo, d.bloqueios.nota, CAMPOS_DEMO.map((c) => [d.bloqueios.campos[c] ?? c, dentro.totais[`demo_bloqueio_${c}`] ?? 0] as const)],
                  [d.erros.titulo, d.erros.nota, MOTIVOS_DEMO.map((m) => [textosDemo.formulario.erros[m] ?? m, dentro.totais[`demo_erro_${m}`] ?? 0] as const)],
                  [d.outros.titulo, "", d.outros.itens.map((x) => [x.rotulo, dentro.totais[x.evento] ?? 0] as const)],
                ] as const
              ).map(([titulo, nota, itens]) => {
                const com = itens.filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
                return (
                  <div key={titulo} className="flex flex-col gap-2">
                    <h3 className="text-sm font-medium text-fg">{titulo}</h3>
                    {com.length === 0 ? (
                      <p className="text-sm text-fg-muted">{d.nenhum}</p>
                    ) : (
                      <ul className="flex flex-col gap-1 text-sm">
                        {com.map(([rotulo, n]) => (
                          <li key={rotulo} className="flex justify-between gap-4 border-b border-line py-1">
                            <span className="text-fg">{rotulo}</span>
                            <span className="tabular-nums text-fg">{numero.format(n)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {nota ? <p className="text-xs text-fg-muted">{nota}</p> : null}
                  </div>
                );
              })}
            </div>
          </>
        )}
        <p className="max-w-[80ch] text-xs text-fg-muted">{d.nota}</p>
      </section>
    </div>
  );
}
