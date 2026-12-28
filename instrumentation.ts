/* Roda uma vez quando o servidor liga, ou seja, a cada publicação: avisa o
   Bing (IndexNow) das páginas que mudaram. Só no Railway, para um `next start`
   local não avisar ninguém. A espera dá tempo de a versão nova assumir o
   domínio antes de o buscador visitar. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.RAILWAY_ENVIRONMENT_NAME) return;

  const { avisarPaginasRecentes } = await import("@/lib/indexnow");
  const origem = `http://127.0.0.1:${process.env.PORT || 3000}`;
  setTimeout(() => void avisarPaginasRecentes(origem), 2 * 60_000).unref();
}
