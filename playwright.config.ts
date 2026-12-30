import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  // Specs compartilham o MESMO banco local; em paralelo eles se atropelam
  // (ex.: admin-conteudo publica/despublica um curso enquanto painel conta
  // cards). Um worker = determinístico.
  workers: 1,
  /* O aviso de cookies já respondido (2026-12-30): sem isto ele apareceria em
     todo teste. O e2e/cookies.spec.ts começa sem escolha. */
  use: {
    baseURL: "http://localhost:3000",
    channel: "chrome",
    storageState: { cookies: [], origins: [{ origin: "http://localhost:3000", localStorage: [{ name: "iagentics:cookies", value: "recusou" }] }] },
  },
  /* Dois servidores: o Asaas falso e o site. ASAAS_URL_BASE vai só no env do
     `next start` que o Playwright sobe — o .env.local não a define, e o
     cliente do Asaas não tem valor padrão, então um servidor subido à mão sem
     ela faz o checkout FALHAR em vez de cobrar de verdade. Ao reaproveitar um
     servidor já de pé (reuseExistingServer), suba-o com
     `ASAAS_URL_BASE=http://127.0.0.1:4010 ASAAS=chave-falsa-do-e2e ASSINATURA_LIMITE=1000 npm run start`. */
  webServer: [
    { command: "node e2e/asaas-falso.mjs", url: "http://127.0.0.1:4010/__estado", reuseExistingServer: true, timeout: 10_000 },
    {
      command: "npm run start",
      url: "http://localhost:3000",
      reuseExistingServer: true,
      timeout: 120_000,
      /* ASAAS vai com chave falsa de propósito: este servidor só conversa com
         o Asaas falso. E o Next nem carregaria a chave do .env.local — valor
         que começa com `$` é lido como referência a variável e vira vazio,
         então sem esta linha o checkout falha com "env ASAAS ausente". */
      env: {
        ASAAS_URL_BASE: "http://127.0.0.1:4010",
        ASAAS: "chave-falsa-do-e2e",
        ASSINATURA_LIMITE: "1000",
        DIAGNOSE_LIMITE: "1000",
        REFORMA_LIMITE: "1000",
        /* Desafio Prova Real (2026-11-03; datas novas em 2026-11-18): relógio parado dentro da janela
           de inscrição, e o envio de e-mail desligado de vez. A inscrição
           manda e-mail do SERVIDOR para o endereço digitado, e o e2e não pode
           interceptar isso pelo navegador: com a chave do Resend descomentada
           no .env.local, cada teste mandaria um e-mail de verdade. Variável
           definida aqui vence o .env.local. */
        BOLSAS_RELOGIO: "2026-11-24T12:00:00-03:00",
        /* O sorteio fecha às 18h de 26/11: relógio parado antes, como nas bolsas. */
        SORTEIO_RELOGIO: "2026-11-25T12:00:00-03:00",
        SORTEIO_LIMITE: "1000",
        NEXO_DEMO_LIMITE: "1000",
        BOLSAS_LIMITE: "1000",
        /* Buscador de fornecedores (2026-12-03): sempre em demonstração no e2e,
           para nunca chamar a Anthropic nem a base do CNPJ, mesmo que alguma
           das chaves apareça no .env.local. */
        BUSCADOR_DEMO: "1",
        BUSCADOR_LIMITE: "1000",
        RESEND_API_KEY: "",
      },
    },
  ],
});
