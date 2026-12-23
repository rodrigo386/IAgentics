/* Sobe o Asaas falso e o site com as MESMAS variáveis do e2e (playwright.config.ts).
   Uso: node --import tsx .claude/skills/verify/scripts/servidores.mts   (encerre com kill) */
import { spawn } from "node:child_process";
import { connect } from "node:net";
import modulo from "../../../../playwright.config";

type Servidor = { command: string; env?: Record<string, string> };
const config = ((modulo as { default?: unknown }).default ?? modulo) as { webServer: Servidor[] };
/* Porta ocupada pode ser de outra sessão: subir por cima faria testar o site dela. */
for (const porta of [3000, 4010]) {
  const ocupada = await new Promise<boolean>((ok) => {
    const c = connect(porta, "127.0.0.1", () => { c.destroy(); ok(true); });
    c.on("error", () => ok(false));
  });
  if (ocupada) { console.error(`Porta ${porta} ocupada: veja de quem é antes de encerrar.`); process.exit(1); }
}
const filhos = config.webServer.map((s) => spawn(s.command, { shell: true, detached: true, stdio: "ignore", env: { ...process.env, ...s.env } }));
const encerrar = () => {
  for (const f of filhos) try { process.kill(-f.pid!); } catch { /* já saiu */ }
  process.exit(0);
};
process.on("SIGTERM", encerrar);
process.on("SIGINT", encerrar);
setInterval(() => {}, 1e6);
