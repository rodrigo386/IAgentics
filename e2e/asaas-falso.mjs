/**
 * Asaas falso para o e2e (2026-09-22). O `next start` do Playwright sobe com
 * ASAAS_URL_BASE apontando para cá — nenhum teste chega perto da API real,
 * cuja chave de produção está no .env.local.
 *
 * Guarda em memória o corpo de cada chamada; o spec lê em GET /__estado para
 * conferir o valor cobrado e a referência da venda.
 */
import http from "node:http";

const PORTA = 4010;
/* Ids únicos entre reinícios: o banco local guarda as assinaturas de execuções
   anteriores, e `asaas_assinatura_id` é único (no Asaas real nunca repete). */
const RODADA = Date.now().toString(36);
const clientes = [];
const cobrancas = [];
const assinaturas = [];
const cancelamentos = [];
const reajustes = [];
/* Assinaturas em que o Asaas falso falha (2026-12-28), por id, para um teste
   não mexer com os outros. "recusa": nega o pedido, mas responde à consulta.
   "mudo": derruba a conexão em tudo. Liga com PUT /__recusar/<id> (ou ?mudo) e
   desliga com DELETE. */
const falhando = new Map();
/* Como o de verdade, a recusa pode trazer dado do cliente: não pode chegar à tela. */
const RECUSA = { errors: [{ code: "invalid_action", description: "Recusa para o CPF 529.982.247-25" }] };

function json(res, status, corpo) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(corpo));
}

function lerCorpo(req) {
  return new Promise((resolve) => {
    let dados = "";
    req.on("data", (p) => (dados += p));
    req.on("end", () => resolve(dados ? JSON.parse(dados) : {}));
  });
}

http
  .createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/__estado") return json(res, 200, { clientes, cobrancas, assinaturas, cancelamentos, reajustes });

    const recusar = req.url?.match(/^\/__recusar\/([^/?]+)(\?mudo)?$/);
    if (recusar) {
      if (req.method === "DELETE") falhando.delete(recusar[1]);
      else falhando.set(recusar[1], recusar[2] ? "mudo" : "recusa");
      return json(res, 200, {});
    }

    if (!req.headers["access_token"] && req.url !== "/__estado" && !req.url?.startsWith("/fatura/")) {
      return json(res, 401, { errors: [{ code: "sem_chave" }] });
    }

    // Busca de cliente por CPF (2026-10-14): devolve o primeiro com aquele CPF.
    if (req.method === "GET" && req.url?.startsWith("/customers?")) {
      const cpf = new URL(req.url, "http://x").searchParams.get("cpfCnpj");
      const i = clientes.findIndex((c) => c.cpfCnpj === cpf);
      return json(res, 200, { data: i >= 0 ? [{ id: `cus_falso_${i + 1}`, deleted: false }] : [] });
    }

    // Assinaturas: criação, primeira fatura e cancelamento.
    if (req.method === "POST" && req.url === "/subscriptions") {
      const corpo = await lerCorpo(req);
      const id = `sub_falso_${RODADA}_${assinaturas.length + 1}`;
      assinaturas.push({ id, ...corpo });
      return json(res, 200, { id });
    }
    const pagamentos = req.url?.match(/^\/subscriptions\/([^/]+)\/payments$/);
    if (req.method === "GET" && pagamentos) {
      const a = assinaturas.find((x) => x.id === pagamentos[1]);
      if (!a) return json(res, 404, { errors: [{ code: "nao_encontrado" }] });
      const id = `pay_${a.id}_1`;
      return json(res, 200, { data: [{ id, invoiceUrl: `http://127.0.0.1:${PORTA}/fatura/${id}`, dueDate: a.nextDueDate }] });
    }
    const id = req.url?.match(/^\/subscriptions\/([^/]+)$/)?.[1];
    if (id && falhando.get(id) === "mudo") return req.socket.destroy();
    // Como a assinatura está: o painel pergunta depois de uma falha.
    if (req.method === "GET" && id) {
      const a = assinaturas.find((x) => x.id === id);
      return a ? json(res, 200, { id, value: a.value, status: "ACTIVE", deleted: cancelamentos.includes(id) }) : json(res, 404, { errors: [{ code: "nao_encontrado" }] });
    }
    // Recusa também o que já foi removido: a documentação não diz o que o de verdade faz.
    if (id && (falhando.has(id) || cancelamentos.includes(id))) return json(res, 400, RECUSA);
    // Reajuste de valor (fim do preço de fundador, 2026-11-18).
    if (req.method === "PUT" && id) {
      const corpo = await lerCorpo(req);
      reajustes.push({ id, ...corpo });
      Object.assign(assinaturas.find((x) => x.id === id) ?? {}, { value: corpo.value });
      return json(res, 200, { id, ...corpo });
    }
    if (req.method === "DELETE" && id) {
      cancelamentos.push(id);
      return json(res, 200, { deleted: true, id });
    }

    if (req.method === "GET" && req.url?.startsWith("/fatura/")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end("<!doctype html><title>Fatura falsa</title><h1>Fatura falsa</h1>");
    }

    if (req.method === "POST" && !req.headers["access_token"]) return json(res, 401, { errors: [{ code: "sem_chave" }] });

    if (req.method === "POST" && req.url === "/customers") {
      const corpo = await lerCorpo(req);
      clientes.push(corpo);
      return json(res, 200, { id: `cus_falso_${clientes.length}` });
    }

    if (req.method === "POST" && req.url === "/payments") {
      const corpo = await lerCorpo(req);
      const id = `pay_falso_${cobrancas.length + 1}`;
      cobrancas.push({ id, ...corpo });
      return json(res, 200, { id, invoiceUrl: `http://127.0.0.1:${PORTA}/fatura/${id}` });
    }

    json(res, 404, { errors: [{ code: "nao_encontrado" }] });
  })
  .listen(PORTA, "127.0.0.1");
