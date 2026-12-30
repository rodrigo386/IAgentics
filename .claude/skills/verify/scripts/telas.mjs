/* Fotografa páginas em computador e celular e acusa rolagem lateral, erro de console e resposta ruim.
   Uso: node telas.mjs <base> <pasta> <rota> [rota...]   Sai com 1 se achar problema. */
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [base, pasta, ...rotas] = process.argv.slice(2);
if (!base || !pasta || !rotas.length) { console.error("uso: telas.mjs <base> <pasta> <rota> [rota...]"); process.exit(2); }
mkdirSync(pasta, { recursive: true });
const navegador = await chromium.launch({ channel: "chrome" });
let problemas = 0;
const confere = async (rota, nome, viewport) => {
  const contexto = await navegador.newContext({ viewport, reducedMotion: "reduce" });
  /* Sem contar a visita e com os cookies recusados: o aviso não entra na foto e o Analytics não carrega. */
  await contexto.addInitScript(() => { localStorage.setItem("iagentics:nao-contar", "1"); localStorage.setItem("iagentics:cookies", "recusou"); });
  const p = await contexto.newPage();
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  p.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  const r = await p.goto(base + rota, { waitUntil: "load", timeout: 30_000 });
  await p.waitForTimeout(800);
  const largura = await p.evaluate(() => document.documentElement.scrollWidth);
  const arquivo = `${pasta}/${rota.replace(/^\//, "").replace(/[^\w-]+/g, "_") || "home"}-${nome}.png`;
  await p.screenshot({ path: arquivo, fullPage: true });
  const ruins = [r?.status() !== 200 && `resposta ${r?.status()}`, largura > viewport.width && `rolagem lateral: ${largura} de ${viewport.width}`, ...erros.map((e) => `erro: ${e.slice(0, 160)}`)].filter(Boolean);
  problemas += ruins.length;
  console.log(`${ruins.length ? "RUIM" : "ok  "} ${rota} ${nome} ${arquivo}${ruins.map((x) => `\n     ${x}`).join("")}`);
  await contexto.close();
};
for (const rota of rotas) await Promise.all([confere(rota, "pc", { width: 1440, height: 900 }), confere(rota, "celular", { width: 390, height: 844 })]);
await navegador.close();
process.exit(problemas ? 1 : 0);
