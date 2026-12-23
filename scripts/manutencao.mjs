/* Ronda semanal do site em produção: links quebrados, ofertas retiradas que ainda aparecem e datas a vencer.
   Só lê. Uso: node scripts/manutencao.mjs [base]   Saída em markdown; código 1 se houver algo a fazer.
   Datas e termos ficam em scripts/vencimentos.json. */
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "https://iagentics.com.br").replace(/\/$/, "");
const { avisarComDias, datas, retirados } = JSON.parse(readFileSync(new URL("./vencimentos.json", import.meta.url), "utf8"));
const cabecalhos = { "user-agent": "Mozilla/5.0 (compatible; verificador-de-links)", accept: "text/html,*/*" };

/** Aplica `fn` a todos, com no máximo `n` ao mesmo tempo. */
async function emLotes(itens, n, fn) {
  const fila = [...itens];
  await Promise.all(Array.from({ length: n }, async () => { while (fila.length) await fn(fila.shift()); }));
}
async function pede(url, comCorpo) {
  for (let tentativa = 1; ; tentativa++) {
    try {
      const r = await fetch(url, { headers: cabecalhos, signal: AbortSignal.timeout(15_000) });
      if (r.status >= 500 && tentativa < 2) { await r.body?.cancel(); continue; }
      const corpo = comCorpo ? await r.text() : (await r.body?.cancel(), "");
      return { status: r.status, corpo };
    } catch (e) {
      if (tentativa >= 2) return { status: 0, corpo: "", erro: e.cause?.code ?? e.name };
    }
  }
}
const decodifica = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");

const mapa = await pede(`${base}/sitemap.xml`, true);
const paginas = [...mapa.corpo.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodifica(m[1]));
if (!paginas.length) { console.error(`Sitemap sem páginas (resposta ${mapa.status}${mapa.erro ? `, ${mapa.erro}` : ""}). Nada foi conferido.`); process.exit(2); }

const links = new Map(); // url -> páginas que apontam para ela
const quebrados = [], aConferir = [], sobras = [];
await emLotes(paginas, 6, async (pagina) => {
  const r = await pede(pagina, true);
  if (r.status !== 200) return void quebrados.push({ url: pagina, status: r.status || r.erro, de: ["sitemap"] });
  for (const { termo, motivo } of retirados) {
    const achado = r.corpo.replace(/<script[\s\S]*?<\/script>/g, " ").match(new RegExp(termo, "i"));
    if (achado) sobras.push({ pagina, texto: achado[0], motivo });
  }
  for (const [, href] of r.corpo.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    let u;
    try { u = new URL(decodifica(href), pagina); } catch { quebrados.push({ url: href, status: "endereço inválido", de: [pagina] }); continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    if (u.pathname.startsWith("/cdn-cgi/")) continue; // e-mail escondido pelo Cloudflare: só abre no navegador
    u.hash = "";
    links.set(u.href, (links.get(u.href) ?? new Set()).add(pagina));
  }
});
const conhecidas = new Set(paginas.map((p) => new URL(p).href));
await emLotes([...links.keys()].filter((u) => !conhecidas.has(u)), 8, async (url) => {
  const { status, erro } = await pede(url, false);
  if (status >= 200 && status < 400) return;
  const item = { url, status: status || erro, de: [...links.get(url)] };
  /* 404 e 410 são certeza. O resto pode ser bloqueio a robô ou instabilidade: uma pessoa abre e decide. */
  (status === 404 || status === 410 || url.startsWith(base) ? quebrados : aConferir).push(item);
});

const hoje = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }));
const agenda = datas.map((d) => ({ ...d, dias: Math.round((new Date(d.data) - hoje) / 864e5) })).filter((d) => d.dias <= avisarComDias).sort((a, b) => a.dias - b.dias);
const quando = (n) => (n < 0 ? `venceu há ${-n} dia(s)` : n === 0 ? "hoje" : `em ${n} dia(s)`);
const lista = (titulo, itens, linha) => console.log(`\n## ${titulo} (${itens.length})\n\n${itens.length ? itens.map((i) => `- ${linha(i)}`).join("\n") : "Nada."}`);
const origem = (de) => `em ${de.slice(0, 3).join(", ")}${de.length > 3 ? ` e mais ${de.length - 3}` : ""}`;

console.log(`# Ronda do site: ${hoje.toISOString().slice(0, 10)}\n\n${paginas.length} páginas e ${links.size} links conferidos em ${base}.`);
lista("Links quebrados", quebrados, (l) => `${l.url} (${l.status}), ${origem(l.de)}`);
lista("Ofertas ou termos retirados que ainda aparecem", sobras, (s) => `${s.pagina}: "${s.texto}". ${s.motivo}`);
lista(`Datas vencidas ou nos próximos ${avisarComDias} dias`, agenda, (d) => `${d.data} (${quando(d.dias)}): ${d.oque}. ${d.acao}`);
lista("Links que não responderam ao verificador (abra para conferir)", aConferir, (l) => `${l.url} (${l.status}), ${origem(l.de)}`);
process.exit(quebrados.length || sobras.length || agenda.length ? 1 : 0);
