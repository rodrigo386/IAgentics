import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { eq, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { assinaturas } from "@/lib/db/schema";
import { buscarAssinatura, cancelarAssinatura, reajustarAssinatura } from "./assinaturas";

/* Banco local de verdade; o Asaas é simulado pelo `fetch` e nada sai daqui. */
const PREFIXO = "vitest-assinaturas-";
const asaas = vi.fn();

async function nova(d: Partial<typeof assinaturas.$inferInsert> = {}) {
  const [a] = await db
    .insert(assinaturas)
    .values({ nome: "Teste Assinaturas", email: `${PREFIXO}${Math.random()}@teste.invalido`, telefone: "11988887777", valorCentavos: 2990, status: "ativa", asaasAssinaturaId: `sub_vitest_${Math.random()}`, ...d })
    .returning({ id: assinaturas.id });
  return a.id;
}
const aceita = (corpo: object) => ({ ok: true, json: async () => corpo });
const recusa = { ok: false, status: 400, text: async () => '{"errors":[{"description":"recusado"}]}' };
/** O que o Asaas responde ao pedido e, depois, à pergunta de como a assinatura está. */
const responde = (pedido: unknown, consulta?: unknown) =>
  asaas.mockImplementation(async (_url: string, { method }: RequestInit) => {
    const r = method === "GET" ? consulta : pedido;
    if (r instanceof Error) throw r;
    return r;
  });
const caiu = new Error("The operation was aborted due to timeout");

beforeEach(() => {
  asaas.mockReset();
  vi.stubGlobal("fetch", asaas);
  vi.stubEnv("ASAAS_URL_BASE", "http://asaas.teste/v3");
  vi.stubEnv("ASAAS", "chave-teste");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
afterAll(async () => {
  await db.delete(assinaturas).where(like(assinaturas.email, `${PREFIXO}%`));
});

describe("cancelarAssinatura", () => {
  it("o Asaas aceitou: marca cancelada e não pergunta mais nada", async () => {
    const id = await nova();
    responde(aceita({ deleted: true }));
    expect(await cancelarAssinatura(id)).toBeNull();
    expect(await buscarAssinatura(id)).toMatchObject({ status: "cancelada", canceladaEm: expect.any(Date) });
    expect(asaas).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["recusou", recusa],
    ["respondeu 200 sem remover", aceita({ deleted: false })],
    ["não respondeu a tempo", caiu],
  ])("o Asaas %s e a assinatura continua lá: recusado, e a linha não muda", async (_, pedido) => {
    const id = await nova();
    responde(pedido, aceita({ deleted: false, value: 29.9 }));
    expect(await cancelarAssinatura(id)).toBe("recusado");
    expect(await buscarAssinatura(id)).toMatchObject({ status: "ativa", canceladaEm: null });
  });

  it("nem o pedido nem a pergunta tiveram resposta: incerto, e a linha não muda", async () => {
    const id = await nova();
    responde(caiu, caiu);
    expect(await cancelarAssinatura(id)).toBe("incerto");
    expect(await buscarAssinatura(id)).toMatchObject({ status: "ativa", canceladaEm: null });
  });

  it("já estava cancelada no Asaas: o pedido falha, a pergunta esclarece e a linha se acerta", async () => {
    const id = await nova();
    responde(recusa, aceita({ deleted: true, value: 29.9 }));
    expect(await cancelarAssinatura(id)).toBeNull();
    expect((await buscarAssinatura(id))?.status).toBe("cancelada");
  });

  it.each(["estornada", "contestada"] as const)("%s: cancela no Asaas e o status fica, porque é ele que manda revogar o acesso", async (status) => {
    const id = await nova({ status });
    responde(aceita({ deleted: true }));
    expect(await cancelarAssinatura(id)).toBeNull();
    expect(asaas).toHaveBeenCalledTimes(1);
    expect(await buscarAssinatura(id)).toMatchObject({ status, canceladaEm: expect.any(Date) });
  });

  it("o estorno chega enquanto o Asaas cancela: vale o estorno, e o cancelamento fica registrado", async () => {
    const id = await nova();
    asaas.mockImplementation(async () => {
      await db.update(assinaturas).set({ status: "estornada" }).where(eq(assinaturas.id, id));
      return aceita({ deleted: true });
    });
    expect(await cancelarAssinatura(id)).toBeNull();
    expect(await buscarAssinatura(id)).toMatchObject({ status: "estornada", canceladaEm: expect.any(Date) });
  });

  it("cancelada antes do estorno: não pede de novo nem muda a data", async () => {
    const canceladaEm = new Date("2026-12-01T12:00:00Z");
    const id = await nova({ status: "estornada", canceladaEm });
    expect(await cancelarAssinatura(id)).toBeNull();
    expect(asaas).not.toHaveBeenCalled();
    expect((await buscarAssinatura(id))?.canceladaEm).toEqual(canceladaEm);
  });

  it("sem assinatura no Asaas, cancela só aqui", async () => {
    const id = await nova({ asaasAssinaturaId: null, status: "falhou" });
    expect(await cancelarAssinatura(id)).toBeNull();
    expect((await buscarAssinatura(id))?.status).toBe("cancelada");
    expect(asaas).not.toHaveBeenCalled();
  });
});

describe("reajustarAssinatura", () => {
  const fundador = { precoFundadorAte: "2027-12-20" };

  it("o Asaas aceitou: o valor muda e o prazo do preço de fundador sai", async () => {
    const id = await nova(fundador);
    responde(aceita({ value: 49.9 }));
    expect(await reajustarAssinatura(id, 4990)).toBeNull();
    expect(await buscarAssinatura(id)).toMatchObject({ valorCentavos: 4990, precoFundadorAte: null });
  });

  it("o Asaas recusou e o valor lá é o antigo: recusado, e a linha não muda", async () => {
    const id = await nova(fundador);
    responde(recusa, aceita({ deleted: false, value: 29.9 }));
    expect(await reajustarAssinatura(id, 4990)).toBe("recusado");
    expect(await buscarAssinatura(id)).toMatchObject({ valorCentavos: 2990, ...fundador });
  });

  it("a resposta se perdeu, mas o valor novo já vale no Asaas: a linha se acerta", async () => {
    const id = await nova(fundador);
    responde(caiu, aceita({ deleted: false, value: 49.9 }));
    expect(await reajustarAssinatura(id, 4990)).toBeNull();
    expect(await buscarAssinatura(id)).toMatchObject({ valorCentavos: 4990, precoFundadorAte: null });
  });

  it("sem ligação com o Asaas, não afirma nada nem mexe na linha", async () => {
    const id = await nova({ ...fundador, asaasAssinaturaId: null, status: "pendente" });
    expect(await reajustarAssinatura(id, 4990)).toBe("incerto");
    expect(await buscarAssinatura(id)).toMatchObject({ valorCentavos: 2990, ...fundador });
    expect(asaas).not.toHaveBeenCalled();
  });
});

/* A tela recebe só "recusado" ou "incerto": o que o Asaas escreveu fica no log, com o CPF coberto. */
it("a mensagem do Asaas não volta para quem chamou", async () => {
  const id = await nova();
  responde({ ...recusa, text: async () => "CPF 529.982.247-25 com pendência" }, aceita({ deleted: false }));
  const r = await cancelarAssinatura(id);
  expect(r).toBe("recusado");
  expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain("529.982.247-25");
});
